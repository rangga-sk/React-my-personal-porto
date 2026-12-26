// Jadwal "Start the Ride": jalan dengan kecepatan tetap, berhenti sebentar di tiap lokasi.
export const RIDE = { speed: 30, ramp: 1, hold: 3, minLeg: 2.4 };

// Perjalanan 0..1 yang mulai dan berhenti halus, dengan kecepatan tetap di tengahnya.
export function cruise(time, duration, ramp) {
  const t = Math.min(Math.max(time, 0), duration);
  const r = Math.min(ramp, duration / 2);
  const top = 1 / (duration - r);
  // Laju naik mengikuti kosinus sehingga percepatannya juga tidak menyentak.
  const ramped = (x) => top * (x / 2 - (r / (2 * Math.PI)) * Math.sin((Math.PI * x) / r));
  if (t < r) return ramped(t);
  if (t > duration - r) return 1 - ramped(duration - t);
  return top * (t - r / 2);
}

// Kemajuan yang baru dimulai setelah `wait`: truk keluar garasi dulu, baru halaman bergulir.
export function delayed(progress, wait) {
  const x = Math.min(Math.max((progress - wait) / (1 - wait), 0), 1);
  return x * x * (3 - 2 * x);
}

export function planRide(distances, { instant = false } = {}) {
  let clock = 0;
  const legs = distances.map((distance, index) => {
    const duration = instant ? 0 : Math.max(RIDE.minLeg, distance / RIDE.speed + RIDE.ramp);
    const start = clock;
    clock += duration + RIDE.hold;
    return { index, start, duration };
  });
  // Tidak ada jeda setelah perhentian terakhir: perjalanan selesai di sana.
  return { legs, end: legs.length ? clock - RIDE.hold : 0 };
}

// Posisi pada suatu waktu: sedang di ruas `index`, sudah menempuh `progress` dari 0 sampai 1.
export function rideAt(plan, time) {
  const leg = plan.legs.findLast((item) => time >= item.start) ?? plan.legs[0];
  if (!leg) return { index: 0, progress: 1, done: true };
  const progress = leg.duration === 0 ? 1 : cruise(time - leg.start, leg.duration, RIDE.ramp);
  return { index: leg.index, progress, done: time >= plan.end };
}
