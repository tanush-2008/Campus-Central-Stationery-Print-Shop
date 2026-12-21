import { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Menu, Store, X } from 'lucide-react';
import { SHOP_INFO } from '../data/sampleQueue';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/generate', label: 'Generate Token' },
  { to: '/my-token', label: 'My Token' },
  { to: '/queue', label: 'Queue Status' },
  { to: '/admin', label: 'Admin' },
  { to: '/about', label: 'About' },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleClose = () => setMenuOpen(false);

  useEffect(() => {
    if (!menuOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };

    const mediaQuery = window.matchMedia('(min-width: 961px)');
    const handleMediaChange = (event) => {
      if (event.matches) {
        setMenuOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    mediaQuery.addEventListener('change', handleMediaChange);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      mediaQuery.removeEventListener('change', handleMediaChange);
    };
  }, [menuOpen]);

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <NavLink to="/" className="navbar-brand" onClick={handleClose}>
          <span className="navbar-logo" aria-hidden="true">
            <Store size={19} />
          </span>
          <span className="navbar-title">{SHOP_INFO.name}</span>
        </NavLink>

        <button
          type="button"
          className="navbar-toggle"
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>

        <nav
          id="primary-navigation"
          className={`navbar-links ${menuOpen ? 'is-open' : ''}`}
          aria-label="Main navigation"
        >
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={handleClose}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}
