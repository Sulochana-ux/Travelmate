import React from 'react';
import { Link } from 'react-router-dom';
import { getStoredToken } from '../../services/api';

const Footer = () => {
  const isLoggedIn = Boolean(getStoredToken());
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div className="footer-brand">
          <strong>TravelMate AI</strong>
          <span>Route-optimized, weather-aware India travel planning</span>
        </div>
        <nav className="footer-links" aria-label="Footer">
          <Link to="/">Home</Link>
          <Link to="/explore">Explore India</Link>
          <Link to="/plan">Plan a Trip</Link>
          {isLoggedIn ? (
            <Link to="/dashboard">My Trips</Link>
          ) : (
            <Link to="/auth">Sign In</Link>
          )}
        </nav>
      </div>
    </footer>
  );
};

export default Footer;
