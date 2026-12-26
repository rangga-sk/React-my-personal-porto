import * as THREE from 'three';
import { C } from './palette';

// Kendaraan menghadap +x; roda depan di x positif.

function wheels(kit, radius, positions, width = 0.5) {
  return positions.map(([x, z]) => {
    const wheel = kit.build((b) => {
      b.cylinder(C.navy, [radius, width], [0, 0, -width / 2], [Math.PI / 2, 0, 0]);
      b.cylinder(C.stone, [radius * 0.5, width + 0.06], [0, 0, -width / 2 - 0.03], [Math.PI / 2, 0, 0]);
      b.box(C.navy, [radius * 0.8, 0.12, width + 0.1], [0, -0.06, 0]);
    });
    wheel.position.set(x, radius, z);
    return wheel;
  });
}

function vehicle(kit, body, wheelList, radius) {
  const group = new THREE.Group();
  group.add(body, ...wheelList);
  group.userData.roll = (distance) => {
    wheelList.forEach((wheel) => {
      wheel.rotation.z = -distance / radius;
    });
  };
  return group;
}

export function createTruck(kit) {
  const body = kit.build((b) => {
    // Sasis
    b.box(C.navy, [9.4, 0.4, 1.9], [0, 0.75, 0]);
    b.box(C.road, [1.6, 0.6, 2.5], [-0.4, 0.5, 0]);
    // Boks kargo dengan rusuk dan garis oranye
    b.box(C.white, [6.2, 3.1, 2.7], [-1.7, 1.15, 0]);
    b.box(C.blue, [6.24, 0.9, 2.74], [-1.7, 1.55, 0]);
    b.box(C.yellow, [6.26, 0.24, 2.76], [-1.7, 2.55, 0]);
    b.box(C.stone, [6.3, 0.14, 2.8], [-1.7, 4.2, 0]);
    b.box(C.stone, [6.3, 0.14, 2.8], [-1.7, 1.1, 0]);
    for (const x of [-4.8, 1.4]) b.box(C.stone, [0.12, 3.1, 2.8], [x, 1.15, 0]);
    b.box(C.stone, [0.06, 2.7, 0.08], [-4.88, 1.3, 0]);
    for (const z of [-0.35, 0.35]) b.box(C.navy, [0.1, 0.7, 0.1], [-4.9, 2, z]);
    // Kabin
    b.box(C.yellow, [2.3, 1.5, 2.5], [3.05, 0.9, 0]);
    b.box(C.yellow, [1.9, 1.35, 2.4], [2.85, 2.4, 0]);
    b.box(C.navy, [0.06, 0.95, 2.1], [3.82, 2.55, 0]);
    b.box(C.navy, [1.1, 0.85, 2.46], [3, 2.6, 0]);
    b.box(C.white, [1.7, 0.5, 2], [2.7, 3.75, 0]);
    // Bumper, lampu, spion, tangga
    b.box(C.navy, [0.3, 0.45, 2.6], [4.2, 0.6, 0]);
    b.box(C.navy, [0.06, 0.5, 1.3], [4.2, 1.35, 0]);
    for (const z of [-0.95, 0.95]) {
      b.box(C.white, [0.08, 0.32, 0.42], [4.2, 1.3, z]);
      b.box(C.coral, [0.08, 0.25, 0.3], [-4.76, 0.8, z]);
      b.box(C.navy, [0.18, 0.7, 0.12], [3.7, 2.5, z * 1.5]);
    }
  });
  const positions = [2.9, -2.6, -3.9].flatMap((x) => [[x, 1.1], [x, -1.1]]);
  return vehicle(kit, body, wheels(kit, 0.62, positions), 0.62);
}

export function createCar(kit, color) {
  const body = kit.build((b) => {
    b.box(color, [4.2, 0.8, 2], [0, 0.45, 0]);
    b.box(color, [2.2, 0.75, 1.8], [-0.3, 1.25, 0]);
    b.box(C.navy, [2.26, 0.5, 1.5], [-0.3, 1.35, 0]);
    b.box(C.navy, [1.7, 0.5, 1.84], [-0.3, 1.35, 0]);
    for (const z of [-0.7, 0.7]) b.box(C.white, [0.06, 0.22, 0.4], [2.1, 0.85, z]);
  });
  const positions = [1.25, -1.25].flatMap((x) => [[x, 0.9], [x, -0.9]]);
  return vehicle(kit, body, wheels(kit, 0.44, positions, 0.35), 0.44);
}

export function createVan(kit, color) {
  const body = kit.build((b) => {
    b.box(color, [5.2, 2.2, 2.2], [-0.3, 0.55, 0]);
    b.box(color, [0.9, 1, 2.1], [2.6, 0.55, 0]);
    b.box(C.navy, [0.08, 0.8, 1.8], [2.28, 1.75, 0]);
    b.box(C.navy, [1, 0.75, 2.24], [1.5, 1.75, 0]);
    b.box(C.navy, [5.24, 0.2, 2.24], [-0.3, 0.55, 0]);
  });
  const positions = [1.7, -1.8].flatMap((x) => [[x, 0.98], [x, -0.98]]);
  return vehicle(kit, body, wheels(kit, 0.5, positions, 0.36), 0.5);
}

