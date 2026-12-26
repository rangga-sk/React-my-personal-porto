import { clamp, damp } from './route';

// Sopir truk. Scroll hanya memberi tujuan; sopir yang memutuskan cara ke sana.
// Aturannya: truk selalu bergerak ke arah hadapnya. Untuk berbalik ia memutar di jalan,
// atau masuk garasi, menutup pintu, lalu keluar lagi dengan moncong di depan.

const DEADBAND = 3; // selisih kecil diabaikan supaya getaran scroll tidak memicu putar balik
const DOOR_TIME = 0.45;
const DOOR_RANGE = 70;

// Gaya mengemudi. `gain`: seberapa cepat jarak ke tujuan dikejar; `slowing`: perlambatan menjelang tujuan;
// `grip`: seberapa cepat laju menyesuaikan; `brake`: pengereman sebelum putar balik.
export const PACE = {
  // Mengikuti jadwal "Start the Ride" dengan tepat.
  ride: { gain: 8, maxSpeed: 220, acceleration: 170, slowing: Infinity, grip: 32, brake: 32, turnTime: 0.9 },
  // Mengikuti scroll dengan santai.
  scroll: { gain: 3.4, maxSpeed: 120, acceleration: 90, slowing: 130, grip: 14, brake: 5, turnTime: 1.3 },
};

// Laju yang pas untuk sisa jarak: mengerem dengan perlambatan tetap, lalu mendarat halus di dekat tujuan.
function approachSpeed(gap, { gain, slowing }) {
  const landing = slowing / gain ** 2;
  return gap <= landing ? gap * gain : Math.sqrt(2 * slowing * (gap - landing / 2));
}

export function createDriver({ total, home, startZone, endZone }) {
  const state = {
    distance: home,
    speed: 0,
    direction: 1,
    turns: 0, // jumlah setengah putaran yang sudah selesai
    turning: 0, // 0..1 selama putar balik di jalan
    travelled: 0, // selalu bertambah, untuk putaran roda
    startDoor: 1,
    endDoor: 0,
  };
  const inStartGarage = () => state.distance <= 0.01;
  const inEndGarage = () => state.distance >= total - 0.01;

  function face(direction) {
    if (direction !== state.direction) state.turns += 1;
    state.direction = direction;
  }

  // Lompat langsung tanpa animasi (halaman baru dibuka atau pindah jauh).
  function reset(distance) {
    state.distance = clamp(distance, home, total);
    Object.assign(state, { speed: 0, turning: 0, startDoor: 1, endDoor: 0 });
    face(inEndGarage() ? -1 : 1);
  }

  // Titik tujuan searah hadap truk, atau null bila harus berbalik di tempat.
  function chooseTarget(wanted) {
    const { distance, direction } = state;
    if (direction > 0) {
      if (wanted >= distance - DEADBAND) return Math.max(distance, wanted);
      if (distance < startZone) return startZone;
      return distance > total - endZone ? total : null;
    }
    const goal = wanted <= home + 0.01 ? 0 : wanted;
    if (goal <= distance + DEADBAND) return Math.min(distance, goal);
    if (distance > total - endZone) return total - endZone;
    return distance < startZone ? 0 : null;
  }

  function moveDoors(wanted, dt) {
    const { distance, direction } = state;
    const step = (value, open) => clamp(value + ((open ? 1 : -1) * dt) / DOOR_TIME, 0, 1);
    state.startDoor = step(state.startDoor, !(inStartGarage() && direction < 0));
    const leaving = direction < 0 && wanted < total - 0.5;
    const passing = distance > total - DOOR_RANGE && !inEndGarage();
    state.endDoor = step(state.endDoor, passing || (inEndGarage() && leaving));
    if (inStartGarage() && direction < 0 && state.startDoor === 0) face(1);
    if (inEndGarage() && direction > 0 && state.endDoor === 0) face(-1);
  }

  function step(rawWanted, dt, pace = PACE.ride) {
    const wanted = clamp(rawWanted, home, total);
    moveDoors(wanted, dt);

    if (state.turning > 0) {
      state.turning += dt / pace.turnTime;
      if (state.turning >= 1) {
        state.turning = 0;
        face(-state.direction);
      }
      return state;
    }

    const blocked =
      (inStartGarage() && (state.direction < 0 || state.startDoor < 0.9)) ||
      (inEndGarage() && (state.direction > 0 || state.endDoor < 0.9));
    if (blocked) {
      state.speed = 0;
      return state;
    }

    const target = chooseTarget(wanted);
    const gap = target === null ? 0 : Math.abs(target - state.distance);
    const cruise = Math.min(approachSpeed(gap, pace), pace.maxSpeed);
    const next = damp(state.speed, cruise, target === null ? pace.brake : pace.grip, dt);
    state.speed = Math.min(next, state.speed + pace.acceleration * dt);

    if (target === null) {
      if (state.speed < 3) {
        state.speed = 0;
        state.turning = Math.min(1, dt / pace.turnTime) || 0.001;
        return state;
      }
      const brake = Math.min(state.speed * dt, 40);
      state.distance = clamp(state.distance + brake * state.direction, 0, total);
      state.travelled += brake;
      return state;
    }
    const move = gap < 0.02 ? gap : Math.min(state.speed * dt, gap);
    state.distance += move * state.direction;
    state.travelled += move;
    return state;
  }

  return { state, step, reset };
}
