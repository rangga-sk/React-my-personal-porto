import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { usePortfolio } from '../../context/PortfolioContext';
import useActiveSection from '../../hooks/useActiveSection';
import { Close, Menu } from '../ui/Icons';
import LogoMark from '../ui/LogoMark';

const NAV_ITEMS = [
  { id: 'experience', label: 'Experience' },
  { id: 'stack', label: 'Stack' },
  { id: 'projects', label: 'Projects' },
  { id: 'contact', label: 'Contact' },
];
const SECTION_IDS = ['home', ...NAV_ITEMS.map((item) => item.id)];

export default function Navbar() {
  const { profile } = usePortfolio();
  const { pathname } = useLocation();
  const active = useActiveSection(SECTION_IDS, pathname === '/');
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return undefined;
    const handleKey = (event) => event.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [open]);

  const close = () => setOpen(false);

  return (
    <header className="nav">
      <Link to="/" className="nav__brand" onClick={close}>
        <LogoMark />
        {profile.nickname || profile.name}
      </Link>

      <button
        type="button"
        className="nav__toggle"
        aria-expanded={open}
        aria-controls="nav-menu"
        aria-label={open ? 'Close menu' : 'Open menu'}
        onClick={() => setOpen((value) => !value)}
      >
        {open ? <Close /> : <Menu />}
      </button>

      <nav id="nav-menu" className="nav__menu" data-open={open} aria-label="Main">
        <ul>
          {NAV_ITEMS.map((item) => (
            <li key={item.id}>
              <Link
                to={`/#${item.id}`}
                aria-current={active === item.id ? 'location' : undefined}
                onClick={close}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
