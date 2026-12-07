import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { moduleList } from '../config/modules';

const navItems = [
  { to: '/admin', label: 'Dashboard', icon: 'bi-grid-1x2', end: true },
  ...moduleList.map((m) => ({
    to: `/admin/${m.key}`,
    label: m.label,
    icon: m.icon,
  })),
  { to: '/admin/settings', label: 'Settings', icon: 'bi-gear' },
];

export default function Sidebar({ onNavigate }) {
  // Keep the sidebar open on wide screens and closed on narrow/half-screen layouts.
  const [isOpen, setIsOpen] = useState(() =>
    typeof window === 'undefined' ? true : window.innerWidth > 900
  );

  const toggleSidebar = () => setIsOpen((current) => !current);

  const handleNavigate = () => {
    // On a narrow viewport, close the drawer after choosing a page.
    if (typeof window !== 'undefined' && window.innerWidth <= 900) {
      setIsOpen(false);
      onNavigate?.();
    }
  };

  return (
    <>
      <button
        type="button"
        className={`sidebar-menu-toggle${isOpen ? ' is-open' : ''}`}
        onClick={toggleSidebar}
        aria-label={isOpen ? 'Hide navigation menu' : 'Show navigation menu'}
        aria-expanded={isOpen}
        aria-controls="sjmc-admin-sidebar"
        title={isOpen ? 'Hide menu' : 'Show menu'}
      >
        <span />
        <span />
        <span />
      </button>

      {isOpen && (
        <button
          type="button"
          className="sidebar-backdrop"
          aria-label="Close navigation menu"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside
        id="sjmc-admin-sidebar"
        className={`sidebar${isOpen ? ' open' : ''}`}
        aria-hidden={!isOpen}
      >
        <div className="sidebar-brand">
          <div className="logo-badge">S</div>
          <span>SJMC CMS</span>
        </div>

        <nav className="sidebar-nav" aria-label="Admin navigation">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `sidebar-link${isActive ? ' active' : ''}`
              }
              onClick={handleNavigate}
              tabIndex={isOpen ? 0 : -1}
            >
              <i className={`bi ${item.icon}`} aria-hidden="true" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
}
