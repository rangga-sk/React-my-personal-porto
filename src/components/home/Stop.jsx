import { Link } from 'react-router-dom';
import { ArrowUp } from '../ui/Icons';

// Satu perhentian di rute. Di mode 3D `art` tidak dipakai karena adegannya ada di kanvas.
export default function Stop({ id, stop, ground, side = 'left', className = '', art, children }) {
  return (
    <section id={id} className={`stop ${className}`} data-ground={ground} data-side={side}>
      <div className="stop__panel" data-stop={stop}>
        {children}
        {stop !== 'intro' && (
          <Link to="/" state={{ curtain: true }} className="btn stop__back">
            <ArrowUp /> Back to start
          </Link>
        )}
      </div>
      {art && <div className="stop__art">{art}</div>}
    </section>
  );
}
