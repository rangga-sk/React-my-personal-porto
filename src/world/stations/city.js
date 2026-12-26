import * as THREE from 'three';
import { findIcon } from '../../lib/stack';
import { C, NEON, NIGHT } from '../palette';
import { PROJECT_GAP } from '../route';
import { parcel, person, tree } from '../props';

// Pseudo-acak dengan benih tetap supaya kota selalu sama.
function seeded(seed) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

// Sebagian jendela menyala, sisanya hanya kaca gelap.
function windows(b, [w, h, d], [x, y, z], random, litShare) {
  const pane = (size, at) => {
    if (random() < litShare) b.lit(random() < 0.8 ? NIGHT.lit : NEON[0], size, at);
    else b.glass(NIGHT.glass, size, at);
  };
  const columns = Math.floor(w / 2);
  const depth = Math.floor(d / 2);
  for (let row = 0; row < Math.floor(h / 2); row += 1) {
    const at = y + 0.7 + row * 2;
    for (let i = 0; i < columns; i += 1) {
      const px = x - w / 2 + (i + 0.5) * (w / columns);
      pane([1.1, 1.1, 0.12], [px, at, z + d / 2]);
      pane([1.1, 1.1, 0.12], [px, at, z - d / 2]);
    }
    for (let i = 0; i < depth; i += 1) {
      const pz = z - d / 2 + (i + 0.5) * (d / depth);
      pane([0.12, 1.1, 1.1], [x + w / 2, at, pz]);
      pane([0.12, 1.1, 1.1], [x - w / 2, at, pz]);
    }
  }
}

function block(b, wall, size, at, random, litShare = 0.3) {
  b.box(wall, size, at);
  windows(b, size, at, random, litShare);
}

// Garis neon mengelilingi tepi atas sebuah kotak.
function ring(b, color, [w, d], [x, y, z], size = 0.24) {
  for (const side of [-1, 1]) {
    b.neon(color, [w + size, size, size], [x, y, z + (side * d) / 2]);
    b.neon(color, [size, size, d + size], [x + (side * w) / 2, y, z]);
  }
}

function corners(b, color, [w, h, d], [x, y, z], size = 0.24) {
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) b.neon(color, [size, h, size], [x + (sx * w) / 2, y, z + (sz * d) / 2]);
  }
}

// Empat bentuk gedung bergantian; bagian depan menghadap +z lokal.
const TOWERS = [
  (b, neon, random) => {
    block(b, C.blue, [12, 14, 8], [0, 4, -3], random);
    block(b, C.blue, [7, 6, 6], [0, 18, -3], random);
    corners(b, neon, [12, 14, 8], [0, 4, -3]);
    ring(b, neon, [12, 8], [0, 18, -3]);
    ring(b, neon, [7, 6], [0, 24, -3]);
    b.cylinder(C.white, [0.14, 5], [0, 24, -3]);
    b.neon(neon, [0.5, 0.5, 0.5], [0, 29, -3]);
  },
  (b, neon, random) => {
    block(b, NIGHT.wallAlt, [6.4, 17, 8], [-4, 4, -3], random);
    block(b, C.blue, [6.4, 12, 8], [4, 4, -3], random);
    corners(b, neon, [6.4, 17, 8], [-4, 4, -3]);
    ring(b, neon, [6.4, 8], [-4, 21, -3]);
    ring(b, neon, [6.4, 8], [4, 16, -3]);
  },
  (b, neon) => {
    b.cylinder(NIGHT.wallAlt, [5.4, 17], [0, 4, -3]);
    // Gelang neon bertingkat: cakram terang yang sedikit lebih lebar dari menara.
    for (let i = 0; i < 5; i += 1) b.cylinder(i % 2 ? C.white : neon, [5.65, 0.45], [0, 6 + i * 3.2, -3]);
    b.cylinder(C.blue, [3.4, 2], [0, 21, -3]);
    b.ball(neon, 1.8, [0, 23, -3]);
  },
  (b, neon, random) => {
    block(b, NIGHT.wallAlt, [14, 8, 8], [0, 4, -3], random);
    block(b, C.blue, [10, 6, 7], [-2, 12, -3], random);
    block(b, NIGHT.wallAlt, [6, 6, 6], [-4, 18, -3], random);
    ring(b, neon, [14, 8], [0, 12, -3]);
    ring(b, neon, [10, 7], [-2, 18, -3]);
    ring(b, neon, [6, 6], [-4, 24, -3]);
  },
];

function coverSign(kit, project, width, height, onTexture) {
  if (!project.cover) return kit.textSign([project.title], width, height, C.white, C.navy);
  const texture = new THREE.TextureLoader().load(project.cover, ({ image }) => {
    // Potong gambar seperti object-fit: cover, dari sisi atas.
    const ratio = image.width / image.height / (width / height);
    texture.repeat.set(Math.min(1, 1 / ratio), Math.min(1, ratio));
    texture.offset.set((1 - texture.repeat.x) / 2, 1 - texture.repeat.y);
    onTexture(texture);
  });
  return kit.sign(texture, width, height);
}

