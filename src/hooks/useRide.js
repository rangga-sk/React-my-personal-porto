import { useCallback, useEffect, useRef, useState } from 'react';
import { delayed, planRide, rideAt } from '../lib/ride';

const NARROW = 900;
const NAV_SPACE = 100;
const GARAGE_EXIT = 0.3; // bagian ruas pertama yang dipakai truk untuk keluar garasi
const IGNORED_KEYS = new Set(['Tab', 'Shift', 'Control', 'Alt', 'Meta']);

// Di layar sempit versi 3D, panel lewat di atas dunia dan bisa menutupi truk.
const coversWorld = (root) => root.classList.contains('home--3d') && window.innerWidth < NARROW;

// Posisi scroll yang pas untuk membaca tiap panel: di tengah layar, tapi tidak pernah di balik navbar.
function restingPoints(root) {
  const limit = document.documentElement.scrollHeight - window.innerHeight;
  return [...root.querySelectorAll('[data-stop]')].map((panel, index) => {
    if (index === 0) return 0;
    const { top, height } = panel.getBoundingClientRect();
    const y = top + window.scrollY;
    const rest = coversWorld(root)
      ? panel.closest('.stop').getBoundingClientRect().top + window.scrollY
      : y - Math.max((window.innerHeight - height) / 2, NAV_SPACE);
    return Math.min(Math.max(rest, 0), limit);
  });
}

// "Start the Ride": menggulir halaman dari awal sampai akhir dengan jeda di tiap perhentian.
// Begitu pengunjung menggulir, menekan tombol, atau mengklik, kendali kembali ke mereka.
export default function useRide(rootRef, worldRef) {
  const [riding, setRiding] = useState(false);
  const startScroll = useRef(0);

  const startRide = useCallback(() => {
    startScroll.current = window.scrollY;
    setRiding(true);
  }, []);
  const stopRide = useCallback(() => setRiding(false), []);

  useEffect(() => {
    if (!riding) return undefined;
    const root = rootRef.current;
    let points = restingPoints(root);
    const instant = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Tanpa dunia 3D, lama perjalanan mengikuti jarak gulirnya.
    const distances =
      worldRef.current?.legDistances() ??
      points.slice(1).map((y, i) => ((y - points[i]) / window.innerHeight) * 60);
    const plan = planRide(distances, { instant });

    let frame = 0;
    let last = null;
    let clock = 0;
    const tick = (now) => {
      // Tab yang sempat disembunyikan melanjutkan dari titik yang sama.
      clock += last === null ? 0 : Math.min((now - last) / 1000, 0.1);
      last = now;
      const { index, progress, done } = rideAt(plan, clock);
      const from = index === 0 ? startScroll.current : points[index];
      const to = points[index + 1] ?? from;
      const scrolled = index === 0 && coversWorld(root) ? delayed(progress, GARAGE_EXIT) : progress;
      window.scrollTo({ top: from + (to - from) * scrolled, behavior: 'instant' });
      worldRef.current?.setRide(index, progress);
      if (done) setRiding(false);
      else frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    const onPointer = (event) => {
      if (!event.target.closest?.('[data-ride-control], .world')) stopRide();
    };
    const onKey = (event) => {
      if (!event.repeat && !IGNORED_KEYS.has(event.key)) stopRide();
    };
    const onResize = () => {
      points = restingPoints(root);
    };
    window.addEventListener('wheel', stopRide, { passive: true });
    window.addEventListener('touchmove', stopRide, { passive: true });
    window.addEventListener('pointerdown', onPointer);
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    return () => {
      cancelAnimationFrame(frame);
      // eslint-disable-next-line react-hooks/exhaustive-deps -- dunia yang aktif saat berhenti, bukan saat mulai
      worldRef.current?.setRide(null);
      window.removeEventListener('wheel', stopRide);
      window.removeEventListener('touchmove', stopRide);
      window.removeEventListener('pointerdown', onPointer);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
    };
  }, [riding, rootRef, worldRef, stopRide]);

  return { riding, startRide, stopRide };
}
