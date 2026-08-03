// Orders page (/orders) — splits the old single list into two jobs that were fighting
// each other: tracking what's on its way right now, and browsing what you've already
// eaten. Live tracking is the default; history is searchable and re-orderable.
// A specific order can be deep-linked for tracking via /orders?track=<id>.

import React, { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence, type Variants } from 'framer-motion';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import {
  ShoppingBag, X, Check, ChevronRight, Search, RotateCcw,
  Clock, Receipt, Utensils, MapPin,
} from 'lucide-react';
import { useDineSphere } from '../context/DineSphereContext';
import { CustomerNav } from '../components/CustomerNav';
import { customerIcon, restaurantIcon, courierIcon } from '../components/mapIcons';
import { formatINR } from '../utils/currency';
import type { Order, OrderStatus } from '../types';

/** The delivery lifecycle, in order. Drives the tracker stepper. */
const JOURNEY: { name: OrderStatus; desc: string }[] = [
  { name: 'Pending', desc: 'Awaiting store confirmation' },
  { name: 'Accepted', desc: 'Order confirmed by kitchen' },
  { name: 'Preparing', desc: 'Chefs are cooking food' },
  { name: 'Courier Assigned', desc: 'Courier dispatched to kitchen' },
  { name: 'Picked Up', desc: 'Courier en route to your place' },
  { name: 'Delivered', desc: 'Delivered at your doorstep' },
];

const STATUS_SEQUENCE = JOURNEY.map((s) => s.name);

/** An order is "live" until it reaches a terminal state. */
const isLive = (order: Order) => order.status !== 'Delivered' && order.status !== 'Cancelled';

const listVariants: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.04 } },
};

const rowVariants: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { type: 'spring' as const, stiffness: 260, damping: 22 } },
};

function formatOrderDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

/** Status pill colouring — shared by both tabs. */
const statusTone = (status: OrderStatus): string =>
  status === 'Delivered' ? 'badge-success' : status === 'Cancelled' ? 'badge-danger' : 'badge-gold';

