import React, { useState } from 'react';
import { Mail, Lock, User, ArrowRight, Shield, Eye, EyeOff } from 'lucide-react';
import { useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { authService } from '../services/api';
import './Auth.css';

const Auth = () => {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();

  const initialAdminMode = searchParams.get('mode') === 'admin';
  const [isLogin, setIsLogin] = useState(true);
  const [isAdmin, setIsAdmin] = useState(initialAdminMode);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    fullName: '',
    age: ''
  });
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleTabChange = (loginMode) => {
    setIsLogin(loginMode);
    setError('');
    if (!loginMode) {
      setIsAdmin(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      let response;
      if (isLogin) {
        if (isAdmin) {
          response = await authService.adminLogin({
            email: formData.email,
            password: formData.password
          });
        } else {
          response = await authService.login({
            email: formData.email,
            password: formData.password
          });
        }
      } else {
        response = await authService.register({
          email: formData.email,
          password: formData.password,
          fullName: formData.fullName,
          age: parseInt(formData.age, 10)
        });
      }

      const { token, role, fullName } = response;
      const userEmail = response.email || formData.email;

      const storage = rememberMe ? localStorage : sessionStorage;
      const nonStorage = rememberMe ? sessionStorage : localStorage;

      storage.setItem('token', token);
      storage.setItem('role', role);
      if (fullName) storage.setItem('fullName', fullName);
      if (userEmail) storage.setItem('userEmail', userEmail);

      nonStorage.removeItem('token');
      nonStorage.removeItem('role');
      nonStorage.removeItem('fullName');
      nonStorage.removeItem('userEmail');

      window.dispatchEvent(new Event('authChange'));

      const redirectTarget = searchParams.get('redirect') || location.state?.from?.pathname;
      if (role === 'ROLE_ADMIN' || role === 'ADMIN') {
        navigate('/admin');
      } else if (redirectTarget && redirectTarget.startsWith('/')) {
        navigate(redirectTarget);
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      const errMsg = err.response?.data?.message || err.response?.data?.error || 'Authentication failed. Please try again.';
      setError(errMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container animate-fade-in">
      <div className="auth-card">
        <div className="auth-header">
          <h1>{isLogin ? (isAdmin ? 'Admin Portal' : t('auth.welcomeBack')) : t('auth.createAccount')}</h1>
          <p>{isLogin ? (isAdmin ? 'Authorized administrators sign-in' : t('auth.signInSub')) : t('auth.registerSub')}</p>
        </div>

        <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
          <button
            type="button"
            role="tab"
            aria-selected={isLogin}
            className={`auth-tab ${isLogin ? 'active' : ''}`}
            onClick={() => handleTabChange(true)}
          >
            {t('auth.signInBtn')}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={!isLogin}
            className={`auth-tab ${!isLogin ? 'active' : ''}`}
            onClick={() => handleTabChange(false)}
          >
            {t('auth.registerBtn')}
          </button>
        </div>

        {isLogin && (
          <div className="role-toggle">
            <button
              className={`role-btn ${!isAdmin ? 'active' : ''}`}
              onClick={() => { setIsAdmin(false); setError(''); }}
              type="button"
            >
              <User size={14} aria-hidden="true" /> User Login
            </button>
            <button
              className={`role-btn ${isAdmin ? 'active' : ''}`}
              onClick={() => { setIsAdmin(true); setError(''); }}
              type="button"
            >
              <Shield size={14} aria-hidden="true" /> Admin Portal
            </button>
          </div>
        )}

        {isLogin && isAdmin && (
          <div className="admin-portal-banner">
            <Shield size={16} aria-hidden="true" />
            <span>Secure Administrator Authentication</span>
          </div>
        )}

        {error && <div className="error-message" role="alert">{error}</div>}

        <form className="auth-form" onSubmit={handleSubmit}>
          {!isLogin && (
            <>
              <div className="form-group">
                <label htmlFor="auth-fullname">{t('auth.fullNameLabel')}</label>
                <div className="input-wrapper">
                  <User size={18} className="input-icon" aria-hidden="true" />
                  <input
                    id="auth-fullname"
                    type="text"
                    name="fullName"
                    autoComplete="name"
                    placeholder={t('auth.fullNamePlaceholder')}
                    value={formData.fullName}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
              <div className="form-group">
                <label htmlFor="auth-age">{t('auth.ageLabel')}</label>
                <div className="input-wrapper">
                  <User size={18} className="input-icon" aria-hidden="true" />
                  <input
                    id="auth-age"
                    type="number"
                    name="age"
                    min="13"
                    max="120"
                    placeholder={t('auth.agePlaceholder')}
                    value={formData.age}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
            </>
          )}

          <div className="form-group">
            <label htmlFor="auth-email">{t('auth.emailLabel')}</label>
            <div className="input-wrapper">
              <Mail size={18} className="input-icon" aria-hidden="true" />
              <input
                id="auth-email"
                type="email"
                name="email"
                autoComplete="email"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                placeholder={t('auth.emailPlaceholder')}
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="auth-password">{t('auth.passwordLabel')}</label>
            <div className="input-wrapper">
              <Lock size={18} className="input-icon" aria-hidden="true" />
              <input
                id="auth-password"
                type={showPassword ? 'text' : 'password'}
                name="password"
                className="has-toggle"
                autoComplete={isLogin ? 'current-password' : 'new-password'}
                placeholder={t('auth.passwordPlaceholder')}
                value={formData.password}
                onChange={handleChange}
                required
              />
              <button
                type="button"
                className="password-toggle-btn"
                aria-pressed={showPassword}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((prev) => !prev)}
              >
                {showPassword ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
              </button>
            </div>
          </div>

          {isLogin && (
            <div className="form-options">
              <label className="remember-me">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                {t('auth.rememberMe')}
              </label>
            </div>
          )}

          <button type="submit" className="primary-btn submit-btn" disabled={loading}>
            {loading ? t('common.loading') : (isLogin ? (isAdmin ? 'Admin Sign In' : t('auth.signInBtn')) : t('auth.registerBtn'))}
            {!loading && <ArrowRight size={18} aria-hidden="true" />}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Auth;
