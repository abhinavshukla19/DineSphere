// Profile page (/profile) — the signed-in customer's account: an editable details form
// on the left, a live identity + stats rail on the right. Edits go through the shared
// updateProfile() action, which persists to the API and refreshes the session user.

import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft, User as UserIcon, Mail, Phone, Image as ImageIcon,
  ShieldCheck, Award, ShoppingBag, Wallet, Save, RotateCcw, Lock, KeyRound,
} from 'lucide-react';
import { useDineSphere } from '../context/DineSphereContext';
import { formatINR } from '../utils/currency';

/** Human label for each account type. */
const ROLE_LABEL: Record<string, string> = {
  customer: 'Customer',
  merchant: 'Restaurant Partner',
  delivery: 'Delivery Partner',
  admin: 'Administrator',
};

export const ProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser, orders, loading, updateProfile } = useDineSphere();

  // Editable fields, seeded from the current account.
  const [name, setName] = useState(currentUser?.name ?? '');
  const [phone, setPhone] = useState(currentUser?.phone ?? '');
  const [avatar, setAvatar] = useState(currentUser?.avatar ?? '');

  // Password change is its own isolated form — never pre-filled, always cleared on success.
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Lifetime stats, mirrored from the Orders history view.
  const myOrders = useMemo(
    () => orders.filter((o) => o.customerId === currentUser?.id),
    [orders, currentUser?.id]
  );
  const delivered = myOrders.filter((o) => o.status === 'Delivered');
  const lifetimeSpend = delivered.reduce((sum, o) => sum + o.total, 0);

  if (!currentUser) return null;

  // Trim once so trailing spaces don't register as a real change or get saved.
  const trimmed = { name: name.trim(), phone: phone.trim(), avatar: avatar.trim() };
  const dirty =
    trimmed.name !== (currentUser.name ?? '') ||
    trimmed.phone !== (currentUser.phone ?? '') ||
    trimmed.avatar !== (currentUser.avatar ?? '');
  const canSave = dirty && trimmed.name.length >= 2 && !loading;

  const reset = () => {
    setName(currentUser.name ?? '');
    setPhone(currentUser.phone ?? '');
    setAvatar(currentUser.avatar ?? '');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSave) return;
    try {
      await updateProfile({
        name: trimmed.name,
        phone: trimmed.phone || undefined,
        avatar: trimmed.avatar || undefined,
      });
    } catch {
      // updateProfile already surfaces the failure as a toast.
    }
  };

  // Password change: both fields required, min 6 chars (matches the API rule), and must agree.
  const pwLongEnough = newPassword.length >= 6;
  const pwMatches = newPassword === confirmPassword;
  const canChangePassword = pwLongEnough && pwMatches && confirmPassword.length > 0 && !loading;

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canChangePassword) return;
    try {
      await updateProfile({ password: newPassword });
      setNewPassword('');
      setConfirmPassword('');
    } catch {
      // updateProfile already surfaces the failure as a toast.
    }
  };

  const initials = (trimmed.name || currentUser.name || '?')
    .split(' ')
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.24 }}>
      <button className="btn-ghost page-back" onClick={() => navigate('/')}>
        <ArrowLeft size={16} /> Back to browsing
      </button>

      <header className="page-head">
        <div>
          <span className="eyebrow">Your Account</span>
          <h1 className="page-title">Profile</h1>
          <p className="page-sub">Manage how your name, contact and picture appear across DineSphere.</p>
        </div>
      </header>

      <div className="cart-layout">
        <div className="profile-forms">
        {/* ---- Editable details ---- */}
        <form className="glass-card profile-panel" onSubmit={handleSave}>
          <div className="profile-avatar-row">
            {trimmed.avatar ? (
              // Fall back to initials if the URL is broken, so a bad link never shows a broken image.
              <img
                src={trimmed.avatar}
                alt={trimmed.name}
                className="profile-avatar-lg"
                onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
              />
            ) : (
              <span className="profile-avatar-lg profile-avatar-fallback">{initials}</span>
            )}
            <div className="profile-avatar-copy">
              <h3 className="profile-panel-title">Account details</h3>
              <p className="profile-panel-sub">Changes are saved to your account and used the next time you sign in.</p>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="pf-name"><UserIcon size={13} /> Full name</label>
            <input
              id="pf-name"
              type="text"
              className="form-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              maxLength={60}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="pf-email"><Mail size={13} /> Email</label>
            <input
              id="pf-email"
              type="email"
              className="form-input"
              value={currentUser.email}
              disabled
              title="Email is tied to your login and can't be changed here."
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="pf-phone"><Phone size={13} /> Phone (optional)</label>
            <input
              id="pf-phone"
              type="tel"
              className="form-input"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g. +91 98765 43210"
              maxLength={20}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="pf-avatar"><ImageIcon size={13} /> Avatar image URL (optional)</label>
            <input
              id="pf-avatar"
              type="url"
              className="form-input"
              value={avatar}
              onChange={(e) => setAvatar(e.target.value)}
              placeholder="https://…"
            />
          </div>

          <div className="profile-actions">
            <button type="submit" className="btn-primary" disabled={!canSave}>
              <Save size={16} /> {loading ? 'Saving…' : 'Save changes'}
            </button>
            <button type="button" className="btn-ghost" onClick={reset} disabled={!dirty || loading}>
              <RotateCcw size={15} /> Reset
            </button>
          </div>
        </form>

        {/* ---- Change password ---- */}
        <form className="glass-card profile-panel" onSubmit={handlePasswordChange}>
          <div className="profile-avatar-row">
            <span className="profile-avatar-lg profile-avatar-fallback"><Lock size={22} /></span>
            <div className="profile-avatar-copy">
              <h3 className="profile-panel-title">Change password</h3>
              <p className="profile-panel-sub">Use at least 6 characters. You'll stay signed in on this device.</p>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="pf-new-pw"><KeyRound size={13} /> New password</label>
            <input
              id="pf-new-pw"
              type="password"
              className="form-input"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="New password"
              autoComplete="new-password"
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="pf-confirm-pw"><KeyRound size={13} /> Confirm new password</label>
            <input
              id="pf-confirm-pw"
              type="password"
              className="form-input"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter new password"
              autoComplete="new-password"
            />
            {/* Inline hints only surface once the user has started typing, so the form doesn't nag on load. */}
            {newPassword.length > 0 && !pwLongEnough && (
              <span className="form-hint form-hint-warn">Password must be at least 6 characters.</span>
            )}
            {confirmPassword.length > 0 && !pwMatches && (
              <span className="form-hint form-hint-warn">Passwords don't match.</span>
            )}
          </div>

          <div className="profile-actions">
            <button type="submit" className="btn-primary" disabled={!canChangePassword}>
              <Lock size={16} /> {loading ? 'Saving…' : 'Update password'}
            </button>
          </div>
        </form>
        </div>

        {/* ---- Identity + stats rail ---- */}
        <aside className="summary-rail glass-card">
          <div className="profile-identity">
            {currentUser.avatar ? (
              <img src={currentUser.avatar} alt={currentUser.name} className="profile-avatar-md" />
            ) : (
              <span className="profile-avatar-md profile-avatar-fallback">{initials}</span>
            )}
            <h3 className="profile-identity-name">{currentUser.name}</h3>
            <span className="badge badge-gold profile-role">
              {currentUser.role === 'admin' && <ShieldCheck size={12} />}
              {ROLE_LABEL[currentUser.role] ?? currentUser.role}
            </span>
            <span className="profile-identity-email">{currentUser.email}</span>
          </div>

          <div className="history-stats profile-stats">
            <div className="history-stat">
              <span className="history-stat-label"><Award size={13} /> Loyalty points</span>
              <strong className="history-stat-value">{currentUser.loyaltyPoints ?? 0}</strong>
            </div>
            <div className="history-stat">
              <span className="history-stat-label"><ShoppingBag size={13} /> Orders delivered</span>
              <strong className="history-stat-value">{delivered.length}</strong>
            </div>
            <div className="history-stat">
              <span className="history-stat-label"><Wallet size={13} /> Lifetime spend</span>
              <strong className="history-stat-value">{formatINR(lifetimeSpend)}</strong>
            </div>
          </div>

          <button className="btn-secondary profile-orders-link" onClick={() => navigate('/orders')}>
            <ShoppingBag size={15} /> View order history
          </button>
        </aside>
      </div>
    </motion.div>
  );
};
