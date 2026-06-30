// Merchant Module Component

import React, { useState, useMemo } from 'react';
import { useDineSphere } from '../context/DineSphereContext';
import type { MenuItem } from '../mock/demoData';
import { 
  TrendingUp, ShoppingBag, Calendar, Plus, Edit2, Check, CheckSquare, 
  DollarSign, Package, UserCheck, AlertCircle, Star
} from 'lucide-react';
import { motion, AnimatePresence, type Variants } from 'framer-motion';

// Recharts Imports
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, BarChart, Bar, Legend 
} from 'recharts';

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

export const MerchantModule: React.FC = () => {
  const {
    currentUser,
    restaurants,
    reviews,
    menuItems,
    orders,
    reservations,
    updateMenu,
    toggleAvailability,
    acceptOrder,
    updateOrderProgress,
    respondReservation
  } = useDineSphere();

  // Find Merchant's Restaurant ID
  const restId = currentUser?.restaurantId || 'rest_1';

  // Sub tabs: 'analytics' | 'orders' | 'reservations' | 'menu'
  const [activeTab, setActiveTab] = useState<'analytics' | 'orders' | 'reservations' | 'menu'>('analytics');
  
  // Menu form states
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  
  const [menuName, setMenuName] = useState('');
  const [menuPrice, setMenuPrice] = useState('');
  const [menuDesc, setMenuDesc] = useState('');
  const [menuCategory, setMenuCategory] = useState('Appetizers');
  const [menuImage, setMenuImage] = useState('https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=300');

  // Filter orders and reservations for this restaurant
  const merchantOrders = useMemo(() => orders.filter((o) => o.restaurantId === restId), [orders, restId]);
  const merchantReservations = useMemo(() => reservations.filter((r) => r.restaurantId === restId), [reservations, restId]);
  const merchantMenuItems = useMemo(() => menuItems.filter((i) => i.restaurantId === restId), [menuItems, restId]);

  // Analytics Metrics calculations
  const totalRevenue = useMemo(() => {
    return merchantOrders
      .filter((o) => o.status === 'Delivered')
      .reduce((sum, o) => sum + (o.total - o.deliveryFee - o.tip), 0);
  }, [merchantOrders]);

  const activeOrdersCount = useMemo(() => {
    return merchantOrders.filter((o) => o.status !== 'Delivered' && o.status !== 'Cancelled').length;
  }, [merchantOrders]);

  const reservationsCount = useMemo(() => {
    return merchantReservations.filter((r) => r.status === 'Pending').length;
  }, [merchantReservations]);

  const averageRating = useMemo(() => {
    const restReviews = reviews.filter((r) => r.restaurantId === restId);
    if (restReviews.length === 0) {
      return restaurants.find((r) => r.id === restId)?.rating || 4.5;
    }
    const sum = restReviews.reduce((acc, r) => acc + r.rating, 0);
    return Number((sum / restReviews.length).toFixed(1));
  }, [reviews, restaurants, restId]);

  const todayRevenue = useMemo(() => {
    const todayDelivered = merchantOrders.filter((o) => o.status === 'Delivered');
    const liveRev = todayDelivered.reduce((sum, o) => sum + (o.total - o.deliveryFee - o.tip), 0);
    return 240 + liveRev;
  }, [merchantOrders]);

  // Recharts Chart Data Prep
  // Mock sales data blended with live delivered orders to look full and realistic
  const chartData = useMemo(() => {
    const baseDays = [
      { name: 'Mon', sales: 240, orders: 12 },
      { name: 'Tue', sales: 300, orders: 15 },
      { name: 'Wed', sales: 210, orders: 11 },
      { name: 'Thu', sales: 420, orders: 20 },
      { name: 'Fri', sales: 580, orders: 28 },
      { name: 'Sat', sales: 640, orders: 32 },
      { name: 'Sun', sales: 480, orders: 22 },
    ];
    
    // Add live orders to today (Sun in demo context)
    const liveDeliveredTotal = merchantOrders
      .filter((o) => o.status === 'Delivered')
      .reduce((sum, o) => sum + (o.total - o.deliveryFee - o.tip), 0);
    
    const liveCount = merchantOrders.filter((o) => o.status === 'Delivered').length;

    baseDays[6].sales += Number(liveDeliveredTotal.toFixed(0));
    baseDays[6].orders += liveCount;

    return baseDays;
  }, [merchantOrders]);

  const handleSaveMenuItem = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateMenu({
        id: editingItem?.id,
        restaurantId: restId,
        name: menuName,
        price: parseFloat(menuPrice),
        description: menuDesc,
        category: menuCategory,
        image: menuImage,
        available: editingItem ? editingItem.available : true
      });

      // Reset
      setShowAddForm(false);
      setEditingItem(null);
      setMenuName('');
      setMenuPrice('');
      setMenuDesc('');
    } catch (e) {
      console.error(e);
    }
  };

  const handleEditClick = (item: MenuItem) => {
    setEditingItem(item);
    setMenuName(item.name);
    setMenuPrice(item.price.toString());
    setMenuDesc(item.description);
    setMenuCategory(item.category);
    setMenuImage(item.image);
    setShowAddForm(true);
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '20px' }}>
      
      {/* Navigation tabs */}
      <div style={{ display: 'flex', gap: '12px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
        <button className={`dev-btn ${activeTab === 'analytics' ? 'active' : ''}`} onClick={() => setActiveTab('analytics')}>
          <TrendingUp size={16} /> Analytics
        </button>
        <button className={`dev-btn ${activeTab === 'orders' ? 'active' : ''}`} onClick={() => setActiveTab('orders')}>
          <ShoppingBag size={16} /> Orders ({activeOrdersCount} Active)
        </button>
        <button className={`dev-btn ${activeTab === 'reservations' ? 'active' : ''}`} onClick={() => setActiveTab('reservations')}>
          <Calendar size={16} /> Reservations ({reservationsCount} Pending)
        </button>
        <button className={`dev-btn ${activeTab === 'menu' ? 'active' : ''}`} onClick={() => setActiveTab('menu')}>
          <Package size={16} /> Menu Manager
        </button>
      </div>

      {/* STATS OVERVIEW CARDS */}
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="show"
        style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px' }}
      >
        <motion.div variants={itemVariants} whileHover={{ y: -4 }} className="glass-card" style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
          <div style={{ background: 'rgba(16,185,129,0.1)', color: '#10b981', padding: '12px', borderRadius: '12px' }}>
            <DollarSign size={24} />
          </div>
          <div>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Net Earnings</span>
            <div style={{ fontSize: '20px', fontWeight: 700 }}>₹{(1640 + totalRevenue).toFixed(2)}</div>
          </div>
        </motion.div>

        <motion.div variants={itemVariants} whileHover={{ y: -4 }} className="glass-card" style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
          <div style={{ background: 'rgba(245,158,11,0.1)', color: '#f59e0b', padding: '12px', borderRadius: '12px' }}>
            <TrendingUp size={24} />
          </div>
          <div>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Today's Sales</span>
            <div style={{ fontSize: '20px', fontWeight: 700 }}>₹{todayRevenue.toFixed(2)}</div>
          </div>
        </motion.div>

        <motion.div variants={itemVariants} whileHover={{ y: -4 }} className="glass-card" style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
          <div style={{ background: 'rgba(251,191,36,0.1)', color: '#fbbf24', padding: '12px', borderRadius: '12px' }}>
            <Star size={24} fill="#fbbf24" stroke="#fbbf24" />
          </div>
          <div>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Average Rating</span>
            <div style={{ fontSize: '20px', fontWeight: 700 }}>{averageRating} ★</div>
          </div>
        </motion.div>

        <motion.div variants={itemVariants} whileHover={{ y: -4 }} className="glass-card" style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
          <div style={{ background: 'rgba(250, 184, 46,0.1)', color: 'var(--primary)', padding: '12px', borderRadius: '12px' }}>
            <ShoppingBag size={24} />
          </div>
          <div>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Active Orders</span>
            <div style={{ fontSize: '20px', fontWeight: 700 }}>{activeOrdersCount}</div>
          </div>
        </motion.div>

        <motion.div variants={itemVariants} whileHover={{ y: -4 }} className="glass-card" style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
          <div style={{ background: 'rgba(59,130,246,0.1)', color: '#3b82f6', padding: '12px', borderRadius: '12px' }}>
            <Calendar size={24} />
          </div>
          <div>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Table Bookings</span>
            <div style={{ fontSize: '20px', fontWeight: 700 }}>{merchantReservations.length}</div>
          </div>
        </motion.div>

        <motion.div variants={itemVariants} whileHover={{ y: -4 }} className="glass-card" style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
          <div style={{ background: 'rgba(168,85,247,0.1)', color: '#a855f7', padding: '12px', borderRadius: '12px' }}>
            <Package size={24} />
          </div>
          <div>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Menu Dishes</span>
            <div style={{ fontSize: '20px', fontWeight: 700 }}>{merchantMenuItems.length}</div>
          </div>
        </motion.div>
      </motion.div>

      {/* TABS CONTAINER */}
      <AnimatePresence mode="wait">
        {/* ANALYTICS VIEW */}
        {activeTab === 'analytics' && (
          <motion.div
            key="analytics"
            variants={tabContentVariants}
            initial="initial"
            animate="animate"
            exit="exit"
          >
            <motion.div 
              variants={containerVariants}
              initial="hidden"
              animate="show"
              style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px', minHeight: '360px' }}
            >
              {/* Revenue Area Chart */}
              <motion.div variants={itemVariants} className="glass-card">
                <h3 style={{ margin: '0 0 16px', fontFamily: 'var(--font-heading)', fontSize: '18px' }}>Weekly Sales Performance</h3>
                <div style={{ width: '100%', height: '280px' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.4}/>
                          <stop offset="95%" stopColor="var(--primary)" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                      <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={12} />
                      <YAxis stroke="var(--text-muted)" fontSize={12} />
                      <Tooltip contentStyle={{ background: 'var(--surface-2)', border: '1px solid var(--border-color)', borderRadius: '8px' }} />
                      <Area type="monotone" dataKey="sales" name="Revenue ($)" stroke="var(--primary)" fillOpacity={1} fill="url(#colorSales)" strokeWidth={2} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </motion.div>

              {/* Order Count Bar Chart */}
              <motion.div variants={itemVariants} className="glass-card">
                <h3 style={{ margin: '0 0 16px', fontFamily: 'var(--font-heading)', fontSize: '18px' }}>Order Volume Trends</h3>
                <div style={{ width: '100%', height: '280px' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                      <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={12} />
                      <YAxis stroke="var(--text-muted)" fontSize={12} />
                      <Tooltip contentStyle={{ background: 'var(--surface-2)', border: '1px solid var(--border-color)', borderRadius: '8px' }} />
                      <Legend verticalAlign="top" height={36} />
                      <Bar dataKey="orders" name="Order Deliveries" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </motion.div>
            </motion.div>
          </motion.div>
        )}

        {/* ORDERS MANAGEMENT VIEW */}
        {activeTab === 'orders' && (
          <motion.div
            key="orders"
            variants={tabContentVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="glass-card"
          >
            <h3 style={{ margin: '0 0 20px', fontFamily: 'var(--font-heading)', fontSize: '20px' }}>Real-time Operations</h3>
            
            <motion.div 
              variants={containerVariants}
              initial="hidden"
              animate="show"
              style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}
            >
              {merchantOrders.map((o) => (
                <motion.div 
                  key={o.id} 
                  variants={itemVariants}
                  layout
                  style={{ 
                    border: '1px solid var(--border-color)', 
                    padding: '18px', 
                    borderRadius: '12px',
                    background: 'rgba(255,255,255,0.01)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '16px'
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '6px' }}>
                      <strong style={{ fontSize: '16px' }}>Order #{o.id}</strong>
                      <span style={{ 
                        fontSize: '10px', 
                        background: 'rgba(255,255,255,0.06)', 
                        padding: '2px 8px', 
                        borderRadius: '50px',
                        color: 'var(--text-muted)'
                      }}>
                        {o.createdAt ? new Date(o.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : 'Just now'}
                      </span>
                      <span style={{ 
                        fontSize: '11px', 
                        color: o.status === 'Delivered' ? '#34d399' : 'var(--primary)',
                        fontWeight: 600
                      }}>
                        [{o.status}]
                      </span>
                    </div>

                    <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '8px' }}>
                      Customer: <strong>{o.customerName}</strong> | Address: {o.address}
                    </div>
                    
                    <div style={{ fontSize: '13px', color: 'var(--text-main)' }}>
                      Items: {o.items.map(i => `${i.quantity}x ${i.name}`).join(', ')}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <div style={{ marginRight: '16px', textAlign: 'right' }}>
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'block' }}>Net Payout</span>
                      <strong style={{ fontSize: '16px' }}>₹{(o.total - o.deliveryFee - o.tip).toFixed(2)}</strong>
                    </div>

                    {/* Actions Step Machine */}
                    {o.status === 'Pending' && (
                      <motion.button 
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        className="btn-primary" 
                        style={{ padding: '8px 16px', fontSize: '13px' }} 
                        onClick={() => acceptOrder(o.id)}
                      >
                        <Check size={16} /> Accept Order
                      </motion.button>
                    )}

                    {o.status === 'Accepted' && (
                      <motion.button 
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        className="btn-primary" 
                        style={{ padding: '8px 16px', fontSize: '13px', background: '#3b82f6', color: 'white' }} 
                        onClick={() => updateOrderProgress(o.id, 'Preparing')}
                      >
                        <CheckSquare size={16} /> Start Preparing
                      </motion.button>
                    )}

                    {o.status === 'Preparing' && (
                      <motion.button 
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        className="btn-primary" 
                        style={{ padding: '8px 16px', fontSize: '13px', background: '#a855f7', color: 'white' }} 
                        onClick={() => updateOrderProgress(o.id, 'Courier Assigned')}
                      >
                        <UserCheck size={16} /> Dispatch Order
                      </motion.button>
                    )}

                    {o.status === 'Courier Assigned' && (
                      <span style={{ fontSize: '12px', color: 'var(--primary)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <AlertCircle size={16} /> Courier on way to pickup
                      </span>
                    )}

                    {o.status === 'Picked Up' && (
                      <span style={{ fontSize: '12px', color: '#3b82f6', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <AlertCircle size={16} /> En route to customer
                      </span>
                    )}

                    {o.status === 'Delivered' && (
                      <span style={{ fontSize: '12px', color: '#10b981', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Check size={14} /> Completed
                      </span>
                    )}
                  </div>
                </motion.div>
              ))}

              {merchantOrders.length === 0 && (
                <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '24px' }}>
                  No orders received yet. Launch Customer mode in another tab and order dishes.
                </div>
              )}
            </motion.div>
          </motion.div>
        )}

        {/* RESERVATIONS TABLE VIEW */}
        {activeTab === 'reservations' && (
          <motion.div
            key="reservations"
            variants={tabContentVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="glass-card"
          >
            <h3 style={{ margin: '0 0 20px', fontFamily: 'var(--font-heading)', fontSize: '20px' }}>Table Bookings</h3>
            
            <motion.div 
              variants={containerVariants}
              initial="hidden"
              animate="show"
              style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
            >
              {merchantReservations.map((r) => (
                <motion.div 
                  key={r.id} 
                  variants={itemVariants}
                  layout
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
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '6px' }}>
                      <strong style={{ fontSize: '15px' }}>{r.customerName}</strong>
                      <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Date: {r.date} at {r.timeSlot}</span>
                      <span style={{ fontSize: '11px', color: r.status === 'Accepted' ? '#34d399' : r.status === 'Declined' ? '#f87171' : 'var(--primary)', fontWeight: 600 }}>
                        [{r.status}]
                      </span>
                    </div>
                    <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                      Guests: <strong>{r.guestCount}</strong> {r.specialRequest && `| Notes: "${r.specialRequest}"`}
                    </div>
                  </div>

                  {r.status === 'Pending' && (
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <motion.button 
                        whileHover={{ scale: 1.04 }}
                        whileTap={{ scale: 0.96 }}
                        className="btn-primary" 
                        style={{ padding: '6px 12px', fontSize: '12px', background: '#10b981' }} 
                        onClick={() => respondReservation(r.id, true)}
                      >
                        Accept
                      </motion.button>
                      <motion.button 
                        whileHover={{ scale: 1.04 }}
                        whileTap={{ scale: 0.96 }}
                        className="btn-secondary" 
                        style={{ padding: '6px 12px', fontSize: '12px' }} 
                        onClick={() => respondReservation(r.id, false)}
                      >
                        Decline
                      </motion.button>
                    </div>
                  )}
                </motion.div>
              ))}

              {merchantReservations.length === 0 && (
                <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '24px' }}>
                  No table bookings requested yet.
                </div>
              )}
            </motion.div>
          </motion.div>
        )}

        {/* MENU MANAGER VIEW */}
        {activeTab === 'menu' && (
          <motion.div
            key="menu"
            variants={tabContentVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}
          >
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontFamily: 'var(--font-heading)', fontSize: '20px' }}>Dish Inventory</h3>
              <motion.button 
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="btn-primary" 
                onClick={() => { setShowAddForm(!showAddForm); setEditingItem(null); }}
              >
                <Plus size={16} /> Add Menu Item
              </motion.button>
            </div>

            {/* Add / Edit Form */}
            <AnimatePresence>
              {showAddForm && (
                <motion.div 
                  className="glass-card" 
                  style={{ border: '1px solid var(--border-glow)', overflow: 'hidden' }}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <h4 style={{ margin: '0 0 16px', fontFamily: 'var(--font-heading)' }}>{editingItem ? 'Edit Dish' : 'Add New Dish'}</h4>
                  <form onSubmit={handleSaveMenuItem} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    
                    <div className="form-group">
                      <label className="form-label">Dish Name</label>
                      <input type="text" className="form-input" required value={menuName} onChange={(e) => setMenuName(e.target.value)} placeholder="e.g. Avocado Salmon Toast" />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Price ($)</label>
                      <input type="number" className="form-input" step="0.01" required value={menuPrice} onChange={(e) => setMenuPrice(e.target.value)} placeholder="e.g. 12.99" />
                    </div>

                    <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                      <label className="form-label">Description</label>
                      <textarea className="form-textarea" required value={menuDesc} onChange={(e) => setMenuDesc(e.target.value)} placeholder="Ingredients, preparation notes, flavor profiles..." style={{ minHeight: '60px' }} />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Category</label>
                      <select className="form-select" value={menuCategory} onChange={(e) => setMenuCategory(e.target.value)}>
                        <option value="Appetizers">Appetizers</option>
                        <option value="Sushi Rolls">Sushi Rolls</option>
                        <option value="Ramen">Ramen</option>
                        <option value="Woodfired Pizza">Woodfired Pizza</option>
                        <option value="Pasta & Entrees">Pasta & Entrees</option>
                        <option value="Curries">Curries</option>
                        <option value="Breads">Breads</option>
                        <option value="Tacos">Tacos</option>
                        <option value="Desserts">Desserts</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Image URL</label>
                      <input type="text" className="form-input" value={menuImage} onChange={(e) => setMenuImage(e.target.value)} required />
                    </div>

                    <div style={{ gridColumn: '1 / -1', display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '10px' }}>
                      <button type="button" className="btn-secondary" onClick={() => setShowAddForm(false)}>Cancel</button>
                      <button type="submit" className="btn-primary">Save Dish</button>
                    </div>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Menu Items List */}
            <motion.div 
              variants={containerVariants}
              initial="hidden"
              animate="show"
              style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}
            >
              {merchantMenuItems.map((item) => (
                <motion.div 
                  key={item.id} 
                  variants={itemVariants}
                  layout
                  whileHover={{ y: -4 }}
                  className="glass-card" 
                  style={{ padding: '16px', display: 'flex', gap: '16px' }}
                >
                  <img src={item.image} alt={item.name} style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '8px' }} />
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyItems: 'space-between' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '4px' }}>
                      <strong style={{ fontSize: '15px' }}>{item.name}</strong>
                      <button style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '2px' }} onClick={() => handleEditClick(item)}>
                        <Edit2 size={14} />
                      </button>
                    </div>
                    <span style={{ fontSize: '13px', color: 'var(--primary)', fontWeight: 600, marginBottom: '6px' }}>₹{item.price.toFixed(2)}</span>
                    
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: 'auto' }}>
                      <input 
                        type="checkbox" 
                        id={`avail-${item.id}`}
                        checked={item.available}
                        onChange={() => toggleAvailability(item.id)}
                        style={{ cursor: 'pointer', width: '16px', height: '16px', accentColor: 'var(--primary)' }}
                      />
                      <label htmlFor={`avail-${item.id}`} style={{ fontSize: '12px', color: 'var(--text-muted)', cursor: 'pointer' }}>
                        {item.available ? 'In Stock (Available)' : 'Out of Stock (Hidden)'}
                      </label>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>

          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};
