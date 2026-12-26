import * as THREE from 'three';
import { C, GROUND } from './palette';
import { createKit } from './kit';
import { createCar, createTruck, createVan } from './props';
import { PACE, createDriver } from './driver';
import {
  DRIVEWAY_LENGTH,
  HOME_DISTANCE,
  LANE,
  clamp,
  createLayout,
  damp,
  glide,
  locate,
  mix,
  smoothstep,
} from './route';
import { createWarehouse } from './stations/warehouse';
import { createHighway } from './stations/highway';
import { createHub } from './stations/hub';
import { createCity } from './stations/city';
import { createCustomer } from './stations/customer';

const RAD = Math.PI / 180;
const FOV = 26;
const ROAD_WIDTH = 9.4;

// Sudut kamera tiap perhentian. azimuth 0 = dari selatan, positif = berputar ke timur.
function createStops(layout) {
  const { path, highway, hub, buildings, customer } = layout;
  const at = (point) => path.nearest(point.x, point.z);
  return [
    { key: 'intro', distance: HOME_DISTANCE, target: [-5, 3.5, -9], azimuth: 34, light: 4, elevation: 24, range: 90 },
    { key: 'experience', via: C.white, distance: at(highway), target: [highway.x, 4, highway.z - 3], azimuth: 42, light: 64, elevation: 17, range: 74 },
    { key: 'toolkit', distance: at(hub), target: [hub.x, 2, hub.z - 16], azimuth: -28, light: -18, elevation: 40, range: 82 },
    ...buildings.map((spot, i) => ({
      key: `project-${i}`,
      ground: 'project',
      // Truk berhenti di samping gedung agar kubus ikonnya tidak tertutup.
      distance: at(spot) + (i % 2 ? -13 : 12),
      target: [spot.x + 12, 8.5, spot.z],
      azimuth: i % 2 ? -124 : -58,
      light: i % 2 ? -104 : -74,
      elevation: i % 2 ? 26 : 16,
      range: 72,
    })),
    { key: 'contact', distance: path.total, target: [customer.x + 5, 7, customer.z - 12], azimuth: 26, light: 12, elevation: 15, range: 78 },
  ];
}

// Kebalikan dari smoothstep(0, 1, x), supaya kemajuan truk saat ride persis seperti jadwalnya.
const inverseSmooth = (y) => 0.5 - Math.sin(Math.asin(1 - 2 * clamp(y, 0, 1)) / 3);

function roadRibbon(path, from, to, offset, width, y, step = 1.5) {
  const vertices = [];
  const steps = Math.max(1, Math.ceil((to - from) / step));
  let last = null;
  for (let i = 0; i <= steps; i += 1) {
    const d = mix(from, to, i / steps);
    const left = path.pose(d, offset + width / 2);
    const right = path.pose(d, offset - width / 2);
    if (last) {
      vertices.push(
        last.left.x, y, last.left.z, last.right.x, y, last.right.z, right.x, y, right.z,
        last.left.x, y, last.left.z, right.x, y, right.z, left.x, y, left.z,
      );
    }
    last = { left, right };
  }
  return vertices;
}

function createRoad(kit, { road: path, traffic }) {
  const group = new THREE.Group();
  const layer = (vertices, color) => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    const material = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide });
    kit.track(geometry, material);
    group.add(new THREE.Mesh(geometry, material));
  };
  layer(roadRibbon(path, 0, path.total, 0, ROAD_WIDTH, 0.02), C.road);
  // Jalan masuk dari selatan, sampai tepat sebelum bergabung.
  const branch = traffic.nearest(30, 5);
  layer(roadRibbon(traffic, 0, branch + 14, 0, ROAD_WIDTH, 0.015), C.road);
  const lines = [];
  for (const side of [-1, 1]) {
    lines.push(...roadRibbon(path, 0, path.total, side * (ROAD_WIDTH / 2 - 0.45), 0.18, 0.04));
  }
  for (let d = 0; d < path.total - 3; d += 6) lines.push(...roadRibbon(path, d, d + 3, 0, 0.22, 0.04));
  for (const side of [-1, 1]) {
    lines.push(...roadRibbon(traffic, 0, branch - 13, side * (ROAD_WIDTH / 2 - 0.45), 0.18, 0.04));
  }
  for (let d = 0; d < branch - 14; d += 6) lines.push(...roadRibbon(traffic, d, d + 3, 0, 0.22, 0.04));
  layer(lines, C.white);
  return group;
}

