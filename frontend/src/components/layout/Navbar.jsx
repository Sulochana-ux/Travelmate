import React, { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { PlaneTakeoff, User, Shield, Menu, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { getAuthItem, clearAuthStorage } from '../../services/api';
import LanguageSelector from './LanguageSelector';
import './Navbar.css';

const readAuthSnapshot = () => {
  const token = getAuthItem('token');
  if (!token) return { userName: null, userRole: null };
  return {
    userName: getAuthItem('fullName') || 'User',
    userRole: getAuthItem('role') || 'ROLE_USER',
  };
};

const Navbar = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [auth, setAuth] = useState(readAuthSnapshot);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const syncAuth = () => setAuth(readAuthSnapshot());
    window.addEventListener('authChange', syncAuth);
    window.addEventListener('storage', syncAuth);
    return () => {
      window.removeEventListener('authChange', syncAuth);
      window.removeEventListener('storage', syncAuth);
    };
  }, []);

  const handleLogout = () => {
    clearAuthStorage();
    setAuth({ userName: null, userRole: null });
    setMobileOpen(false);
    navigate('/');
  };

  const isAdmin = auth.userRole === 'ROLE_ADMIN' || auth.userRole === 'ADMIN';

  return (
    <header className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo" onClick={() => setMobileOpen(false)}>
          <PlaneTakeoff size={26} className="logo-icon" aria-hidden="true" />
          <span className="logo-text">TravelMate AI</span>
        </Link>

        <nav className="navbar-nav" aria-label="Primary">
          <button
            type="button"
            className="navbar-menu-toggle"
            aria-expanded={mobileOpen}
            aria-controls="primary-site-menu"
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
            <span>Menu</span>
          </button>

          <ul id="primary-site-menu" className={`navbar-links ${mobileOpen ? 'is-open' : ''}`}>
            <li>
              <NavLink to="/" end className="nav-link" onClick={() => setMobileOpen(false)}>
                {t('nav.home')}
              </NavLink>
            </li>
            <li>
              <NavLink to="/explore" className="nav-link" onClick={() => setMobileOpen(false)}>
                Explore
              </NavLink>
            </li>
            <li>
              <NavLink to="/plan" className="nav-link" onClick={() => setMobileOpen(false)}>
                {t('nav.planTrip')}
              </NavLink>
            </li>
            {auth.userName && (
              <li>
                <NavLink to="/dashboard" className="nav-link" onClick={() => setMobileOpen(false)}>
                  {t('nav.myTrips')}
                </NavLink>
              </li>
            )}
            {isAdmin && (
              <li>
                <NavLink to="/admin" className="nav-link admin-nav-link" onClick={() => setMobileOpen(false)}>
                  <Shield size={15} aria-hidden="true" />
                  <span>Admin</span>
                </NavLink>
              </li>
            )}
          </ul>
        </nav>

        <div className="navbar-actions">
          <LanguageSelector />
          {auth.userName ? (
            <div className="navbar-user-group">
              <span className="navbar-greeting">{t('nav.hiUser', { name: auth.userName.split(' ')[0] })}</span>
              <button type="button" onClick={handleLogout} className="login-btn logout-btn">
                <span>{t('nav.logout')}</span>
              </button>
            </div>
          ) : (
            <Link to="/auth" className="login-btn" onClick={() => setMobileOpen(false)}>
              <User size={17} aria-hidden="true" />
              <span>{t('nav.signIn')}</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