export const OrdersPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { currentUser, orders, restaurants, userLocation, reorder } = useDineSphere();

  const [tab, setTab] = useState<'active' | 'history'>('active');
  const [query, setQuery] = useState('');

  const myOrders = useMemo(
    () => orders.filter((o) => o.customerId === currentUser?.id),
    [orders, currentUser?.id]
  );

  const activeOrders = useMemo(() => myOrders.filter(isLive), [myOrders]);
  const pastOrders = useMemo(() => myOrders.filter((o) => !isLive(o)), [myOrders]);

  const trackId = searchParams.get('track');
  // Read the tracked order straight from the live list so socket updates flow through.
  // The tracker is driven purely by the URL, independent of the Live/History tab, so an
  // order that gets delivered while you watch it stays on screen instead of vanishing.
  const trackingOrder = trackId ? myOrders.find((o) => o.id === trackId) ?? null : null;

  const setTrackId = (id: string | null) => {
    const next = new URLSearchParams(searchParams);
    if (id) next.set('track', id);
    else next.delete('track');
    setSearchParams(next, { replace: true });
  };

  const filteredHistory = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return pastOrders;
    return pastOrders.filter(
      (o) =>
        o.restaurantName.toLowerCase().includes(q) ||
        o.id.toLowerCase().includes(q) ||
        o.items.some((i) => i.name.toLowerCase().includes(q))
    );
  }, [pastOrders, query]);

  const handleReorder = (order: Order) => {
    if (reorder(order)) navigate('/cart');
  };

  const totalSpent = pastOrders
    .filter((o) => o.status === 'Delivered')
    .reduce((sum, o) => sum + o.total, 0);

  return (
    <div>
      <CustomerNav />

      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.24 }}>
        <header className="page-head">
          <div>
            <span className="eyebrow">Your Kitchen Log</span>
            <h1 className="page-title">Orders</h1>
            <p className="page-sub">
              {activeOrders.length > 0
                ? `${activeOrders.length} order${activeOrders.length === 1 ? '' : 's'} on the way right now`
                : 'Nothing in transit — every order has landed.'}
            </p>
          </div>

          {/* Active / History segmented control */}
          <div className="seg-tabs" role="tablist">
            <button
              role="tab"
              aria-selected={tab === 'active'}
              className={`seg-tab ${tab === 'active' ? 'is-active' : ''}`}
              onClick={() => setTab('active')}
            >
              <Clock size={14} /> Live
              {activeOrders.length > 0 && <span className="seg-count">{activeOrders.length}</span>}
            </button>
            <button
              role="tab"
              aria-selected={tab === 'history'}
              className={`seg-tab ${tab === 'history' ? 'is-active' : ''}`}
              onClick={() => setTab('history')}
            >
              <Receipt size={14} /> History
              {pastOrders.length > 0 && <span className="seg-count">{pastOrders.length}</span>}
            </button>
          </div>
        </header>

        <div className={`orders-layout ${trackingOrder ? 'has-tracker' : ''}`}>
          <div>
            <AnimatePresence mode="wait">
              {/* ================= LIVE ================= */}
              {tab === 'active' && (
                <motion.div
                  key="active"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.18 }}
                >
                  {activeOrders.length === 0 ? (
                    <div className="glass-card empty-state">
                      <span className="empty-state-icon">
                        <Utensils size={30} />
                      </span>
                      <h2 className="empty-state-title">No orders in flight</h2>
                      <p className="empty-state-body">
                        When you place an order it'll appear here with live courier tracking, step by step.
                      </p>
                      <button className="btn-primary" onClick={() => navigate('/')}>
                        <Utensils size={16} /> Order something
                      </button>
                    </div>
                  ) : (
                    <motion.div className="orders-list" variants={listVariants} initial="hidden" animate="show">
                      {activeOrders.map((order) => {
                        const progress = STATUS_SEQUENCE.indexOf(order.status);
                        const pct = progress < 0 ? 0 : ((progress + 1) / STATUS_SEQUENCE.length) * 100;
                        const selected = trackingOrder?.id === order.id;

                        return (
                          <motion.button
                            key={order.id}
                            variants={rowVariants}
                            className={`order-card ${selected ? 'is-selected' : ''}`}
                            onClick={() => setTrackId(order.id)}
                          >
                            <div className="order-card-head">
                              <div>
                                <strong className="order-card-id">Order #{order.id}</strong>
                                <span className="order-card-vendor">{order.restaurantName}</span>
                              </div>
                              <span className={`badge ${statusTone(order.status)}`}>{order.status}</span>
                            </div>

                            <p className="order-card-items">
                              {order.items.map((i) => `${i.quantity}× ${i.name}`).join(', ')}
                            </p>

                            {/* Journey progress */}
                            <div className="order-progress">
                              <span className="order-progress-fill" style={{ width: `${pct}%` }} />
                            </div>

                            <div className="order-card-foot">
                              <span className="order-card-total">{formatINR(order.total)}</span>
                              <span className="order-card-track">
                                {selected ? 'Tracking' : 'Track live'} <ChevronRight size={14} />
                              </span>
                            </div>
                          </motion.button>
                        );
                      })}
                    </motion.div>
                  )}
                </motion.div>
              )}

              {/* ================= HISTORY ================= */}
              {tab === 'history' && (
                <motion.div
                  key="history"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.18 }}
                >
                  {pastOrders.length === 0 ? (
                    <div className="glass-card empty-state">
                      <span className="empty-state-icon">
                        <Receipt size={30} />
                      </span>
                      <h2 className="empty-state-title">No order history yet</h2>
                      <p className="empty-state-body">
                        Once an order is delivered it moves here, so you can look up a receipt or reorder a favourite in one tap.
                      </p>
                      <button className="btn-primary" onClick={() => navigate('/')}>
                        <Utensils size={16} /> Explore restaurants
                      </button>
                    </div>
                  ) : (
                    <>
                      {/* Lifetime stats */}
                      <div className="history-stats">
                        <div className="history-stat">
                          <span className="history-stat-label">Orders delivered</span>
                          <strong className="history-stat-value">
                            {pastOrders.filter((o) => o.status === 'Delivered').length}
                          </strong>
                        </div>
                        <div className="history-stat">
                          <span className="history-stat-label">Lifetime spend</span>
                          <strong className="history-stat-value">{formatINR(totalSpent)}</strong>
                        </div>
                        <div className="history-stat">
                          <span className="history-stat-label">Kitchens tried</span>
                          <strong className="history-stat-value">
                            {new Set(pastOrders.map((o) => o.restaurantId)).size}
                          </strong>
                        </div>
                      </div>

                      <div className="history-search">
                        <Search size={16} className="history-search-icon" />
                        <input
                          type="text"
                          className="form-input"
                          placeholder="Search past orders by restaurant, dish or order ID…"
                          value={query}
                          onChange={(e) => setQuery(e.target.value)}
                        />
                      </div>

                      {filteredHistory.length === 0 ? (
                        <div className="glass-card history-noresult">
                          No past orders match “{query}”.
                        </div>
                      ) : (
                        <motion.div className="history-list" variants={listVariants} initial="hidden" animate="show">
                          {filteredHistory.map((order) => {
                            const vendor = restaurants.find((r) => r.id === order.restaurantId);
                            return (
                              <motion.article key={order.id} variants={rowVariants} className="history-row">
                                {vendor?.image ? (
                                  <img src={vendor.image} alt={order.restaurantName} className="history-thumb" />
                                ) : (
                                  <span className="history-thumb history-thumb-fallback">
                                    <Utensils size={18} />
                                  </span>
                                )}

                                <div className="history-body">
                                  <div className="history-body-head">
                                    <h4 className="history-vendor">{order.restaurantName}</h4>
                                    <span className={`badge ${statusTone(order.status)}`}>{order.status}</span>
                                  </div>
                                  <p className="history-items">
                                    {order.items.map((i) => `${i.quantity}× ${i.name}`).join(', ')}
                                  </p>
                                  <span className="history-meta">
                                    {formatOrderDate(order.createdAt)} · #{order.id}
                                  </span>
                                </div>

                                <div className="history-actions">
                                  <span className="history-total">{formatINR(order.total)}</span>
                                  <button className="btn-secondary history-reorder" onClick={() => handleReorder(order)}>
                                    <RotateCcw size={14} /> Reorder
                                  </button>
                                </div>
                              </motion.article>
                            );
                          })}
                        </motion.div>
                      )}
                    </>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* ================= LIVE TRACKER ================= */}
          <AnimatePresence>
            {trackingOrder && (
              <motion.aside
                className="glass-card tracker"
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 16 }}
                transition={{ type: 'spring', stiffness: 300, damping: 28 }}
              >
                <div className="tracker-head">
                  <div>
                    <span className="eyebrow">Live tracking</span>
                    <h4 className="tracker-title">Order #{trackingOrder.id}</h4>
                  </div>
                  <button className="tracker-close" onClick={() => setTrackId(null)} aria-label="Close tracker">
                    <X size={18} />
                  </button>
                </div>

                {/* Milestone stepper */}
                <div className="tracker-steps">
                  {JOURNEY.map((step, idx) => {
                    const curIdx = STATUS_SEQUENCE.indexOf(trackingOrder.status);
                    const stepIdx = STATUS_SEQUENCE.indexOf(step.name);
                    const isDone = stepIdx <= curIdx;
                    const isActive = stepIdx === curIdx;

                    return (
                      <div key={step.name} className={`tracker-step ${isDone ? 'is-done' : ''}`}>
                        <div className="tracker-step-rail">
                          <span className={`tracker-node ${isDone ? 'is-done' : ''} ${isActive ? 'pulsing-node' : ''}`}>
                            {isDone ? <Check size={12} strokeWidth={3} /> : idx + 1}
                          </span>
                          {idx < JOURNEY.length - 1 && (
                            <span className={`tracker-bar ${stepIdx < curIdx ? 'is-done' : ''}`} />
                          )}
                        </div>
                        <div className="tracker-step-body">
                          <span className={`tracker-step-name ${isActive ? 'is-active' : ''}`}>{step.name}</span>
                          <span className="tracker-step-desc">{step.desc}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Courier map */}
                <div className="tracker-map">
                  {isLive(trackingOrder) ? (
                    <MapContainer
                      center={[userLocation.lat, userLocation.lng]}
                      zoom={14}
                      style={{ height: '100%', width: '100%' }}
                      scrollWheelZoom={false}
                    >
                      <TileLayer
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                      />

                      <Marker position={[userLocation.lat, userLocation.lng]} icon={customerIcon}>
                        <Popup>Your Delivery Address</Popup>
                      </Marker>

                      {(() => {
                        const vendor = restaurants.find((r) => r.id === trackingOrder.restaurantId);
                        return vendor ? (
                          <Marker position={[vendor.lat, vendor.lng]} icon={restaurantIcon}>
                            <Popup>{trackingOrder.restaurantName}</Popup>
                          </Marker>
                        ) : null;
                      })()}

                      {trackingOrder.riderLat && trackingOrder.riderLng && (
                        <Marker position={[trackingOrder.riderLat, trackingOrder.riderLng]} icon={courierIcon}>
                          <Popup>{trackingOrder.riderName} is here</Popup>
                        </Marker>
                      )}
                    </MapContainer>
                  ) : (
                    <div className="map-placeholder">
                      <Check size={36} color="var(--success)" style={{ marginBottom: '8px' }} />
                      <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--success)' }}>
                        Delivered Successfully
                      </span>
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Map tracking ended.</span>
                    </div>
                  )}
                </div>

                {/* Receipt recap */}
                <div className="tracker-receipt">
                  <div className="tracker-receipt-head">
                    <ShoppingBag size={14} color="var(--primary)" />
                    <span>{trackingOrder.restaurantName}</span>
                  </div>
                  {trackingOrder.items.map((item) => (
                    <div key={item.menuItemId} className="tracker-receipt-row">
                      <span>{item.quantity}× {item.name}</span>
                      <span>{formatINR(item.price * item.quantity)}</span>
                    </div>
                  ))}
                  <div className="tracker-receipt-row tracker-receipt-total">
                    <span>Total paid</span>
                    <span>{formatINR(trackingOrder.total)}</span>
                  </div>
                  <p className="tracker-address">
                    <MapPin size={12} /> {trackingOrder.address}
                  </p>
                </div>
              </motion.aside>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
};
