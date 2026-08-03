// Authentication screen — "Deccan Table" warm-editorial direction.
// Role is resolved server-side from the credentials, so there's no role picker.

import React, { useState } from 'react';
import { useDineSphere } from '../context/DineSphereContext';
import { Mail, Lock, User as UserIcon, Eye, EyeOff } from 'lucide-react';

// Custom brand mark — a compass rose set in a plate ring. Bespoke so the
// lockup doesn't lean on a stock icon. Inherits the accent via currentColor.
const DineMark: React.FC<{ size?: number }> = ({ size = 24 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true"
    style={{ color: 'var(--primary)', flexShrink: 0 }}>
    <circle cx="12" cy="12" r="10.4" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.1" />
    <circle cx="12" cy="12" r="7" stroke="currentColor" strokeOpacity="0.18" strokeWidth="1" />
    <path d="M12 3.6 L13.5 12 L12 20.4 L10.5 12 Z" fill="currentColor" />
    <path d="M3.6 12 L12 10.6 L20.4 12 L12 13.4 Z" fill="currentColor" fillOpacity="0.4" />
    <circle cx="12" cy="12" r="1.5" fill="currentColor" />
  </svg>
);

export const AuthScreen: React.FC = () => {
  const { login, register, authError, clearAuthError, loading, addToast } = useDineSphere();
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearAuthError();
    try {
      if (isRegisterMode) {
        await register(name, email, password);
      } else {
        await login(email, password);
      }
    } catch {
      // Surfaced via context `authError`
    }
  };

  const setMode = (register: boolean) => {
    if (register === isRegisterMode) return;
    setIsRegisterMode(register);
    setPassword('');
    clearAuthError();
  };

  const handleForgot = () => {
    addToast(
      'Password help',
      'Reset links aren’t enabled in this build yet — reach out to your DineSphere admin to get back in.',
      'info'
    );
  };

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <div className="auth-brandrow">
          <DineMark size={24} />
          Dine<span className="brand-accent">Sphere</span>
        </div>

        <div className="auth-tabs" role="tablist" aria-label="Sign in or create an account">
            <button
              type="button"
              role="tab"
              aria-selected={!isRegisterMode}
              className={`auth-tab ${!isRegisterMode ? 'active' : ''}`}
              onClick={() => setMode(false)}
            >
              Sign in
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isRegisterMode}
              className={`auth-tab ${isRegisterMode ? 'active' : ''}`}
              onClick={() => setMode(true)}
            >
              Create account
            </button>
          </div>

          <h2 className="auth-heading">
            {isRegisterMode ? 'Pull up a chair' : 'Good to see you again'}
          </h2>

          {authError && (
            <div
              role="alert"
              style={{
                background: 'var(--danger-soft)',
                border: '1px solid hsla(0, 74%, 60%, 0.3)',
                color: 'var(--danger)',
                padding: '11px 14px',
                borderRadius: 'var(--radius-sm)',
                fontSize: '13px',
                margin: '20px 0 0',
                lineHeight: 1.4,
              }}
            >
              {authError}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ marginTop: '4px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
            {isRegisterMode && (
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="auth-name">Full Name</label>
                <div style={{ position: 'relative' }}>
                  <UserIcon size={16} className="auth-field-icon" />
                  <input
                    id="auth-name"
                    type="text"
                    className="form-input"
                    style={{ width: '100%', paddingLeft: '42px' }}
                    placeholder="Your name"
                    required
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
              </div>
            )}

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="auth-email">Email</label>
              <div style={{ position: 'relative' }}>
                <Mail size={16} className="auth-field-icon" />
                <input
                  id="auth-email"
                  type="email"
                  className="form-input"
                  style={{ width: '100%', paddingLeft: '42px' }}
                  placeholder="you@example.com"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
                <label className="form-label" htmlFor="auth-password">Password</label>
                {!isRegisterMode && (
                  <button type="button" className="auth-link" onClick={handleForgot}>
                    Forgot password?
                  </button>
                )}
              </div>
              <div style={{ position: 'relative' }}>
                <Lock size={16} className="auth-field-icon" />
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  className="form-input"
                  style={{ width: '100%', paddingLeft: '42px', paddingRight: '44px' }}
                  placeholder={isRegisterMode ? 'At least 6 characters' : 'Your password'}
                  required
                  minLength={6}
                  autoComplete={isRegisterMode ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="auth-eye-btn"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn-primary"
              disabled={loading}
              style={{ width: '100%', marginTop: '8px', padding: '13px 22px' }}
            >
              {loading ? 'Please wait…' : isRegisterMode ? 'Create account' : 'Sign in'}
            </button>
          </form>

          {isRegisterMode ? (
            <>
              <div className="auth-divider" style={{ marginTop: '22px' }} />
              <p className="auth-foot">
                By creating an account you agree to our{' '}
                <span className="u">Terms</span> and <span className="u">Privacy Policy</span>.
              </p>
            </>
          ) : (
            <>
              <div className="auth-divider">Restaurant partners</div>
              <p className="auth-foot">
                Running a kitchen or riding for DineSphere? Sign in with the details from your{' '}
                <span className="u">onboarding email</span>.
              </p>
            </>
          )}
      </div>
    </div>
  );
};
