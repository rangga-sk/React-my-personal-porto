import * as THREE from 'three';
import { C } from '../palette';
import { GARAGE_OFFSET } from '../route';
import { createCourier, createRollDoor, parcel, person, pine, tree } from '../props';

const GARAGE_HEIGHT = 5.8;

// Rumah pelanggan, akhir perjalanan paket.
export function createCustomer(kit, { x, z }) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  group.add(
    kit.build((b) => {
      b.box('#7fdc9f', [40, 0.1, 26], [0, 0, -19]);
      b.at([2, 0, -20], 0, () => {
        b.box(C.white, [14, 7, 10], [0, 0.1, 0]);
        b.prism(C.blue, [16, 5, 12.4], [0, 7.1, 0]);
        b.box(C.coral, [1.8, 4.4, 1.8], [4.4, 8.4, -2]);
        // Pintu, jendela, teras
        b.box(C.yellow, [2.4, 4.2, 0.3], [0, 0.8, 5]);
        b.ball(C.white, 0.14, [0.8, 2.6, 5.2]);
        for (const wx of [-4.4, 4.4]) {
          b.box(C.navy, [3, 2.6, 0.2], [wx, 2.4, 5]);
          b.box(C.white, [0.16, 2.6, 0.3], [wx, 2.4, 5]);
          b.box(C.white, [3, 0.16, 0.3], [wx, 3.6, 5]);
          b.box(C.kraft, [3.4, 0.7, 0.9], [wx, 1.6, 5.3]);
          for (let i = 0; i < 3; i += 1) b.ball(C.leaf, 0.45, [wx - 1 + i, 2.1, 5.35]);
        }
        b.box(C.stone, [5.4, 0.7, 4], [0, 0.1, 6.8]);
        b.box(C.stone, [4, 0.35, 1.2], [0, 0.1, 9.3]);
        for (const px of [-2.4, 2.4]) b.box(C.white, [0.3, 4.8, 0.3], [px, 0.8, 8.4]);
        b.box(C.blue, [6, 0.4, 4.4], [0, 5.6, 6.8]);
      });
      // Garasi yang cukup untuk satu truk, terbuka di depan
      b.at([GARAGE_OFFSET, 0, -20.8], 0, () => {
        for (const side of [-1, 1]) {
          b.box(C.white, [1.2, 7, 13.6], [side * 3.3, 0, 0]);
          b.box(C.navy, [0.1, GARAGE_HEIGHT, 13], [side * 2.68, 0, 0]);
        }
        b.box(C.white, [5.4, 7 - GARAGE_HEIGHT, 13.6], [0, GARAGE_HEIGHT, 0]);
        b.box(C.white, [5.4, GARAGE_HEIGHT, 0.6], [0, 0, -6.5]);
        b.box(C.navy, [5.4, GARAGE_HEIGHT, 0.1], [0, 0, -6.1]);
        b.box(C.blue, [8.6, 0.7, 14.6], [0, 7, 0]);
        b.box(C.yellow, [5.8, 0.4, 0.9], [0, GARAGE_HEIGHT, 7]);
      });
      b.box(C.white, [5.6, 0.05, 9.4], [GARAGE_OFFSET, 0.1, -9.4]);
      b.box(C.white, [3, 0.06, 5], [2, 0.1, -8]);
      // Serah terima paket
      person(b, [2.8, 0.8, -12.6], { shirt: C.blue, scale: 1.15 });
      person(b, [0.4, 0.1, -9.2], { shirt: C.yellow, helmet: C.white, scale: 1.15 });
      parcel(b, [1.5, 1.4, -9.9], 1.1, 0.4);
      parcel(b, [3.9, 0.8, -12], 0.9, 0.2);
      // Pagar dan kotak pos
      for (let i = 0; i < 12; i += 1) {
        const px = i < 6 ? -17 + i * 2.6 : 4.9 + (i - 6) * 0.85;
        b.box(C.white, [0.4, 1.6, 0.24], [px, 0, -6.4]);
      }
      b.box(C.white, [13.6, 0.24, 0.16], [-10.4, 0.9, -6.4]);
      b.box(C.white, [4.6, 0.24, 0.16], [7, 0.9, -6.4]);
      b.box(C.navy, [0.24, 1.6, 0.24], [-1.6, 0, -6.8]);
      b.box(C.yellow, [0.8, 0.8, 1.2], [-1.6, 1.6, -6.8]);
      tree(b, [-12, -14], 1.7);
      tree(b, [-15, -23], 1.3);
      tree(b, [20.5, -10], 1.2);
      pine(b, [-9, -27], 1.7);
      pine(b, [21, -29], 1.6);
      pine(b, [-22, -12], 1.2);
    }),
  );

  const door = createRollDoor(kit, 5.2, GARAGE_HEIGHT);
  door.position.set(GARAGE_OFFSET, 0.1, -14.5);
  group.add(door);

  const courier = createCourier(kit);
  courier.position.set(-4.6, 0, -5.2);
  courier.rotation.y = 0.15;
  group.add(courier);

  const pin = kit.build((b) => {
    b.cone(C.coral, [1.7, 3.6], [0, 0, 0], [Math.PI, 0, 0]);
    b.ball(C.coral, 1.95, [0, -0.5, 0]);
    b.ball(C.white, 0.95, [0, 0.55, 1.35]);
  });
  group.add(pin);

  return {
    group,
    door,
    update(time) {
      pin.position.set(1.6, 9.6 + Math.sin(time * 1.6) * 0.4, -9.6);
      pin.rotation.y = 0.45 + Math.sin(time * 0.8) * 0.3;
    },
  };
}
