import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faHome } from '@fortawesome/free-solid-svg-icons';

import './sjmc-theme.css';

function HomeButton() {
  const { pathname } = useLocation();

  // Home page par button aur icon dono hide
  if (pathname === '/') return null;

  return (
    <Link to="/" style={{ textDecoration: 'none' }} aria-label="Home">
      <button
        className="btn sjmc-btn-purple"
        style={{
          position: 'fixed',
          bottom: '20px',
          left: '20px',
          width: '48px',
          height: '48px',
          padding: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '18px',
          cursor: 'pointer',
          zIndex: 1040,
          background: '#33125a',
          color: '#ffffff',
          border: 'none',
          borderRadius: '50%',
          boxShadow: '0 4px 14px rgba(51, 18, 90, 0.35)',
        }}
      >
        <FontAwesomeIcon icon={faHome} color="#ffffff" />
      </button>
    </Link>
  );
}

export default HomeButton;