import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

// Mengukur panel di halaman agar dunia 3D tahu kapan harus berhenti di tiap lokasi.
function measure(root) {
  const slack = window.innerHeight * 0.06;
  return [...root.querySelectorAll('[data-stop]')].map((panel) => {
    const rect = panel.getBoundingClientRect();
    return {
      key: panel.dataset.stop,
      side: panel.closest('[data-side]').dataset.side,
      top: rect.top + window.scrollY - slack,
      bottom: rect.bottom + window.scrollY + slack,
    };
  });
}

export default function WorldCanvas({ rootRef, projects, stack, signLines, worldRef, onFail }) {
  const canvasRef = useRef(null);
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let disposed = false;
    let world = null;
    const root = rootRef.current;
    const update = () => world?.setRanges(measure(root));
    const observer = new ResizeObserver(update);

    async function start() {
      try {
        const { createWorld } = await import('../../world/createWorld');
        if (disposed) return;
        const created = await createWorld({
          canvas: canvasRef.current,
          projects,
          stack,
          signLines,
          reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
          onSelect: (slug) => navigate(`/projects/${slug}`),
        });
        if (disposed) {
          created.dispose();
          return;
        }
        world = created;
        worldRef.current = created;
        update();
        observer.observe(root);
        window.addEventListener('resize', update);
        world.start();
        setReady(true);
      } catch (error) {
        console.error('3D scene failed, falling back to 2D:', error);
        if (!disposed) onFail();
      }
    }
    start();

    return () => {
      disposed = true;
      observer.disconnect();
      window.removeEventListener('resize', update);
      worldRef.current = null;
      world?.dispose();
    };
  }, [rootRef, worldRef, projects, stack, signLines, navigate, onFail]);

  return <canvas ref={canvasRef} className="world" data-ready={ready} aria-hidden="true" />;
}
