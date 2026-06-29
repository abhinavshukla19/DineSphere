// Authentication Screen Component

import React, { useState } from 'react';
import { useDineSphere } from '../context/DineSphereContext';
import { LogIn, UserPlus, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { UserRole } from '../mock/demoData';

export const AuthScreen: React.FC = () => {
  const { login, register, error, clearError, loading } = useDineSphere();
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<UserRole>('customer');
  const [restaurantName, setRestaurantName] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    try {
      if (isRegisterMode) {
        await register(name, email, role, role === 'merchant' ? restaurantName : undefined);
      } else {
        await login(email, role);
      }
    } catch (err) {
      // Handled by context
    }
  };

  const fillDemoCredentials = (demoEmail: string, demoRole: UserRole) => {
    setEmail(demoEmail);
    setRole(demoRole);
    setIsRegisterMode(false);
    clearError();
  };

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: 'calc(100vh - 120px)',
      padding: '20px'
    }}>
      <motion.div
        className="glass-card"
        style={{ maxWidth: '480px', width: '100%' }}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 25 }}
      >
        <h2 style={{ fontFamily: 'var(--font-heading)', textAlign: 'center', fontSize: '28px', marginBottom: '8px' }}>
          Dine<span>Sphere</span>
        </h2>
        <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '14px', marginBottom: '24px' }}>
          Integrated Food Delivery & Hospitality Portal
        </p>

        <AnimatePresence>
          {error && (
            <motion.div
              style={{
                background: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid rgba(239, 68, 68, 0.2)',
                color: '#f87171',
                padding: '12px',
                borderRadius: '10px',
                fontSize: '13px',
                marginBottom: '20px',
                lineHeight: 1.4
              }}
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
            >
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <AnimatePresence mode="wait">
            <motion.div
              key={isRegisterMode ? 'register' : 'login'}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.18 }}
              style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}
            >
              {isRegisterMode && (
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Enter your name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
              )}

              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input
                  type="email"
                  className="form-input"
                  placeholder="e.g. alex@dinesphere.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Select Your Role</label>
                <select
                  className="form-select"
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserRole)}
                >
                  <option value="customer">Customer (Order & Reserve)</option>
                  <option value="merchant">Restaurant Partner (Manage Menu & Orders)</option>
                  <option value="delivery">Delivery Partner (Courier Service)</option>
                  <option value="admin">Platform Administrator (Verify & Audit)</option>
                </select>
              </div>

              {isRegisterMode && role === 'merchant' && (
                <div className="form-group">
                  <label className="form-label">Restaurant Name</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Name of your eatery"
                    required
                    value={restaurantName}
                    onChange={(e) => setRestaurantName(e.target.value)}
                  />
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          <motion.button
            type="submit"
            className="btn-primary"
            disabled={loading}
            style={{ width: '100%', justifyContent: 'center', marginTop: '8px' }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            {loading ? (
              <span>Processing...</span>
            ) : isRegisterMode ? (
              <>
                <UserPlus size={18} />
                <span>Create Account</span>
              </>
            ) : (
              <>
                <LogIn size={18} />
                <span>Log In</span>
              </>
            )}
          </motion.button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '20px' }}>
          <button
            onClick={() => {
              setIsRegisterMode(!isRegisterMode);
              clearError();
            }}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--primary)',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            {isRegisterMode ? 'Already have an account? Log In' : "Don't have an account? Sign Up"}
          </button>
        </div>

        {/* Demo Credentials Box */}
        <div style={{
          marginTop: '28px',
          borderTop: '1px solid var(--border-color)',
          paddingTop: '20px',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px', color: 'var(--text-muted)' }}>
            <Info size={16} />
            <span style={{ fontSize: '13px', fontWeight: 600 }}>Quick Demo Logins (Click to Autofill)</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {[
              { email: 'alex@dinesphere.com', role: 'customer', title: 'Customer' },
              { email: 'sushi_owner@dinesphere.com', role: 'merchant', title: 'Merchant (Sushi)' },
              { email: 'pizza_owner@dinesphere.com', role: 'merchant', title: 'Merchant (Pizza)' },
              { email: 'rider_sam@dinesphere.com', role: 'delivery', title: 'Delivery Courier' },
              { email: 'admin@dinesphere.com', role: 'admin', title: 'Administrator' }
            ].map((cred) => (
              <motion.div
                key={cred.email}
                onClick={() => fillDemoCredentials(cred.email, cred.role as UserRole)}
                style={{
                  background: 'rgba(255,255,255,0.03)',
                  padding: '10px',
                  borderRadius: '8px',
                  fontSize: '12px',
                  cursor: 'pointer',
                  display: 'flex',
                  justifyContent: 'space-between',
                  border: '1px solid var(--border-color)',
                }}
                whileHover={{ scale: 1.01, borderColor: 'var(--primary)', backgroundColor: 'rgba(255,255,255,0.05)' }}
                whileTap={{ scale: 0.99 }}
              >
                <div>
                  <strong>{cred.title}:</strong> {cred.email}
                </div>
                <span style={{ color: 'var(--primary)', fontWeight: 600 }}>Select</span>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
};
