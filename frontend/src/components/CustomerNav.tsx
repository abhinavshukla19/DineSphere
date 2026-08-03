// Shared customer navigation: section tabs, delivery-zone picker, and the floating
// basket trigger. Rendered by every browsing surface (Discover, Orders) so the chrome
// stays identical as you move between routes. The focused Cart and Checkout flows
// deliberately omit it.

import React from 'react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ShoppingBag, Calendar, Sparkles, Award, MapPin } from 'lucide-react';
import { useDineSphere } from '../context/DineSphereContext';

/** Delivery zones the demo operates in. */
const ZONES = [
  { key: 'viman', label: '📍 Viman Nagar, Pune', name: 'Viman Nagar', lat: 18.5679, lng: 73.9143 },
  { key: 'kharadi', label: '📍 Kharadi, Pune', name: 'Kharadi', lat: 18.5510, lng: 73.9470 },
  { key: 'koregaon', label: '📍 Koregaon Park, Pune', name: 'Koregaon Park', lat: 18.5362, lng: 73.8940 },
  { key: 'kalyani', label: '📍 Kalyani Nagar, Pune', name: 'Kalyani Nagar', lat: 18.5480, lng: 73.9020 },
];

export const CustomerNav: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { currentUser, userLocation, setUserLocation, cartItems, addToast } = useDineSphere();

  // Which section is highlighted: /orders owns its own tab, everything else is a
  // ?tab= section of the Discover route.
  const activeKey = location.pathname.startsWith('/orders')
    ? 'orders'
    : searchParams.get('tab') || 'discover';

  const tabs = [
    { key: 'discover', label: 'Discover', icon: <Search size={16} />, to: '/' },
    { key: 'orders', label: 'Orders', icon: <ShoppingBag size={16} />, to: '/orders' },
    { key: 'reservations', label: 'Bookings', icon: <Calendar size={16} />, to: '/?tab=reservations' },
    { key: 'events', label: 'Food Events', icon: <Sparkles size={16} />, to: '/?tab=events' },
    {
      key: 'rewards',
      label: `Loyalty Rewards (${currentUser?.loyaltyPoints || 0} pts)`,
      icon: <Award size={16} />,
      to: '/?tab=rewards',
    },
  ];

  // Match the picker to wherever the map is currently centred.
  const activeZone =
    ZONES.find(
      (z) => Math.abs(userLocation.lat - z.lat) < 0.005 && Math.abs(userLocation.lng - z.lng) < 0.005
    ) || ZONES[0];

  const basketCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <>
      <div className="customer-nav">
        {tabs.map((tab) => (
          <motion.button
            key={tab.key}
            className={`dev-btn ${activeKey === tab.key ? 'active' : ''}`}
            onClick={() => navigate(tab.to)}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            {tab.icon} {tab.label}
          </motion.button>
        ))}

        <div className="customer-nav-zone">
          <div className="customer-nav-zone-label">
            <MapPin size={14} color="var(--primary)" />
            <span>Delivery Location:</span>
          </div>
          <select
            className="zone-select"
            value={activeZone.key}
            onChange={(e) => {
              const zone = ZONES.find((z) => z.key === e.target.value) || ZONES[0];
              setUserLocation({ lat: zone.lat, lng: zone.lng });
              addToast('Location Updated', `Set delivery zone to ${zone.name}, Pune.`, 'success');
            }}
          >
            {ZONES.map((zone) => (
              <option key={zone.key} value={zone.key} style={{ background: 'var(--surface-2)' }}>
                {zone.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Floating basket trigger — routes to the full cart page. */}
      <AnimatePresence>
        {basketCount > 0 && (
          <motion.button
            className="floating-cart-btn"
            onClick={() => navigate('/cart')}
            title="View your basket"
            aria-label={`View your basket, ${basketCount} items`}
            initial={{ scale: 0, y: 30 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0, y: 30 }}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 350, damping: 20 }}
          >
            <ShoppingBag size={24} />
            <span className="floating-cart-count">{basketCount}</span>
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
};
