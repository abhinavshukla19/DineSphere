// Delivery Partner Module Component

import React, { useState, useMemo } from 'react';
import { useDineSphere } from '../context/DineSphereContext';

import { 
  Navigation, DollarSign, Award
} from 'lucide-react';
import { motion, AnimatePresence, type Variants } from 'framer-motion';

// Leaflet Imports
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05
    }
  }
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 15 },
  show: { 
    opacity: 1, 
    y: 0,
    transition: { type: "spring" as const, stiffness: 260, damping: 20 }
  }
};

const tabContentVariants: Variants = {
  initial: { opacity: 0, y: 15 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.25, ease: "easeOut" } },
  exit: { opacity: 0, y: -15, transition: { duration: 0.2, ease: "easeIn" } }
};

const customerIcon = L.divIcon({
  html: `<div style="background-color: #3b82f6; width: 14px; height: 14px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 8px rgba(59, 130, 246, 0.8);"></div>`,
  className: 'custom-leaflet-icon',
  iconSize: [14, 14],
  iconAnchor: [7, 7]
});

const restaurantIcon = L.divIcon({
  html: `<div style="background-color: #ef4444; width: 18px; height: 18px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 8px rgba(239, 68, 68, 0.8); display: flex; align-items: center; justify-content: center; font-size: 11px;">🍳</div>`,
  className: 'custom-leaflet-icon',
  iconSize: [18, 18],
  iconAnchor: [9, 9]
});

const courierIcon = L.divIcon({
  html: `<div style="background-color: #fab82e; width: 22px; height: 22px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 10px rgba(250, 184, 46, 0.9); display: flex; align-items: center; justify-content: center; font-size: 12px;">🚴</div>`,
  className: 'custom-leaflet-icon',
  iconSize: [22, 22],
  iconAnchor: [11, 11]
});

