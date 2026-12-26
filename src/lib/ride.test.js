import { describe, expect, it } from 'vitest';
import { RIDE, cruise, delayed, planRide, rideAt } from './ride';

describe('cruise', () => {
  it('goes from 0 to 1 without jumps or stepping back', () => {
    let last = 0;
    let lastSpeed = 0;
    for (let t = 0; t <= 5.0001; t += 1 / 60) {
      const now = cruise(t, 5, 1);
      const speed = (now - last) * 60;
      expect(now).toBeGreaterThanOrEqual(last - 1e-9);
      expect(Math.abs(speed - lastSpeed)).toBeLessThan(0.02);
      last = now;
      lastSpeed = speed;
    }
    expect(cruise(0, 5, 1)).toBeCloseTo(0);
    expect(cruise(5, 5, 1)).toBeCloseTo(1);
  });

  it('works when the leg is shorter than two ramps', () => {
    expect(cruise(0.5, 1, 1)).toBeCloseTo(0.5);
    expect(cruise(1, 1, 1)).toBeCloseTo(1);
  });
});

describe('delayed', () => {
  it('holds the page still while the truck leaves the garage, then catches up', () => {
    expect(delayed(0.1, 0.3)).toBe(0);
    expect(delayed(0.3, 0.3)).toBe(0);
    expect(delayed(0.65, 0.3)).toBeCloseTo(0.5);
    expect(delayed(1, 0.3)).toBe(1);
  });
});

describe('ride plan', () => {
  const plan = planRide([120, 11]);

  it('pauses three seconds at each stop', () => {
    const [first, second] = plan.legs;
    expect(second.start - (first.start + first.duration)).toBeCloseTo(3);
    expect(rideAt(plan, first.duration + 0.01)).toMatchObject({ index: 0, done: false });
    expect(rideAt(plan, first.duration + 2.9).progress).toBe(1);
    expect(rideAt(plan, second.start + 0.1).index).toBe(1);
  });

  it('finishes at the last stop without waiting', () => {
    expect(plan.end).toBeCloseTo(120 / RIDE.speed + RIDE.ramp + 3 + RIDE.minLeg);
    expect(rideAt(plan, plan.end)).toEqual({ index: 1, progress: 1, done: true });
  });

  it('jumps between stops when motion is reduced, still pausing', () => {
    const still = planRide([120, 11], { instant: true });
    expect(rideAt(still, 0)).toMatchObject({ index: 0, progress: 1, done: false });
    expect(rideAt(still, 3)).toMatchObject({ index: 1, progress: 1, done: true });
  });

  it('survives a page with a single stop', () => {
    expect(rideAt(planRide([]), 0).done).toBe(true);
  });
});
