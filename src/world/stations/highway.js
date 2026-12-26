import * as THREE from 'three';
import { C } from '../palette';
import { lamp, pine, tree } from '../props';

// Jalan raya: papan jalan berisi periode kerja, pagar pembatas, dan gerbang tol.
export function createHighway(kit, { x, z }, signLines) {
  const group = new THREE.Group();
  group.add(
    kit.build((b) => {
      // Pagar pembatas
      for (const side of [-1, 1]) {
        const railX = x + side * 5.6;
        b.box(C.white, [0.16, 0.4, 50], [railX, 0.7, z + 16]);
        for (let i = 0; i < 11; i += 1) b.box(C.stone, [0.2, 0.8, 0.2], [railX, 0, z - 8 + i * 4.8]);
      }
      for (let i = 0; i < 4; i += 1) {
        lamp(b, [x - 6.4, z + 38 - i * 15], 0);
      }
      // Papan jalan melintang
      for (const side of [-7.4, 7.4]) b.box(C.stone, [0.5, 11.4, 0.5], [x + side, 0, z - 11]);
      b.box(C.stone, [15.3, 0.4, 0.4], [x, 11, z - 11]);
      b.box(C.stone, [15.3, 0.4, 0.4], [x, 8.2, z - 11]);
      b.box(C.white, [12.6, 5, 0.3], [x, 7.3, z - 10.7]);
      // Gerbang tol
      b.box(C.road, [25, 0.06, 15], [x, 0, z - 29]);
      b.box(C.yellow, [27, 1.2, 7], [x, 8, z - 29]);
      b.box(C.white, [27.4, 0.4, 7.4], [x, 9.2, z - 29]);
      [-11, -5.4, 5.4, 11].forEach((dx) => {
        b.box(C.white, [1.2, 8, 1.2], [x + dx, 0, z - 29]);
        b.box(C.sky, [1.9, 2.6, 3], [x + dx, 0.4, z - 28]);
        b.box(C.navy, [2, 0.9, 2.4], [x + dx, 1.7, z - 28]);
        b.box(C.yellow, [2.4, 0.4, 7], [x + dx, 0.05, z - 28]);
      });
      for (const dx of [-8, 8]) b.box(C.white, [4, 0.22, 0.22], [x + dx, 1.5, z - 25.6]);
      // Bukit balok dan pohon di tepi jalan
      [[-19, 8, 9, 3], [-24, 0, 12, 6], [-20, -14, 8, 2.4], [-30, 20, 10, 4]].forEach(
        ([dx, dz, size, height]) => b.box('#3a72ff', [size, height, size], [x + dx, 0, z + dz]),
      );
      [[-10, 20], [-11.5, 6], [-10.5, -6], [-13, -18], [11, -8], [12, -40]].forEach(([dx, dz], i) =>
        tree(b, [x + dx, z + dz], 1 + (i % 3) * 0.18, [C.white, C.sky, C.yellow][i % 3]),
      );
      [[-15, 30], [-14, -40], [-24, 1], [-21, -2]].forEach(([dx, dz], i) =>
        b.at([0, i > 1 ? 6 : 0, 0], 0, () => pine(b, [x + dx, z + dz], 1.2, C.sky)),
      );
    }),
  );

  const sign = kit.textSign(signLines, 12, 4.4, C.yellow, C.navy);
  sign.position.set(x, 9.8, z - 10.5);
  group.add(sign);
  return { group };
}