export async function createWorld({ canvas, projects, stack, signLines, reducedMotion, onSelect }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  let pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(pixelRatio);

  // Papan jalan digambar dengan font situs; tunggu sebentar, tapi jangan sampai menahan dunia.
  await Promise.race([
    document.fonts?.load('800 48px "Plus Jakarta Sans"') ?? null,
    new Promise((resolve) => setTimeout(resolve, 1500)),
  ]).catch(() => null);

  const kit = createKit();
  const layout = createLayout(projects.length);
  const { path } = layout;
  const stops = createStops(layout);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(GROUND.intro);
  const camera = new THREE.PerspectiveCamera(FOV, 1, 4, 700);

  const ambient = new THREE.AmbientLight('#ffffff', 1.9);
  scene.add(ambient);
  const sun = new THREE.DirectionalLight('#ffffff', 1.75);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.normalBias = 0.06;
  sun.shadow.bias = -0.0004;
  Object.assign(sun.shadow.camera, { left: -62, right: 62, top: 62, bottom: -62, near: 10, far: 260 });
  scene.add(sun, sun.target);

  // Tanah tidak punya warna sendiri: hanya menampung bayangan di atas warna latar.
  const groundGeometry = new THREE.PlaneGeometry(1600, 1600).rotateX(-Math.PI / 2);
  const groundMaterial = new THREE.ShadowMaterial({ opacity: 0.2 });
  kit.track(groundGeometry, groundMaterial);
  const ground = new THREE.Mesh(groundGeometry, groundMaterial);
  ground.position.y = 0.06;
  ground.receiveShadow = true;
  scene.add(createRoad(kit, layout), ground);

  // Gambar project dikirim ke GPU begitu termuat, bukan saat gedungnya pertama kali terlihat.
  let disposed = false;
  const upload = (texture) => {
    if (!disposed) renderer.initTexture(texture);
  };
  const city = createCity(kit, layout.buildings, projects, upload);
  const stations = [
    createWarehouse(kit),
    createHighway(kit, layout.highway, signLines),
    createHub(kit, layout.hub, stack),
    city,
    createCustomer(kit, layout.customer),
  ];
  stations.forEach((station) => scene.add(station.group));

  const truck = createTruck(kit);
  scene.add(truck);

  const paints = [C.sky, C.white, C.yellow, C.blue, C.stone];
  const traffic = Array.from({ length: 11 }, (_, i) => {
    const car = i % 3 === 2 ? createVan(kit, paints[i % paints.length]) : createCar(kit, paints[i % paints.length]);
    scene.add(car);
    return { car, distance: (i * layout.traffic.total) / 11, speed: 8 };
  });

  const [warehouse, , , , customer] = stations;
  const driver = createDriver({
    total: path.total,
    home: HOME_DISTANCE,
    startZone: DRIVEWAY_LENGTH,
    endZone: DRIVEWAY_LENGTH,
  });

  // Menaruh truk sesuai keadaan sopir. Mengembalikan seberapa jauh truk berada di lajur seberang (0..1).
  function placeTruck() {
    const { distance, direction, turns, turning, travelled, startDoor, endDoor } = driver.state;
    const k = smoothstep(0, 1, turning);
    const side = mix(direction, -direction, k);
    // Di halaman garasi truk berada di tengah, lalu berpindah ke lajur kiri.
    const onRoad = Math.min(smoothstep(12, 30, distance), smoothstep(12, 30, path.total - distance));
    const swing = Math.sin(Math.PI * k) * 3 * direction;
    const { x, z, heading } = path.pose(distance + swing, LANE * side * onRoad);
    truck.position.set(x, 0.06, z);
    truck.rotation.y = -heading - Math.PI * (turns + k);
    truck.userData.roll(travelled + k * Math.PI * LANE);
    warehouse.door.userData.setOpen(startDoor);
    customer.door.userData.setOpen(endDoor);
    return ((1 - side) / 2) * onRoad;
  }

  // Jarak lalu lintas dan jarak truk memakai titik nol berbeda di jalan yang sama.
  const { highway } = layout;
  const shift = layout.traffic.nearest(highway.x, highway.z) - path.nearest(highway.x, highway.z);

  // Mobil lain memberi jalan: pindah lajur saat truk memakai lajurnya, berhenti saat truk putar balik.
  function moveTraffic(dt, truckSide) {
    const { total } = layout.traffic;
    const { distance, turning } = driver.state;
    traffic.forEach((item) => {
      const gap = item.distance - shift - distance;
      let speed = -item.speed;
      if (turning > 0 && Math.abs(gap) < 16) speed = gap < 0 ? -30 : 30;
      else if (turning > 0 && gap > 0 && gap < 26) speed = 0;
      item.distance = (((item.distance + speed * dt) % total) + total) % total;
      const yielding = truckSide * (1 - smoothstep(12, 28, Math.abs(gap)));
      const { x, z, heading } = layout.traffic.pose(item.distance, mix(-LANE, LANE, yielding));
      item.car.position.set(x, 0.06, z);
      item.car.rotation.y = -heading + Math.PI;
      item.car.userData.roll(-item.distance);
    });
  }

  // ----- Kamera -----
  const palette = stops.map((stop) => new THREE.Color(GROUND[stop.ground ?? stop.key]));
  // Kuning yang langsung dicampur biru menjadi cokelat, jadi peralihannya lewat warna antara.
  const between = stops.map((stop) => (stop.via ? new THREE.Color(stop.via) : null));
  const target = new THREE.Vector3();
  const view = { width: 1, height: 1, wide: true, reach: 1 };
  let ranges = [];
  let sides = [];
  let shown = null;
  let pace = 0; // kecepatan `shown`, dalam perhentian per detik
  let lastWanted = null;
  let hovered = null;
  let ride = null; // posisi yang ditentukan "Start the Ride", atau null saat mengikuti scroll
  const drag = { active: false, moved: 0, x: 0, y: 0, azimuth: 0, elevation: 0, toAzimuth: 0, toElevation: 0 };

  function resize() {
    view.width = window.innerWidth;
    view.height = canvas.clientHeight || window.innerHeight;
    view.wide = view.width >= 900;
    const aspect = view.width / view.height;
    // Layar tegak melihat lebih sempit ke samping, jadi kamera mundur.
    view.reach = view.wide ? clamp(1.7 / aspect, 1, 1.35) : clamp(0.86 / aspect, 1, 1.75);
    camera.aspect = aspect;
    renderer.setSize(view.width, view.height, false);
  }

  function setRanges(next) {
    ranges = next;
    sides = next.map((range) => (range.side === 'right' ? -1 : 1));
  }

  // Panel yang tampil di halaman bisa lebih sedikit dari perhentian dunia (mis. tanpa pengalaman kerja).
  const stopIndex = (i) => stops.findIndex((stop) => stop.key === ranges[i]?.key);

  function frame(time, dt) {
    const wanted = ride ?? locate(window.scrollY + window.innerHeight / 2, ranges);
    // Lompat jauh (tautan menu, tombol kembali) tidak dianimasikan: truk langsung ada di sana.
    // Dikenali dari lompatan dalam satu frame; scroll cepat biasa tetap dikejar dengan halus.
    const jumped = shown === null || reducedMotion || Math.abs(wanted - lastWanted) > 1.2;
    lastWanted = wanted;
    if (reducedMotion) shown = Math.round(wanted);
    else if (jumped) [shown, pace] = [wanted, 0];
    else if (ride !== null) [shown, pace] = [wanted, dt > 0 ? (wanted - shown) / dt : 0];
    else [shown, pace] = glide(shown, wanted, pace, 0.36, dt);
    shown = clamp(shown, 0, Math.max(0, ranges.length - 1));

    const i = clamp(Math.floor(shown), 0, Math.max(0, ranges.length - 1));
    const j = Math.min(i + 1, Math.max(0, ranges.length - 1));
    const fraction = shown - i;
    const t = smoothstep(0, 1, fraction);
    const travel = Math.sin(Math.PI * t);
    const from = Math.max(0, stopIndex(i));
    const to = Math.max(0, stopIndex(j));
    const a = stops[from];
    const b = stops[to];

    const distance = mix(a.distance, b.distance, t);
    if (jumped) driver.reset(distance);
    else driver.step(distance, dt, ride === null ? PACE.scroll : PACE.ride);
    moveTraffic(reducedMotion ? 0 : dt, placeTruck());
    stations.forEach((station) => station.update?.(time));

    const dusk = smoothstep(0.36, 0.64, fraction);
    const middle = between[to];
    if (!middle) scene.background.lerpColors(palette[from], palette[to], dusk);
    else if (dusk < 0.5) scene.background.lerpColors(palette[from], middle, dusk * 2);
    else scene.background.lerpColors(middle, palette[to], dusk * 2 - 1);

    // Selama perjalanan kamera beralih mengikuti truk.
    target.set(mix(a.target[0], b.target[0], t), mix(a.target[1], b.target[1], t), mix(a.target[2], b.target[2], t));
    // Kalau truk tertinggal jauh, kamera berhenti mengikutinya dan menunggu di tujuan.
    const behind = Math.abs(driver.state.distance - distance);
    const follow = travel * 0.9 * (1 - smoothstep(60, 140, behind));
    target.x = mix(target.x, truck.position.x, follow);
    target.y = mix(target.y, 2.5, follow);
    target.z = mix(target.z, truck.position.z, follow);

    drag.azimuth = damp(drag.azimuth, drag.toAzimuth, 8, dt);
    drag.elevation = damp(drag.elevation, drag.toElevation, 8, dt);
    const base = mix(a.azimuth, b.azimuth, t);
    const sway = reducedMotion ? 0 : Math.sin(time * 0.25) * 2.2;
    const azimuth = (base + sway + drag.azimuth) * RAD;
    const elevation = clamp(mix(a.elevation, b.elevation, t) + travel * 6 + drag.elevation, 7, 80) * RAD;
    const range = mix(a.range, b.range, t) * view.reach * (1 - travel ** 2 * 0.18);
    camera.position.set(
      target.x + Math.sin(azimuth) * Math.cos(elevation) * range,
      target.y + Math.sin(elevation) * range,
      target.z + Math.cos(azimuth) * Math.cos(elevation) * range,
    );
    camera.lookAt(target);

    // Geser adegan ke sisi yang tidak tertutup panel.
    const side = mix(sides[i] ?? 1, sides[j] ?? 1, t) * (1 - travel ** 3 * 0.8);
    camera.setViewOffset(
      view.width, view.height,
      view.wide ? -side * view.width * (view.width < 1200 ? 0.25 : 0.21) : 0,
      view.wide ? 0 : view.height * 0.23,
      view.width, view.height,
    );

    // Di kota hari sudah malam: cahaya sedikit diredupkan supaya neon menonjol.
    const night = mix(a.ground ? 1 : 0, b.ground ? 1 : 0, dusk);
    ambient.intensity = 1.9 - night * 0.2;
    sun.intensity = 1.75 - night * 0.2;

    // Matahari ikut berputar supaya sisi yang terlihat selalu mendapat cahaya.
    const light = mix(a.light, b.light, t) * RAD;
    sun.target.position.copy(target);
    sun.position.set(target.x + Math.sin(light) * 62, target.y + 88, target.z + Math.cos(light) * 62);

    city.targets.forEach((building) => {
      const scale = damp(building.scale.y, building === hovered ? 1.05 : 1, 12, dt);
      building.scale.set(1, scale, 1);
    });

    renderer.render(scene, camera);
  }

  // ----- Interaksi: seret untuk memutar, klik gedung untuk membuka project -----
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  function pick(event) {
    pointer.set((event.clientX / view.width) * 2 - 1, 1 - (event.clientY / view.height) * 2);
    raycaster.setFromCamera(pointer, camera);
    const [hit] = raycaster.intersectObjects(city.targets, true);
    let object = hit?.object ?? null;
    while (object && !object.userData.slug) object = object.parent;
    return object;
  }
  const onDown = (event) => {
    if (event.button !== 0) return;
    Object.assign(drag, { active: true, moved: 0, x: event.clientX, y: event.clientY });
    canvas.setPointerCapture(event.pointerId);
    canvas.style.cursor = 'grabbing';
  };
  const onMove = (event) => {
    if (!drag.active) {
      if (event.pointerType === 'mouse') {
        hovered = pick(event);
        canvas.style.cursor = hovered ? 'pointer' : 'grab';
      }
      return;
    }
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    Object.assign(drag, { x: event.clientX, y: event.clientY, moved: drag.moved + Math.abs(dx) + Math.abs(dy) });
    drag.toAzimuth -= dx * 0.35;
    if (event.pointerType === 'mouse') drag.toElevation = clamp(drag.toElevation + dy * 0.2, -30, 45);
  };
  const onUp = (event) => {
    const wasClick = drag.active && drag.moved < 6 && event.type === 'pointerup';
    drag.active = false;
    canvas.style.cursor = 'grab';
    const building = wasClick ? pick(event) : null;
    if (building) onSelect(building.userData.slug);
  };
  const onLeave = () => {
    hovered = null;
  };
  // Begitu halaman digulir, sudut pandang kembali ke arah yang dirancang.
  const onScroll = () => {
    if (drag.active) return;
    drag.azimuth = ((((drag.azimuth + 180) % 360) + 360) % 360) - 180;
    drag.toAzimuth = 0;
    drag.toElevation = 0;
  };
  const listeners = [
    [canvas, 'pointerdown', onDown],
    [canvas, 'pointermove', onMove],
    [canvas, 'pointerup', onUp],
    [canvas, 'pointercancel', onUp],
    [canvas, 'pointerleave', onLeave],
    [window, 'scroll', onScroll, { passive: true }],
    [window, 'resize', resize],
  ];
  listeners.forEach(([node, type, handler, options]) => node.addEventListener(type, handler, options));

  // ----- Putaran render -----
  let last = null;
  let elapsed = 0;
  let slow = 0;
  let counted = 0;
  function tick(now) {
    const raw = last === null ? 0.016 : (now - last) / 1000;
    last = now;
    const dt = Math.min(raw, 0.1);
    if (!reducedMotion) elapsed += dt;
    frame(elapsed, dt);

    // Perangkat yang tersendat: turunkan resolusi dulu, lalu matikan bayangan.
    if (raw < 0.5) {
      counted += 1;
      if (raw > 0.032) slow += 1;
    }
    if (counted === 90) {
      if (slow > 45) {
        if (pixelRatio > 1) {
          pixelRatio = 1;
          renderer.setPixelRatio(1);
          resize();
        } else if (sun.castShadow) {
          sun.castShadow = false;
        }
      }
      counted = 0;
      slow = 0;
    }
  }

  // Gambar seluruh dunia sekali saat memuat, supaya tidak ada yang tersendat saat pertama kali terlihat.
  function warmUp() {
    const culled = [];
    scene.traverse((object) => {
      if (!object.frustumCulled) return;
      object.frustumCulled = false;
      culled.push(object);
    });
    renderer.render(scene, camera);
    culled.forEach((object) => {
      object.frustumCulled = true;
    });
  }

  resize();
  warmUp();
  return {
    setRanges,
    // "Start the Ride" memberi (ruas, kemajuan truk 0..1); null mengembalikan kendali ke scroll.
    setRide(index, progress) {
      if (index === null) ride = null;
      else ride = progress >= 1 ? index + 1 : index + inverseSmooth(progress);
    },
    legDistances() {
      const visible = ranges.map((_, i) => stops[stopIndex(i)]?.distance ?? 0);
      return visible.slice(1).map((distance, i) => Math.abs(distance - visible[i]));
    },
    start: () => renderer.setAnimationLoop(tick),
    dispose() {
      disposed = true;
      renderer.setAnimationLoop(null);
      listeners.forEach(([node, type, handler, options]) => node.removeEventListener(type, handler, options));
      kit.dispose();
      sun.dispose();
      renderer.dispose();
    },
  };
}
