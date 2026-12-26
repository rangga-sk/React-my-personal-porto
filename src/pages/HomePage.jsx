import { useCallback, useMemo, useRef, useState } from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { collectStack } from '../lib/stack';
import { supportsWebGL } from '../lib/webgl';
import useRide from '../hooks/useRide';
import { Stop as StopIcon } from '../components/ui/Icons';
import WorldCanvas from '../components/world/WorldCanvas';
import Intro from '../components/home/Intro';
import Experience from '../components/home/Experience';
import Toolkit from '../components/home/Toolkit';
import ProjectStops from '../components/home/ProjectStops';
import Contact from '../components/home/Contact';
import '../styles/home.css';

export default function HomePage() {
  const { mode, projects, experience } = usePortfolio();
  const rootRef = useRef(null);
  const worldRef = useRef(null);
  const { riding, startRide, stopRide } = useRide(rootRef, worldRef);
  const [is3d, setIs3d] = useState(() => mode === '3d' && supportsWebGL());
  const fallBack = useCallback(() => setIs3d(false), []);
  const stack = useMemo(() => collectStack(projects, experience), [projects, experience]);
  const signLines = useMemo(() => {
    const [job] = experience;
    return job ? [job.role, job.period].filter(Boolean) : ['Portfolio'];
  }, [experience]);

  return (
    <main ref={rootRef} className={`home home--${is3d ? '3d' : '2d'}`}>
      {is3d && (
        <WorldCanvas
          rootRef={rootRef}
          projects={projects}
          stack={stack}
          signLines={signLines}
          worldRef={worldRef}
          onFail={fallBack}
        />
      )}
      <Intro is3d={is3d} onRide={startRide} />
      <Experience is3d={is3d} />
      <Toolkit is3d={is3d} stack={stack} />
      <ProjectStops is3d={is3d} />
      <Contact is3d={is3d} />
      {riding && (
        <button type="button" className="btn ride-stop" data-ride-control onClick={stopRide}>
          <StopIcon /> Stop the ride
        </button>
      )}
    </main>
  );
}
