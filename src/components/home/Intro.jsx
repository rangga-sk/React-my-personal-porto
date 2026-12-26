import { Link } from 'react-router-dom';
import { usePortfolio } from '../../context/PortfolioContext';
import { INTRO } from '../../data/intro';
import { FlatWarehouse } from '../flat/FlatScenes';
import { Play } from '../ui/Icons';
import Stop from './Stop';

export default function Intro({ is3d, onRide }) {
  const { profile } = usePortfolio();
  return (
    <Stop id="home" stop="intro" ground="intro" className="stop--intro" art={!is3d && <FlatWarehouse />}>
      <h1 className="intro__name">{profile.name}</h1>
      <p className="intro__lead">{INTRO.lead}</p>
      {INTRO.notes.map((note) => (
        <p key={note} className="intro__note">
          {note}
        </p>
      ))}
      <div className="actions">
        <button type="button" className="btn btn--primary" onClick={onRide}>
          <Play /> Start the Ride
        </button>
        <Link to="/#projects" className="btn">
          See my projects
        </Link>
        <Link to="/#contact" className="btn">
          Contact me
        </Link>
      </div>
      {is3d && <p className="intro__hint">Sit back and ride, or scroll to drive yourself. Drag the scene to look around.</p>}
    </Stop>
  );
}