function createDrone(kit, neon) {
  return kit.build((b) => {
    b.box(C.white, [1.8, 0.5, 1.2], [0, 1.6, 0]);
    b.neon(neon, [1.9, 0.12, 0.12], [0, 1.7, 0.66]);
    for (const x of [-1.3, 1.3]) {
      for (const z of [-1, 1]) {
        b.box(C.navy, [0.9, 0.14, 0.14], [x * 0.75, 1.9, z * 0.75], x * z > 0 ? -0.7 : 0.7);
        b.cylinder(C.sky, [0.72, 0.08], [x, 2.1, z]);
      }
    }
    parcel(b, [0, 0.4, 0], 1.3);
  });
}

export function createCity(kit, spots, projects, onTexture) {
  const group = new THREE.Group();
  const targets = [];
  const spinners = [];
  const drones = [];
  const random = seeded(77);

  spots.forEach((spot, i) => {
    const project = projects[i];
    const neon = NEON[i % NEON.length];
    const building = new THREE.Group();
    building.position.set(spot.x + 18, 0, spot.z);
    building.rotation.y = -Math.PI / 2;
    building.userData.slug = project.slug;
    building.add(
      kit.build((b) => {
        b.box(NIGHT.pavement, [24, 0.16, 26], [0, 0, 0]);
        b.box(NIGHT.wall, [18, 4, 15], [0, 0.1, 0]);
        for (let k = 0; k < 6; k += 1) b.lit(NIGHT.lit, [1.9, 2, 0.1], [-6.25 + k * 2.5, 0.8, 7.5]);
        for (let k = 0; k < 4; k += 1) {
          for (const side of [-9, 9]) b.lit(NIGHT.lit, [0.1, 2, 2], [side, 0.8, -4.5 + k * 3]);
        }
        b.box(NIGHT.wallAlt, [18.6, 0.5, 15.6], [0, 4, 0]);
        ring(b, neon, [18.6, 15.6], [0, 4.1, 0]);
        TOWERS[i % TOWERS.length](b, neon, random);
        // Papan project berbingkai neon
        b.box(C.navy, [13.6, 7.8, 0.4], [0, 6, 6]);
        for (const x of [-5, 5]) b.box(C.navy, [0.4, 1.7, 0.4], [x, 4.4, 6]);
        for (const x of [-6.8, 6.8]) b.neon(neon, [0.22, 7.8, 0.22], [x, 6, 6.2]);
        for (const y of [5.9, 13.7]) b.neon(neon, [13.8, 0.22, 0.22], [0, y, 6.2]);
      }),
    );
    const sign = coverSign(kit, project, 13, 7.2, onTexture);
    sign.position.set(0, 9.9, 6.25);
    building.add(sign);

    project.stack.map(findIcon).filter(Boolean).slice(0, 4).forEach((icon, k, list) => {
      const cube = kit.iconCube(icon, 2.3, k % 2 ? C.white : C.yellow, C.navy);
      cube.position.set((k - (list.length - 1) / 2) * 3.4, 0.16, 10.4);
      building.add(cube);
      spinners.push(cube);
    });
    group.add(building);
    targets.push(building);

    const drone = createDrone(kit, neon);
    group.add(drone);
    drones.push({ drone, x: spot.x + 4, z: spot.z + PROJECT_GAP / 2, phase: i * 1.7 });
  });

  group.add(
    kit.build((b) => {
      spots.forEach((spot, i) => {
        // Gedung latar tanpa neon, hanya jendela yang menyala
        for (let k = 0; k < 6; k += 1) {
          const height = 6 + Math.floor(random() * 9) * 2;
          const wide = 8 + Math.floor(random() * 3) * 2;
          const at = [spot.x + 42 + (k % 2) * 16, 0, spot.z - 12 + Math.floor(k / 2) * 12];
          block(b, k % 2 ? NIGHT.wallFar : NIGHT.wall, [wide, height, 8], at, random, 0.22);
        }
        // Celah antar gedung: taman kecil
        const gapZ = spot.z + PROJECT_GAP / 2;
        tree(b, [spot.x + 12, gapZ], 1.2);
        tree(b, [spot.x + 20, gapZ + 1], 1.5);
        person(b, [spot.x + 7.4, 0, gapZ - 3], { shirt: i % 2 ? C.yellow : C.coral });
        // Sisi seberang sengaja rendah agar kamera tidak terhalang
        tree(b, [spot.x - 11, spot.z - 9], 0.9);
        tree(b, [spot.x - 15, spot.z + 7], 1.1);
        // Lampu tepi jalan
        for (const side of [-5.2, 5.2]) {
          for (let k = 0; k < 4; k += 1) b.neon(NEON[0], [0.16, 0.16, 5], [spot.x + side, 0.1, spot.z - 13.5 + k * 9]);
        }
        // Zebra cross
        for (let k = 0; k < 5; k += 1) b.box(C.white, [0.9, 0.03, 3.4], [spot.x - 3.4 + k * 1.7, 0.02, gapZ]);
      });
    }),
  );

  return {
    group,
    targets,
    update(time) {
      spinners.forEach((cube, i) => {
        cube.rotation.y = Math.sin(time * 0.6 + i) * 0.35;
      });
      drones.forEach(({ drone, x, z, phase }) => {
        const t = time * 0.4 + phase;
        drone.position.set(x + Math.sin(t) * 5, 11 + Math.sin(t * 2.3) * 0.6, z + Math.cos(t) * 7);
        drone.rotation.y = -t;
      });
    },
  };
}
