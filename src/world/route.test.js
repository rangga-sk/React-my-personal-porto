import { describe, expect, it } from 'vitest';
import { DRIVEWAY_LENGTH, createLayout, createPath, damp, glide, locate } from './route';

const ranges = [
  { top: 0, bottom: 100 },
  { top: 200, bottom: 300 },
  { top: 500, bottom: 600 },
];

describe('locate', () => {
  it('holds still while a panel is being read', () => {
    expect(locate(-20, ranges)).toBe(0);
    expect(locate(50, ranges)).toBe(0);
    expect(locate(200, ranges)).toBe(1);
    expect(locate(300, ranges)).toBe(1);
    expect(locate(9999, ranges)).toBe(2);
  });

  it('moves between panels', () => {
    expect(locate(150, ranges)).toBeCloseTo(0.5);
    expect(locate(350, ranges)).toBeCloseTo(1.25);
  });

  it('never goes backwards, even when panels touch or overlap', () => {
    const touching = [
      { top: 0, bottom: 100 },
      { top: 100, bottom: 200 },
      { top: 190, bottom: 300 },
    ];
    let last = 0;
    for (let y = 0; y < 320; y += 1) {
      const now = locate(y, touching);
      expect(Number.isFinite(now)).toBe(true);
      expect(now).toBeGreaterThanOrEqual(last);
      last = now;
    }
  });

  it('survives an empty page', () => expect(locate(10, [])).toBe(0));
});

describe('createPath', () => {
  const path = createPath([[0, 0], [100, 0], [100, 100]], 10);

  it('follows the road and offsets to the left lane', () => {
    expect(path.pose(50)).toMatchObject({ x: 50, z: 0, heading: 0 });
    expect(path.pose(50, 2).z).toBeCloseTo(-2);
    expect(path.pose(path.total)).toMatchObject({ x: 100, z: 100 });
  });

  it('clamps outside the road', () => {
    expect(path.pose(-5).x).toBe(0);
    expect(path.pose(path.total + 50).z).toBe(100);
  });

  it('finds the distance of a point', () => {
    expect(path.nearest(40, -8)).toBeCloseTo(40);
    expect(path.pose(path.nearest(100, 60)).z).toBeCloseTo(60);
  });
});

describe('createLayout', () => {
  it.each([0, 1, 4, 12])('orders every stop along the road with %i projects', (count) => {
    const layout = createLayout(count);
    expect(layout.buildings).toHaveLength(count);
    const stops = [layout.highway, layout.hub, ...layout.buildings, layout.customer];
    const distances = stops.map(({ x, z }) => layout.path.nearest(x, z));
    expect(distances).toEqual([...distances].sort((a, b) => a - b));
    expect(new Set(distances).size).toBe(stops.length);
    expect(Math.min(...distances)).toBeGreaterThan(DRIVEWAY_LENGTH);
  });
});

it('damp gives the same result for one long frame or two short ones', () => {
  const once = damp(0, 1, 5, 0.032);
  const twice = damp(damp(0, 1, 5, 0.016), 1, 5, 0.016);
  expect(once).toBeCloseTo(twice);
});

describe('glide', () => {
  it('reaches the goal without overshoot, whatever the frame rate', () => {
    for (const dt of [1 / 120, 1 / 60, 0.1]) {
      let [value, velocity] = [0, 0];
      for (let t = 0; t < 4; t += dt) {
        [value, velocity] = glide(value, 1, velocity, 0.45, dt);
        expect(value).toBeLessThanOrEqual(1 + 1e-9);
      }
      expect(value).toBeCloseTo(1, 4);
    }
  });

  it('starts moving gradually', () => {
    const [value] = glide(0, 1, 0, 0.45, 1 / 60);
    expect(value).toBeLessThan(0.01);
  });
});
