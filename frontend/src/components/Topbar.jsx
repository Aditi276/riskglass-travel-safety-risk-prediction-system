import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Icon } from './icons';

const NAV_ITEMS = [
  { to: '/search', label: 'Search', icon: Icon.Search },
  { to: '/dashboard', label: 'Briefing', icon: Icon.Lens },
  { to: '/alerts', label: 'Alerts', icon: Icon.Bell },
  { to: '/plans', label: 'My Plans', icon: Icon.Suitcase },
];

export default function Topbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const items = user?.role === 'admin' ? [...NAV_ITEMS, { to: '/admin', label: 'Admin', icon: Icon.Admin }] : NAV_ITEMS;

  return (
    <div className="topbar">
      <NavLink to={user ? '/dashboard' : '/'} className="brand">
        <div className="brand-mark">
          <Icon.Lens />
        </div>
        <div>
          <div className="brand-name">RiskGlass</div>
          <div className="brand-sub">Risk, in focus</div>
        </div>
      </NavLink>

      {user && (
        <>
          <button className="nav-mobile-toggle" onClick={() => setMobileOpen((v) => !v)} aria-label="Toggle navigation">
            <Icon.Menu />
          </button>
          <div className={`nav-links ${mobileOpen ? 'mobile-open' : ''}`}>
            {items.map(({ to, label, icon: IconCmp }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) => `nav-btn ${isActive ? 'active' : ''}`}
                onClick={() => setMobileOpen(false)}
              >
                {label}
              </NavLink>
            ))}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div className="user-chip">
              <span className="user-dot" />
              {user.name}
              {user.role === 'admin' ? ' · admin' : ''}
            </div>
            <button
              className="logout-link"
              onClick={() => {
                logout();
                navigate('/');
              }}
            >
              Sign out
            </button>
          </div>
        </>
      )}
      {!user && <div className="user-chip">Full-stack build — MongoDB-backed risk feed</div>}
    </div>
  );
}