export const DeliveryModule: React.FC = () => {
  const {
    currentUser,
    orders,
    userLocation,
    acceptJob,
    progressDelivery
  } = useDineSphere();

  // Active subtab: 'jobs' | 'earnings'
  const [activeTab, setActiveTab] = useState<'jobs' | 'earnings'>('jobs');

  // Available jobs (Orders prepared by restaurant but not yet assigned to any courier)
  const availableJobs = useMemo(() => {
    return orders.filter((o) => o.status === 'Preparing' && !o.riderId);
  }, [orders]);

  // Current active job assigned to this courier
  const myActiveJob = useMemo(() => {
    return orders.find(
      (o) => o.riderId === currentUser?.id && o.status !== 'Delivered' && o.status !== 'Cancelled'
    );
  }, [orders, currentUser]);

  // Completed jobs by this courier
  const completedJobs = useMemo(() => {
    return orders.filter((o) => o.riderId === currentUser?.id && o.status === 'Delivered');
  }, [orders, currentUser]);



  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '20px' }}>
      
      {/* Subnavigation */}
      <div style={{ display: 'flex', gap: '12px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
        <button className={`dev-btn ${activeTab === 'jobs' ? 'active' : ''}`} onClick={() => setActiveTab('jobs')}>
          <Navigation size={16} /> Job Board ({availableJobs.length} Available)
        </button>
        <button className={`dev-btn ${activeTab === 'earnings' ? 'active' : ''}`} onClick={() => setActiveTab('earnings')}>
          <DollarSign size={16} /> Earnings & Wallet (₹{(currentUser?.earnings || 0).toFixed(2)})
        </button>
      </div>

      {/* TABS CONTAINER */}
      <AnimatePresence mode="wait">
        {/* JOBS TAB */}
        {activeTab === 'jobs' && (
          <motion.div
            key="jobs"
            variants={tabContentVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            style={{ display: 'grid', gridTemplateColumns: myActiveJob ? '1fr 480px' : '1fr', gap: '24px', alignItems: 'start' }}
          >
            
            {/* Available Jobs Board */}
            <div className="glass-card">
              <h3 style={{ margin: '0 0 20px', fontFamily: 'var(--font-heading)', fontSize: '20px' }}>
                {myActiveJob ? 'Available Job Orders' : 'Delivery Job Pool'}
              </h3>

              {myActiveJob && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ type: "spring" as const, stiffness: 200, damping: 20 }}
                  style={{
                    background: 'rgba(250, 184, 46,0.04)',
                    border: '1px solid var(--primary)',
                    padding: '16px',
                    borderRadius: '12px',
                    marginBottom: '24px'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <strong style={{ color: 'var(--primary)' }}>ACTIVE DELIVERY JOB ASSIGNED</strong>
                    <span style={{ fontSize: '12px', fontWeight: 600 }}>#{myActiveJob.id}</span>
                  </div>
                  <p style={{ fontSize: '13px', margin: '0 0 10px', color: 'var(--text-muted)' }}>
                    Pickup: <strong>{myActiveJob.restaurantName}</strong> | Drop: {myActiveJob.address}
                  </p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                    <span>Total Fee + Tip: <strong>₹{(myActiveJob.deliveryFee + myActiveJob.tip).toFixed(2)}</strong></span>
                    <span style={{ color: 'var(--primary)', fontWeight: 600 }}>Status: {myActiveJob.status}</span>
                  </div>
                </motion.div>
              )}

              <motion.div 
                variants={containerVariants}
                initial="hidden"
                animate="show"
                style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
              >
                {availableJobs.map((job) => (
                  <motion.div 
                    key={job.id} 
                    variants={itemVariants}
                    layout
                    whileHover={{ scale: 1.01 }}
                    style={{ 
                      border: '1px solid var(--border-color)', 
                      padding: '16px', 
                      borderRadius: '12px', 
                      background: 'rgba(255,255,255,0.01)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '12px'
                    }}
                  >
                    <div>
                      <strong style={{ fontSize: '15px' }}>Order #{job.id}</strong>
                      <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>
                        From: <strong>{job.restaurantName}</strong> <br />
                        To: {job.address}
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                      <div style={{ textAlign: 'right' }}>
                        <span style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'block' }}>Rider Pay</span>
                        <strong style={{ fontSize: '16px', color: '#10b981' }}>₹{(job.deliveryFee + job.tip).toFixed(2)}</strong>
                      </div>
                      
                      <motion.button 
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        className="btn-primary" 
                        style={{ padding: '8px 14px', fontSize: '12px' }}
                        disabled={!!myActiveJob}
                        onClick={() => acceptJob(job.id)}
                      >
                        Accept Delivery
                      </motion.button>
                    </div>
                  </motion.div>
                ))}

                {availableJobs.length === 0 && (
                  <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '32px' }}>
                    No food delivery requests are currently ready for pickup. <br />
                    <span style={{ fontSize: '12px' }}>Orders ready at restaurants will appear here.</span>
                  </div>
                )}
              </motion.div>
            </div>

            {/* Active Job Tracker / Navigation Map */}
            {myActiveJob && (
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="glass-card" 
                style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}
              >
                <h4 style={{ margin: 0, fontFamily: 'var(--font-heading)', fontSize: '18px' }}>Active Navigation</h4>
                
                <div style={{ background: 'var(--bg-input)', padding: '14px', borderRadius: '10px', fontSize: '13px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div>
                    <span style={{ color: 'var(--text-muted)', fontSize: '11px', display: 'block' }}>1. PICKUP SOURCE</span>
                    <strong>{myActiveJob.restaurantName}</strong>
                  </div>
                  <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '8px' }}>
                    <span style={{ color: 'var(--text-muted)', fontSize: '11px', display: 'block' }}>2. DELIVERY DESTINATION</span>
                    <strong>{myActiveJob.address}</strong>
                  </div>
                  <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '8px', display: 'flex', justifyContent: 'space-between' }}>
                    <span>Delivery Payout:</span>
                    <strong>₹{(myActiveJob.deliveryFee + myActiveJob.tip).toFixed(2)}</strong>
                  </div>
                </div>

                {/* Leaflet Navigation Map */}
                <div style={{ height: '240px', borderRadius: '12px', overflow: 'hidden' }}>
                  <MapContainer
                    center={[18.5679, 73.9143]}
                    zoom={14}
                    style={{ height: '100%', width: '100%' }}
                    scrollWheelZoom={false}
                  >
                    <TileLayer
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    />

                    {/* Customer Coordinate */}
                    <Marker position={[18.5679, 73.9143]} icon={customerIcon}>
                      <Popup>Customer: {myActiveJob.customerName}</Popup>
                    </Marker>

                    {/* Restaurant Coordinate */}
                    <Marker position={[18.5665, 73.9180]} icon={restaurantIcon}>
                      <Popup>{myActiveJob.restaurantName}</Popup>
                    </Marker>

                    {/* Rider Coordinate */}
                    <Marker position={[userLocation.lat, userLocation.lng]} icon={courierIcon}>
                      <Popup>Your Coordinates</Popup>
                    </Marker>
                  </MapContainer>
                </div>

                {/* Status Action Buttons */}
                {myActiveJob.status === 'Courier Assigned' && (
                  <motion.button 
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="btn-primary" 
                    style={{ width: '100%', justifyContent: 'center', background: '#f59e0b' }}
                    onClick={() => progressDelivery(myActiveJob.id, 'Picked Up')}
                  >
                    Confirm Pickup at Restaurant
                  </motion.button>
                )}

                {myActiveJob.status === 'Picked Up' && (
                  <motion.button 
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="btn-primary" 
                    style={{ width: '100%', justifyContent: 'center', background: '#10b981' }}
                    onClick={() => progressDelivery(myActiveJob.id, 'Delivered')}
                  >
                    Confirm Handover (Delivered)
                  </motion.button>
                )}
              </motion.div>
            )}

          </motion.div>
        )}

        {/* EARNINGS TAB */}
        {activeTab === 'earnings' && (
          <motion.div
            key="earnings"
            variants={tabContentVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px', alignItems: 'start' }}
          >
            
            {/* Earnings card */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: "spring" as const, stiffness: 200, damping: 20 }}
              className="glass-card" 
              style={{ display: 'flex', flexDirection: 'column', gap: '16px', alignItems: 'center', textAlign: 'center' }}
            >
              <Award size={48} color="#10b981" />
              <h3 style={{ margin: 0, fontFamily: 'var(--font-heading)', fontSize: '20px' }}>Courier Wallet</h3>
              <div>
                <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Accumulated Earnings</span>
                <div style={{ fontSize: '36px', fontWeight: 800, color: '#10b981', margin: '4px 0' }}>
                  ₹{(currentUser?.earnings || 0).toFixed(2)}
                </div>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Daily payouts are transferred directly to your banking institution</span>
              </div>
            </motion.div>

            {/* Job History */}
            <motion.div 
              variants={containerVariants}
              initial="hidden"
              animate="show"
              className="glass-card"
            >
              <h3 style={{ margin: '0 0 20px', fontFamily: 'var(--font-heading)', fontSize: '20px' }}>Completed Shipments</h3>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {completedJobs.map((t) => (
                  <motion.div 
                    key={t.id} 
                    variants={itemVariants}
                    layout
                    whileHover={{ scale: 1.01 }}
                    style={{ display: 'flex', justifyContent: 'space-between', border: '1px solid var(--border-color)', padding: '16px', borderRadius: '12px', background: 'rgba(255,255,255,0.01)', alignItems: 'center' }}
                  >
                    <div>
                      <h4 style={{ margin: '0 0 4px', fontSize: '15px' }}>Order #{t.id}</h4>
                      <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>From: {t.restaurantName} | Drop: {t.address}</span>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '14px', fontWeight: 600, color: '#10b981' }}>+₹{(t.deliveryFee + t.tip).toFixed(2)}</div>
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Fee: ₹{t.deliveryFee} + Tip: ₹{t.tip}</span>
                    </div>
                  </motion.div>
                ))}

                {completedJobs.length === 0 && (
                  <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '24px' }}>
                    No shipments completed during this session yet.
                  </div>
                )}
              </div>
            </motion.div>

          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};
