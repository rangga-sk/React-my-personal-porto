import * as THREE from 'three';
import { C } from '../palette';
import { DEPOT_X } from '../route';
import { container, createRollDoor, createVan, pallet, parcel, person, pine, tree } from '../props';

const BAY_HEIGHT = 5.8;

// Gudang keberangkatan: pintu dok, tumpukan palet, kontainer, dan forklift yang mondar-mandir.
export function createWarehouse(kit) {
  const group = new THREE.Group();
  group.add(
    kit.build((b) => {
      b.box('#fff3c4', [58, 0.12, 24], [2, 0, -18]);
      // Bangunan utama
      b.at([-2, 0, -22], 0, () => {
        // Badan gudang disusun mengelilingi garasi truk di pintu kanan
        const bay = DEPOT_X + 2;
        const left = bay - 2.7 + 18;
        const right = 18 - (bay + 2.7);
        b.box(C.blue, [left, 11, 16], [-18 + left / 2, 0, 0]);
        b.box(C.blue, [right, 11, 16], [18 - right / 2, 0, 0]);
        b.box(C.blue, [5.4, 11 - BAY_HEIGHT, 16], [bay, BAY_HEIGHT, 0]);
        b.box(C.blue, [5.4, BAY_HEIGHT, 1], [bay, 0, -7.5]);
        b.box(C.navy, [5.4, BAY_HEIGHT, 0.2], [bay, 0, -6.9]);
        for (const side of [-2.65, 2.65]) b.box(C.navy, [0.12, BAY_HEIGHT, 14.6], [bay + side, 0, 0.2]);
        b.box(C.navy, [5.4, 0.12, 14.6], [bay, BAY_HEIGHT - 0.12, 0.2]);
        b.box(C.white, [37, 0.9, 17], [0, 11, 0]);
        b.box(C.navy, [left, 1, 0.1], [-18 + left / 2, 0, 8.02]);
        b.box(C.navy, [right, 1, 0.1], [18 - right / 2, 0, 8.02]);
        b.box(C.navy, [0.1, 1, 16.1], [18.02, 0, 0]);
        for (let i = 0; i < 6; i += 1) b.box(C.stone, [3.4, 0.7, 5], [-14 + i * 5.6, 11.9, -1]);
        // Pintu dok
        [-13, -5.5, 2].forEach((x, i) => {
          if (i === 2) {
            for (const side of [-2.9, 2.9]) b.box(C.white, [0.6, 7.2, 0.6], [x + side, 0, 8.1]);
            b.box(C.white, [6.4, 1.4, 0.6], [x, BAY_HEIGHT, 8.1]);
          } else {
            b.box(C.white, [6, 6.4, 0.5], [x, 1, 8]);
            b.box(C.stone, [4.8, 5.3, 0.6], [x, 1.2, 8.02]);
            for (let k = 0; k < 5; k += 1) b.box(C.white, [4.8, 0.12, 0.7], [x, 2.1 + k, 8.02]);
          }
          b.box(C.yellow, [6.4, 0.5, 1.8], [x, 7.6, 8.5]);
          if (i !== 2) for (const side of [-2.8, 2.8]) b.box(C.navy, [0.5, 1.1, 0.7], [x + side, 0.2, 8.3]);
        });
        // Kantor
        b.box(C.white, [9, 7.4, 3], [12.5, 0, 9]);
        b.box(C.navy, [7.6, 1.6, 3.1], [12.5, 4.6, 9]);
        b.box(C.navy, [7.6, 2.4, 3.1], [12.5, 0.6, 9]);
        b.box(C.yellow, [9.6, 0.5, 4.6], [12.5, 3.5, 9.4]);
      });
      // Halaman
      b.box('#fff3c4', [6.4, 0.1, 2.2], [DEPOT_X, 0, -5.4]);
      pallet(b, [-17, -10.6], 2, 0.1);
      pallet(b, [-13.6, -10.2], 1, -0.12);
      parcel(b, [-4.8, 0.12, -12.2], 1.8);
      parcel(b, [-6.4, 0.12, -11.6], 1.3, 0.2);
      pallet(b, [21, -11.5], 3);
      pallet(b, [24.6, -10.8], 2, 0.2);
      container(b, [30, 0, -21], C.coral, Math.PI / 2);
      container(b, [34, 0, -21], C.white, Math.PI / 2);
      container(b, [32, 2.95, -21.4], C.blue, Math.PI / 2);
      person(b, [18.2, 0.1, -9.6], { shirt: C.coral, helmet: C.white });
      person(b, [-4.2, 0.1, -9.8], { shirt: C.blue, helmet: C.yellow });
      for (let i = 0; i < 5; i += 1) b.cone(C.coral, [0.4, 1], [-23 + i * 2.6, 0.1, -7.2]);
      [[-30, -10, 1.3], [-34, -20, 1.6], [44, -30, 1.5], [16, 10, 1.1], [44, 14, 1.2]].forEach(
        ([x, z, size]) => tree(b, [x, z], size),
      );
      [[-31, -28, 1.6], [42, -13, 1.2], [48, 9, 1.1]].forEach(([x, z, size]) => pine(b, [x, z], size));
    }),
  );

  const door = createRollDoor(kit, 5.2, BAY_HEIGHT);
  door.position.set(DEPOT_X, 0, -14.6);
  group.add(door);

  const van = createVan(kit, C.white);
  van.position.set(-23, 0.1, -13);
  van.rotation.y = 0.5;
  group.add(van);

  const forklift = kit.build((b) => {
    b.box(C.yellow, [2, 1, 1.4], [0, 0.4, 0]);
    b.box(C.navy, [0.9, 0.5, 1.2], [-0.5, 1.4, 0]);
    b.box(C.navy, [1.5, 0.1, 1.5], [-0.2, 3, 0]);
    for (const z of [-0.6, 0.6]) {
      b.box(C.navy, [0.1, 1.6, 0.1], [0.45, 1.4, z]);
      b.box(C.navy, [0.14, 3.4, 0.14], [1.15, 0.2, z * 0.7]);
      b.box(C.road, [1.6, 0.1, 0.2], [2, 0.5, z * 0.6]);
      for (const x of [-0.65, 0.65]) b.cylinder(C.navy, [0.42, 0.3], [x, 0.42, z * 1.3 - 0.15], [Math.PI / 2, 0, 0]);
    }
    person(b, [-0.2, 1, 0], { shirt: C.blue, helmet: C.white, scale: 0.8 });
    parcel(b, [2.1, 0.6, 0], 1.5);
  });
  group.add(forklift);

  return {
    group,
    door,
    update(time) {
      const swing = Math.sin(time * 0.45);
      forklift.position.set(13 + swing * 5, 0.1, -7.4);
      forklift.rotation.y = Math.cos(time * 0.45) >= 0 ? 0 : Math.PI;
    },
  };
}
