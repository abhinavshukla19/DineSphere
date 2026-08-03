// Main App Shell Component

import React from 'react';
import { Routes, Route, Navigate, Link } from 'react-router-dom';
import { DineSphereProvider, useDineSphere } from './context/DineSphereContext';
import { AuthScreen } from './components/AuthScreen';
import { CustomerModule } from './components/CustomerModule';
import { MerchantModule } from './components/MerchantModule';
import { DeliveryModule } from './components/DeliveryModule';
import { AdminModule } from './components/AdminModule';
import { ErrorBoundary } from './components/ErrorBoundary';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrdersPage } from './pages/OrdersPage';
import { ProfilePage } from './pages/ProfilePage';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Compass, User, LogOut, Sun, Moon, Bell,
  ShieldCheck
} from 'lucide-react';
import './App.css';

const MainAppContent: React.FC = () => {
  const {
    currentUser,
    currentRole,
    theme,
    toggleTheme,
    logout,
    toasts,
    notifications,
    markNotificationsRead
  } = useDineSphere();

  const unreadNotifications = notifications.filter(n => !n.read).length;
  const [showNotifications, setShowNotifications] = React.useState(false);

  const toggleNotifications = () => {
    setShowNotifications((prev) => {
      const next = !prev;
      // Opening the panel marks everything read.
      if (next && unreadNotifications > 0) markNotificationsRead();
      return next;
    });
  };

  // Close the panel when navigating away / logging out.
  React.useEffect(() => {
    if (!currentUser) setShowNotifications(false);
  }, [currentUser]);

  return (
    <div className={`app-container${!currentUser ? ' auth-mode' : ''}`}>
      {/* Main Navbar */}
      <header className="navbar">
        <Link to="/" className="brand">
          <Compass size={26} color="var(--primary)" />
          Dine<span>Sphere</span>
        </Link>

        <div className="navbar-right">
          {currentUser && (
            <>
              {/* Theme toggle — the login screen stays dark by design */}
              <button
                onClick={toggleTheme}
                className="icon-btn"
                title="Toggle color theme"
                aria-label="Toggle color theme"
              >
                {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
              </button>

              {/* Notification Bell */}
              <div style={{ position: 'relative' }}>
                <button
                  className="icon-btn"
                  title="Notifications"
                  aria-label="Notifications"
                  aria-expanded={showNotifications}
                  onClick={toggleNotifications}
                  style={{ position: 'relative' }}
                >
                  <Bell size={18} />
                  {unreadNotifications > 0 && (
                    <span style={{
                      position: 'absolute',
                      top: '-2px',
                      right: '-2px',
                      background: 'var(--gradient-gold)',
                      color: 'var(--text-inverse)',
                      fontSize: '10px',
                      fontWeight: 800,
                      borderRadius: 'var(--radius-pill)',
                      minWidth: '18px',
                      height: '18px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: '0 4px',
                      border: '2px solid var(--bg-app)',
                    }}>
                      {unreadNotifications}
                    </span>
                  )}
                </button>

                <AnimatePresence>
                  {showNotifications && (
                    <>
                      {/* Click-away backdrop */}
                      <div
                        onClick={() => setShowNotifications(false)}
                        style={{ position: 'fixed', inset: 0, zIndex: 90 }}
                      />
                      <motion.div
                        initial={{ opacity: 0, y: -8, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -8, scale: 0.98 }}
                        transition={{ duration: 0.16 }}
                        role="menu"
                        style={{
                          position: 'absolute',
                          top: 'calc(100% + 10px)',
                          right: 0,
                          width: '320px',
                          maxHeight: '420px',
                          overflowY: 'auto',
                          background: 'var(--bg-card, var(--bg-input))',
                          border: '1px solid var(--border-color)',
                          borderRadius: 'var(--radius-lg, 14px)',
                          boxShadow: '0 12px 32px rgba(0,0,0,0.28)',
                          zIndex: 100,
                        }}
                      >
                        <div style={{
                          padding: '12px 16px',
                          borderBottom: '1px solid var(--border-color)',
                          fontWeight: 700,
                          fontSize: '14px',
                        }}>
                          Notifications
                        </div>

                        {notifications.length === 0 ? (
                          <div style={{ padding: '28px 16px', textAlign: 'center', color: 'var(--text-muted, #888)', fontSize: '13px' }}>
                            You're all caught up — no notifications yet.
                          </div>
                        ) : (
                          notifications.map((n) => (
                            <div key={n.id} style={{
                              padding: '12px 16px',
                              borderBottom: '1px solid var(--border-color)',
                              display: 'flex',
                              gap: '10px',
                              alignItems: 'flex-start',
                            }}>
                              <span style={{
                                marginTop: '5px',
                                width: '8px',
                                height: '8px',
                                borderRadius: '50%',
                                flexShrink: 0,
                                background: n.read ? 'var(--border-color)' : 'var(--primary)',
                              }} />
                              <div style={{ minWidth: 0 }}>
                                <div style={{ fontSize: '13px', fontWeight: 600 }}>{n.title}</div>
                                <div style={{ fontSize: '12px', color: 'var(--text-muted, #999)', marginTop: '2px' }}>{n.message}</div>
                                <div style={{ fontSize: '11px', color: 'var(--text-muted, #aaa)', marginTop: '4px' }}>
                                  {new Date(n.date).toLocaleString()}
                                </div>
                              </div>
                            </div>
                          ))
                        )}
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>

              {/* Profile Badge — links to the account page for customers, who are the
                  only role with a routed /profile surface. */}
              {(() => {
                const badgeStyle: React.CSSProperties = {
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  background: 'var(--bg-input)',
                  padding: '5px 14px 5px 6px',
                  borderRadius: 'var(--radius-pill)',
                  border: '1px solid var(--border-color)',
                };
                const badgeInner = (
                  <>
                    {currentUser.avatar ? (
                      <img src={currentUser.avatar} alt={currentUser.name} style={{ width: '28px', height: '28px', borderRadius: '50%', objectFit: 'cover' }} />
                    ) : (
                      <span style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'var(--surface-2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <User size={15} />
                      </span>
                    )}
                    <span style={{ fontSize: '13px', fontWeight: 600 }}>{currentUser.name}</span>
                    {currentUser.role === 'admin' && <ShieldCheck size={14} color="var(--primary)" />}
                  </>
                );
                return currentRole === 'customer' ? (
                  <Link to="/profile" title="View your profile" style={{ ...badgeStyle, textDecoration: 'none', color: 'inherit' }}>
                    {badgeInner}
                  </Link>
                ) : (
                  <div style={badgeStyle}>{badgeInner}</div>
                );
              })()}

              {/* Logout Button */}
              <button
                onClick={logout}
                className="btn-ghost"
                style={{ fontSize: '13px' }}
                title="Log Out"
              >
                <LogOut size={15} /> Log Out
              </button>
            </>
          )}
        </div>
      </header>

      {/* Main Feature Layout Switcher */}
      <main className="main-content">
        <AnimatePresence mode="wait">
          {!currentUser ? (
            <motion.div
              key="auth"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.22 }}
            >
              <AuthScreen />
            </motion.div>
          ) : (
            <motion.div
              key={currentRole}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.22 }}
            >
              {/* Only the customer journey is routed — /cart, /checkout and /orders are
                  real URLs, so they survive a refresh and the browser's back button
                  walks the flow. Every other role has a single surface, and any stray
                  customer URL bounces back to it. */}
              {currentRole === 'customer' && (
                <Routes>
                  <Route path="/cart" element={<CartPage />} />
                  <Route path="/checkout" element={<CheckoutPage />} />
                  <Route path="/orders" element={<OrdersPage />} />
                  <Route path="/profile" element={<ProfilePage />} />
                  <Route path="*" element={<CustomerModule />} />
                </Routes>
              )}
              {currentRole === 'merchant' && (
                <Routes>
                  <Route path="/" element={<MerchantModule />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              )}
              {currentRole === 'delivery' && (
                <Routes>
                  <Route path="/" element={<DeliveryModule />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              )}
              {currentRole === 'admin' && (
                <Routes>
                  <Route path="/" element={<AdminModule />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Toast Overlay Notifications */}
      <div className="toast-container">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.type}`}>
            <div className="toast-title">{t.title}</div>
            <div className="toast-message">{t.message}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

function App() {
  return (
    <ErrorBoundary>
      <DineSphereProvider>
        <MainAppContent />
      </DineSphereProvider>
    </ErrorBoundary>
  );
}

export default App;
