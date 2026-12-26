import * as THREE from 'three';
import { C } from '../palette';
import { mix } from '../route';
import { person } from '../props';

const LANES = 3;
const LENGTH = 40;
const SPACING = 5;
const CUBE = 2.7;
const STYLES = [
  [C.white, C.navy],
  [C.yellow, C.navy],
  [C.blue, C.white],
  [C.sky, C.navy],
];

// Hub sortir: tiap paket di atas konveyor adalah satu teknologi.
export function createHub(kit, { x, z }, stack) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  const laneZ = (lane) => -12 - lane * 7;

  group.add(
    kit.build((b) => {
      b.box(C.white, [62, 0.1, 30], [0, 0, -20]);
      for (let lane = 0; lane < LANES; lane += 1) {
        const at = laneZ(lane);
        b.box(C.blue, [LENGTH + 6, 0.5, 4], [0, 1.5, at]);
        b.box(C.navy, [LENGTH + 6, 0.1, 3.2], [0, 2, at]);
        for (let i = 0; i < 8; i += 1) {
          for (const side of [-1.6, 1.6]) b.box(C.stone, [0.4, 1.5, 0.4], [-20 + i * 5.7, 0, at + side]);
        }
      }
      // Terowongan masuk dan keluar
      for (const side of [-1, 1]) {
        b.box(side < 0 ? C.yellow : C.blue, [7, 8, 23], [side * 24.5, 0, laneZ(1)]);
        b.box(C.white, [7.6, 0.6, 23.6], [side * 24.5, 8, laneZ(1)]);
        for (let lane = 0; lane < LANES; lane += 1) {
          b.box(C.navy, [0.2, 3.9, 4], [side * 20.95, 1.7, laneZ(lane)]);
        }
      }
      // Gerbang pemindai
      for (let lane = 0; lane < LANES; lane += 1) {
        const at = laneZ(lane);
        for (const side of [-2.5, 2.5]) b.box(C.coral, [1, 6.4, 0.6], [(lane - 1) * 9, 0, at + side]);
        b.box(C.coral, [1, 0.7, 5.6], [(lane - 1) * 9, 6.4, at]);
        b.box(C.yellow, [1.1, 0.2, 4.4], [(lane - 1) * 9, 6.2, at]);
      }
      person(b, [-13, 0.1, -8.4], { shirt: C.yellow, helmet: C.white, scale: 1.2 });
      person(b, [12, 0.1, -8.2], { shirt: C.blue, helmet: C.yellow, scale: 1.2 });
    }),
  );

  const perLane = LENGTH / SPACING;
  const cubes = stack.length === 0 ? [] : Array.from({ length: LANES * perLane }, (_, i) => {
    const [background, ink] = STYLES[(i + Math.floor(i / perLane)) % STYLES.length];
    const cube = kit.iconCube(stack[i % stack.length], CUBE, background, ink);
    group.add(cube);
    return { cube, lane: Math.floor(i / perLane), slot: i % perLane };
  });

  return {
    group,
    update(time) {
      cubes.forEach(({ cube, lane, slot }) => {
        const direction = lane % 2 ? -1 : 1;
        const t = (((slot / perLane + (direction * time * 1.1) / LENGTH) % 1) + 1) % 1;
        cube.position.set(mix(-LENGTH / 2 - 3, LENGTH / 2 + 3, t), 2.1, laneZ(lane));
      });
    },
  };
}