// Kurir motor dengan boks paket, pemandangan sehari-hari pengiriman di Indonesia.
export function createCourier(kit) {
  const body = kit.build((b) => {
    b.box(C.navy, [1.5, 0.35, 0.4], [0, 0.6, 0]);
    b.box(C.blue, [0.3, 0.9, 0.5], [0.75, 0.6, 0], [0, 0, 0.25]);
    b.box(C.navy, [0.1, 0.1, 1], [0.65, 1.5, 0]);
    b.box(C.yellow, [1, 0.95, 1.05], [-0.85, 1.05, 0]);
    person(b, [-0.05, 0.45, 0], { shirt: C.yellow, helmet: C.white, scale: 0.92 });
  });
  const list = wheels(kit, 0.42, [[0.95, 0], [-0.8, 0]], 0.22);
  return vehicle(kit, body, list, 0.42);
}

export function person(b, [x, y, z], { shirt = C.blue, helmet, scale: s = 1 } = {}) {
  b.box(C.navy, [0.45 * s, 0.75 * s, 0.6 * s], [x, y, z]);
  b.cylinder(shirt, [0.42 * s, 0.95 * s], [x, y + 0.7 * s, z]);
  b.ball(C.skin, 0.32 * s, [x, y + 1.62 * s, z]);
  if (helmet) b.ball(helmet, 0.36 * s, [x - 0.05 * s, y + 1.68 * s, z]);
  else b.cylinder(C.navy, [0.33 * s, 0.16 * s], [x, y + 2.12 * s, z]);
}

// Pintu gulung. setOpen(0) tertutup, setOpen(1) tergulung penuh ke atas.
export function createRollDoor(kit, width, height) {
  const door = kit.build((b) => {
    b.box(C.stone, [width, height, 0.2], [0, 0, 0]);
    for (let i = 0; i < 6; i += 1) b.box(C.white, [width, 0.14, 0.32], [0, 0.4 + (i * height) / 6, 0]);
    b.box(C.yellow, [width, 0.4, 0.34], [0, 0, 0]);
  });
  const base = new THREE.Group();
  base.add(door);
  base.userData.setOpen = (open) => {
    door.scale.y = Math.max(0.03, 1 - open);
    door.position.y = height * (1 - door.scale.y);
  };
  return base;
}

export function parcel(b, [x, y, z], size = 1, rotation = 0, color = C.kraft) {
  b.box(color, [size, size * 0.8, size], [x, y, z], rotation);
  b.box(C.white, [size * 0.2, size * 0.81, size * 1.01], [x, y, z], rotation);
}

export function pallet(b, [x, z], rows = 2, rotation = 0) {
  b.at([x, 0, z], rotation, () => {
    b.box(C.kraftDark, [2.8, 0.25, 2.8], [0, 0, 0]);
    for (let level = 0; level < rows; level += 1) {
      for (const px of [-0.68, 0.68]) {
        for (const pz of [-0.68, 0.68]) parcel(b, [px, 0.25 + level * 1.02, pz], 1.27);
      }
    }
  });
}

export function container(b, [x, y, z], color, rotation = 0) {
  b.at([x, y, z], rotation, () => {
    b.box(color, [9, 2.9, 3], [0, 0, 0]);
    for (let i = 0; i < 12; i += 1) b.box(color, [0.28, 2.5, 3.16], [-4.1 + i * 0.745, 0.2, 0]);
    for (const px of [-4.45, 4.45]) b.box(C.navy, [0.16, 2.94, 3.1], [px, 0, 0]);
    for (const pz of [-0.6, 0.6]) b.box(C.white, [0.08, 2.4, 0.08], [4.56, 0.25, pz]);
  });
}

export function tree(b, [x, z], size = 1, color = C.leaf) {
  b.cylinder(C.kraftDark, [0.22 * size, 1.6 * size], [x, 0, z]);
  b.ball(color, 1.5 * size, [x, 1.1 * size, z]);
  b.ball(color, 1 * size, [x + 0.5 * size, 2.7 * size, z + 0.2 * size]);
}

export function pine(b, [x, z], size = 1, color = C.leaf) {
  b.cylinder(C.kraftDark, [0.22 * size, 1.2 * size], [x, 0, z]);
  b.cone(color, [1.5 * size, 2.4 * size], [x, 1 * size, z]);
  b.cone(color, [1.1 * size, 2.1 * size], [x, 2.5 * size, z]);
}

export function lamp(b, [x, z], rotation = 0, color = C.white) {
  b.at([x, 0, z], rotation, () => {
    b.cylinder(color, [0.12, 7], [0, 0, 0]);
    b.box(color, [2.4, 0.16, 0.2], [1.1, 6.9, 0]);
    b.box(C.yellow, [0.9, 0.14, 0.4], [1.9, 6.76, 0]);
  });
}
