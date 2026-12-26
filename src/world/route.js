// Geometri rute dan pemetaan scroll. Tidak bergantung pada Three.js supaya mudah dites.

export const LANE = 2.2; // truk berjalan di lajur kiri
export const PROJECT_GAP = 36;
export const DEPOT_X = 0; // pintu garasi gudang
export const GARAGE_OFFSET = 13.2; // garasi pelanggan, dari titik tengah rumah
export const HOME_DISTANCE = 4.5; // truk menunggu dengan moncong di luar pintu
export const DRIVEWAY_LENGTH = 30; // ruas tempat truk tidak boleh putar balik
const DRIVEWAY = 9;
const CORNER = 16;
const HIGHWAY_X = 64;
const CITY_X = 174;
const JUNCTION_X = 30;
const CITY_START = -76;

export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
export const mix = (a, b, t) => a + (b - a) * t;
export const smoothstep = (min, max, value) => {
  const t = clamp((value - min) / (max - min), 0, 1);
  return t * t * (3 - 2 * t);
};
// Peredaman yang hasilnya sama di layar 60 Hz maupun 120 Hz.
export const damp = (from, to, lambda, dt) => mix(from, to, 1 - Math.exp(-lambda * dt));

// Polyline dengan sudut membulat, disampel rapat. pose(d) = posisi dan arah pada jarak d.
// Titik boleh membawa radius sendiri: [x, z, radius].
export function createPath(points, defaultRadius = CORNER) {
  const samples = [];
  points.forEach(([x, z, radius = defaultRadius], i) => {
    const prev = points[i - 1];
    const next = points[i + 1];
    if (!prev || !next) {
      samples.push([x, z]);
      return;
    }
    const toward = ([tx, tz]) => {
      const length = Math.hypot(tx - x, tz - z);
      return [x + ((tx - x) / length) * radius, z + ((tz - z) / length) * radius];
    };
    const start = toward(prev);
    const end = toward(next);
    for (let k = 0; k <= 16; k += 1) {
      const t = k / 16;
      const u = 1 - t;
      samples.push([0, 1].map((a) => u * u * start[a] + 2 * u * t * [x, z][a] + t * t * end[a]));
    }
  });

  const lengths = [0];
  for (let i = 1; i < samples.length; i += 1) {
    const [ax, az] = samples[i - 1];
    const [bx, bz] = samples[i];
    lengths.push(lengths[i - 1] + Math.hypot(bx - ax, bz - az));
  }
  const total = lengths[lengths.length - 1];

  function pose(distance, offset = 0) {
    const d = clamp(distance, 0, total);
    let i = 1;
    while (i < lengths.length - 1 && lengths[i] < d) i += 1;
    const t = (d - lengths[i - 1]) / (lengths[i] - lengths[i - 1] || 1);
    const [ax, az] = samples[i - 1];
    const [bx, bz] = samples[i];
    const heading = Math.atan2(bz - az, bx - ax);
    // offset positif = ke kiri dari arah jalan
    return {
      x: mix(ax, bx, t) + Math.sin(heading) * offset,
      z: mix(az, bz, t) - Math.cos(heading) * offset,
      heading,
    };
  }

  // Jarak di sepanjang rute yang paling dekat dengan sebuah titik.
  function nearest(px, pz) {
    let best = { d: 0, gap: Infinity };
    for (let i = 1; i < samples.length; i += 1) {
      const [ax, az] = samples[i - 1];
      const [bx, bz] = samples[i];
      const length = lengths[i] - lengths[i - 1];
      if (length === 0) continue;
      const t = clamp(((px - ax) * (bx - ax) + (pz - az) * (bz - az)) / length ** 2, 0, 1);
      const gap = Math.hypot(px - mix(ax, bx, t), pz - mix(az, bz, t));
      if (gap < best.gap) best = { d: lengths[i - 1] + t * length, gap };
    }
    return best.d;
  }

  return { total, pose, nearest };
}

// Denah dunia: gudang → jalan raya → hub → satu gedung per project → rumah pelanggan.
export function createLayout(projectCount) {
  const cityEnd = CITY_START + Math.max(projectCount, 1) * PROJECT_GAP + 14;
  const trunk = [
    [HIGHWAY_X, 0],
    [HIGHWAY_X, -110],
    [CITY_X, -110],
    [CITY_X, cityEnd],
    [CITY_X + 150, cityEnd],
  ];
  const streetEnd = trunk.length - 1;
  const garageX = CITY_X + 46 + GARAGE_OFFSET;
  return {
    // Truk: dari dalam garasi gudang, lewat jalan, sampai ke dalam garasi pelanggan.
    path: createPath([
      [DEPOT_X, -22],
      [DEPOT_X, 0, DRIVEWAY],
      ...trunk.slice(0, streetEnd),
      [garageX, cityEnd, DRIVEWAY],
      [garageX, cityEnd - 20.7],
    ]),
    road: createPath([[-14, 0], ...trunk]),
    // Lalu lintas lain masuk dari selatan lalu berbagi jalan yang sama.
    traffic: createPath([[JUNCTION_X, 170], [JUNCTION_X, 0], ...trunk]),
    warehouse: { x: 0, z: 0 },
    highway: { x: HIGHWAY_X, z: -56 },
    hub: { x: 118, z: -110 },
    buildings: Array.from({ length: projectCount }, (_, i) => ({
      x: CITY_X,
      z: CITY_START + i * PROJECT_GAP,
    })),
    customer: { x: CITY_X + 46, z: cityEnd },
  };
}

// Posisi rute dari scroll: angka bulat = panel ke-i sedang dibaca, pecahan = truk sedang berjalan.
export function locate(y, ranges) {
  if (ranges.length === 0) return 0;
  if (y <= ranges[0].bottom) return 0;
  for (let i = 1; i < ranges.length; i += 1) {
    const { top, bottom } = ranges[i];
    if (y < top) {
      const from = ranges[i - 1].bottom;
      return i - 1 + (y - from) / (top - from);
    }
    if (y <= bottom) return i;
  }
  return ranges.length - 1;
}

// Mengejar target seperti pegas teredam: kecepatannya ikut berubah halus, jadi tidak ada hentakan
// saat scroll mulai atau berhenti. Mengembalikan [nilai, kecepatan].
export function glide(value, goal, velocity, time, dt) {
  const omega = 2 / time;
  const decay = Math.exp(-omega * dt);
  const offset = value - goal;
  const pull = (velocity + omega * offset) * dt;
  return [goal + (offset + pull) * decay, (velocity - omega * pull) * decay];
}
