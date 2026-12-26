import { describe, expect, it } from 'vitest';
import { planRide, rideAt } from '../lib/ride';
import { PACE, createDriver } from './driver';

const total = 600;
const home = 5;
const make = () => createDriver({ total, home, startZone: 26, endZone: 30 });

// Jalankan sopir dan periksa aturan utama di setiap frame.
function run(driver, wanted, seconds, dt = 1 / 60, pace = PACE.ride) {
  const { state } = driver;
  for (let t = 0; t < seconds; t += dt) {
    const before = { ...state };
    driver.step(typeof wanted === 'function' ? wanted(t) : wanted, dt, pace);
    const moved = state.distance - before.distance;
    if (Math.abs(moved) > 1e-9) expect(Math.sign(moved)).toBe(before.direction);
    if (state.direction !== before.direction) {
      const hidden =
        (state.distance <= 0.01 && state.startDoor === 0) ||
        (state.distance >= total - 0.01 && state.endDoor === 0);
      expect(hidden || before.turning > 0).toBe(true);
    }
    expect(state.turns % 2 === 0 ? 1 : -1).toBe(state.direction);
    expect(state.distance).toBeGreaterThanOrEqual(0);
    expect(state.distance).toBeLessThanOrEqual(total);
  }
  return state;
}

describe('driver', () => {
  it('waits at the garage door, facing out', () => {
    const state = run(make(), home, 1);
    expect(state).toMatchObject({ distance: home, direction: 1, startDoor: 1 });
  });

  it('drives to a stop and stays facing forward', () => {
    const state = run(make(), 200, 4);
    expect(state.distance).toBeCloseTo(200, 1);
    expect(state.direction).toBe(1);
  });

  it('turns around on the road instead of reversing', () => {
    const driver = make();
    run(driver, 300, 5);
    const state = run(driver, 150, 5);
    expect(state.distance).toBeCloseTo(150, 1);
    expect(state.direction).toBe(-1);
  });

  it('parks behind a closed door at the end and leaves nose first', () => {
    const driver = make();
    const parked = { ...run(driver, total, 8) };
    expect(parked).toMatchObject({ distance: total, endDoor: 0, direction: -1 });
    const left = run(driver, 400, 5);
    expect(left.distance).toBeCloseTo(400, 1);
    expect(left.direction).toBe(-1);
    expect(left.travelled).toBeGreaterThan(parked.travelled);
  });

  it('returns to the first garage and comes back facing out', () => {
    const driver = make();
    run(driver, 200, 4);
    const state = run(driver, home, 7);
    expect(state).toMatchObject({ direction: 1, startDoor: 1 });
    expect(state.distance).toBeCloseTo(home, 1);
  });

  it('never turns around inside a garage or its driveway', () => {
    const driver = make();
    run(driver, 20, 0.4);
    let turnedAt = null;
    for (let i = 0; i < 400; i += 1) {
      driver.step(home, 1 / 60);
      if (driver.state.turning > 0 && turnedAt === null) turnedAt = driver.state.distance;
    }
    if (turnedAt !== null) expect(turnedAt).toBeGreaterThanOrEqual(26);
    expect(driver.state.distance).toBeCloseTo(home, 1);
  });

  it('ignores scroll jitter', () => {
    const driver = make();
    run(driver, 200, 4);
    const state = run(driver, (t) => 200 + Math.sin(t * 20) * 1.2, 2);
    expect(state.turns).toBe(0);
  });

  it('keeps every rule while someone scrolls erratically', () => {
    let seed = 42;
    const random = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    Object.values(PACE).forEach((pace) => {
      const driver = make();
      for (let i = 0; i < 80; i += 1) {
        run(driver, random() * 640 - 20, 0.2 + random() * 1.5, random() < 0.2 ? 0.1 : 1 / 60, pace);
      }
      const state = run(driver, 250, 20, 1 / 60, pace);
      expect(state.distance).toBeCloseTo(250, 0);
    });
  });

  it('rides the whole route smoothly, without jolts or stray turns', () => {
    const stops = [home, 160, 270, 281, 342, 353, total];
    const plan = planRide(stops.slice(1).map((stop, i) => stop - stops[i]));
    const driver = make();
    let lastSpeed = 0;
    let fastest = 0;
    let previous = driver.state.distance;
    for (let t = 0; t < plan.end; t += 1 / 60) {
      const { index, progress } = rideAt(plan, t);
      driver.step(stops[index] + (stops[index + 1] - stops[index]) * progress, 1 / 60);
      const speed = (driver.state.distance - previous) * 60;
      expect(Math.abs(speed - lastSpeed)).toBeLessThan(2);
      previous = driver.state.distance;
      lastSpeed = speed;
      fastest = Math.max(fastest, speed);
    }
    expect(driver.state.turns).toBe(0);
    expect(fastest).toBeLessThan(33);
    expect(total - driver.state.distance).toBeLessThan(1);
  });

  it('follows the scroll calmly: gentle acceleration and no hard stop', () => {
    const driver = make();
    let last = 0;
    for (let t = 0; t < 8; t += 1 / 60) {
      const before = driver.state.distance;
      driver.step(200, 1 / 60, PACE.scroll);
      const speed = (driver.state.distance - before) * 60;
      expect(Math.abs(speed - last)).toBeLessThan(3);
      expect(speed).toBeLessThanOrEqual(PACE.scroll.maxSpeed);
      last = speed;
    }
    expect(driver.state.distance).toBeCloseTo(200, 1);
  });

  it('resets without animation', () => {
    const driver = make();
    driver.reset(total);
    expect(driver.state).toMatchObject({ distance: total, direction: -1, endDoor: 0 });
    driver.reset(home);
    expect(driver.state).toMatchObject({ distance: home, direction: 1, startDoor: 1 });
  });
});
