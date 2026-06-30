// Customer Module Component

import React, { useState, useEffect } from 'react';
import { useDineSphere } from '../context/DineSphereContext';
import { calculateDistance } from '../services/geolocation';
import { ApiService } from '../services/api';
import { formatINR } from '../utils/currency';
import { 
  Search, MapPin, Star, ShoppingBag, Calendar, Award, 
  Sparkles, X, CreditCard, ChevronRight, Check,
  Trash2, Map, Grid, Plus, Minus
} from 'lucide-react';
import { motion, AnimatePresence, type Variants } from 'framer-motion';

// Leaflet Imports
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import type { Restaurant, Order } from '../mock/demoData';

// Custom Leaflet Icons to bypass bundler path issues
const customerIcon = L.divIcon({
  html: `<div style="background-color: #3b82f6; width: 14px; height: 14px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 8px rgba(59, 130, 246, 0.8);"></div>`,
  className: 'custom-leaflet-icon',
  iconSize: [14, 14],
  iconAnchor: [7, 7]
});

const restaurantIcon = L.divIcon({
  html: `<div style="background-color: #ef4444; width: 20px; height: 20px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 8px rgba(239, 68, 68, 0.8); display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: bold; color: white;">R</div>`,
  className: 'custom-leaflet-icon',
  iconSize: [20, 20],
  iconAnchor: [10, 10]
});

const courierIcon = L.divIcon({
  html: `<div style="background-color: #fab82e; width: 22px; height: 22px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 10px rgba(250, 184, 46, 0.9); display: flex; align-items: center; justify-content: center; font-size: 12px;">🚴</div>`,
  className: 'custom-leaflet-icon',
  iconSize: [22, 22],
  iconAnchor: [11, 11]
});

// UI UX details: delivery metrics and promos mapping
const RESTAURANT_EXTRA_DETAILS: Record<string, { deliveryTime: string; deliveryFee: string; discount: string }> = {
  rest_1: { deliveryTime: '25-30 min', deliveryFee: '₹29 Delivery', discount: '50% Off (Tonkotsu)' },
  rest_2: { deliveryTime: '20-30 min', deliveryFee: 'Free Delivery', discount: 'Buy 1 Get 1 Pizza' },
  rest_3: { deliveryTime: '35-45 min', deliveryFee: '₹19 Delivery', discount: '20% Off orders > ₹300' },
  rest_4: { deliveryTime: '15-25 min', deliveryFee: '₹49 Delivery', discount: '10% Off first order' },
};

// Mock promotions for the hero carousel
const PROMO_OFFERS = [
  { id: 'off_1', title: 'Sakura Feast', desc: '50% Off Tonkotsu Ramen bowl specials!', badge: 'Hot Deal', restId: 'rest_1' },
  { id: 'off_2', title: 'Luigi’s Tuesday', desc: 'Free Delivery & Buy 1 Get 1 Woodfired Margeritas!', badge: 'Free Delivery', restId: 'rest_2' },
  { id: 'off_3', title: 'Curry Craze', desc: 'Earn 2x Loyalty Points on all curries and flatbreads tonight!', badge: '2x Points', restId: 'rest_3' },
];

// Framer motion variants for stagger listing loads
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

export const CustomerModule: React.FC = () => {
  const {
    currentUser,
    userLocation,
    setUserLocation,
    restaurants,
    menuItems,
    reviews,
    events,
    orders,
    reservations,
    cartItems,
    cartRestaurantId,
    cartRestaurantName,
    bookedTickets,
    addToCart,
    removeFromCart,
    updateCartQuantity,
    clearCart,
    checkout,
    bookTable,
    submitReview,
    buyTickets,
    addToast
  } = useDineSphere();

  // Active Tab: 'discover' | 'orders' | 'reservations' | 'events' | 'rewards'
  const [activeTab, setActiveTab] = useState<'discover' | 'orders' | 'reservations' | 'events' | 'rewards'>('discover');
  
  // View mode for geospatial restaurant discovery: 'grid' | 'map'
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid');
  
  // Floating Cart Drawer state
  const [isCartOpen, setIsCartOpen] = useState(false);
  
  // Search & Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCuisine, setSelectedCuisine] = useState<string | null>(null);
  const [minRating, setMinRating] = useState<number>(0);
  const [maxDistance, setMaxDistance] = useState<number>(10);
  
  // Selection States
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [checkoutMode, setCheckoutMode] = useState(false);
  const [trackingOrder, setTrackingOrder] = useState<Order | null>(null);
  
  // Form states
  const [address, setAddress] = useState('A-704, Nyati Elysia, Viman Nagar, Pune 411014');
  const [driverTip, setDriverTip] = useState(20);
  const [cardNumber, setCardNumber] = useState('4111 2222 3333 4444');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvv, setCardCvv] = useState('123');
  const [isPaying, setIsPaying] = useState(false);
  
  // Table Booking states
  const [guestCount, setGuestCount] = useState(2);
  const [bookingDate, setBookingDate] = useState('2026-06-25');
  const [bookingTime, setBookingTime] = useState('19:30');
  const [bookingRequest, setBookingRequest] = useState('');
  
  // Review submission states
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [aiGenerating, setAiGenerating] = useState(false);
  
  // Event booking state
  const [eventTicketQty, setEventTicketQty] = useState<Record<string, number>>({});

  // Sync selected order tracking
  useEffect(() => {
    if (trackingOrder) {
      const match = orders.find((o) => o.id === trackingOrder.id);
      if (match) setTrackingOrder(match);
    }
  }, [orders, trackingOrder]);

  const allCuisines = Array.from(
    new Set(restaurants.reduce((acc, r) => [...acc, ...r.cuisines], [] as string[]))
  );

  // Filter restaurants
  const filteredRestaurants = restaurants.filter((r) => {
    const distance = calculateDistance(userLocation.lat, userLocation.lng, r.lat, r.lng);
    const matchesSearch = r.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          r.cuisines.some((c) => c.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCuisine = !selectedCuisine || r.cuisines.includes(selectedCuisine);
    const matchesRating = r.rating >= minRating;
    const matchesDistance = distance <= maxDistance;
    return matchesSearch && matchesCuisine && matchesRating && matchesDistance && r.verified;
  });

  const handleAIReviewSuggest = async () => {
    if (!selectedRestaurant) return;
    setAiGenerating(true);
    try {
      const userOrdersFromRest = orders.filter(
        (o) => o.restaurantId === selectedRestaurant.id && o.customerId === currentUser?.id
      );
      const orderedItems = Array.from(
        new Set(userOrdersFromRest.flatMap((o) => o.items.map((i) => i.name)))
      );
      
      const suggestion = await ApiService.getAIReviewSuggestion(
        selectedRestaurant.name,
        orderedItems.slice(0, 2),
        reviewRating
      );
      setReviewText(suggestion);
      addToast('AI Review Suggested!', 'Generated a review template for you.', 'success');
    } catch (e) {
      console.error(e);
    } finally {
      setAiGenerating(false);
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsPaying(true);
    try {
      await new Promise((r) => setTimeout(r, 1800));
      const placed = await checkout(address, driverTip);
      setCheckoutMode(false);
      setTrackingOrder(placed);
      setActiveTab('orders');
    } catch (err) {
      console.error(err);
    } finally {
      setIsPaying(false);
    }
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '20px' }}>
      
      {/* Sub Tabs Bar */}
      <div style={{ display: 'flex', gap: '12px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px', overflowX: 'auto' }}>
        {['discover', 'orders', 'reservations', 'events', 'rewards'].map((tab) => {
          const isActive = activeTab === tab;
          const iconsMap: Record<string, any> = {
            discover: <Search size={16} />,
            orders: <ShoppingBag size={16} />,
            reservations: <Calendar size={16} />,
            events: <Sparkles size={16} />,
            rewards: <Award size={16} />
          };
          const labelMap: Record<string, string> = {
            discover: 'Discover',
            orders: 'Live Orders',
            reservations: 'Bookings',
            events: 'Food Events',
            rewards: `Loyalty Rewards (${currentUser?.loyaltyPoints || 0} pts)`
          };

          return (
            <motion.button 
              key={tab}
              className={`dev-btn ${isActive ? 'active' : ''}`} 
              onClick={() => { 
                setActiveTab(tab as any); 
                if (tab === 'discover') setSelectedRestaurant(null); 
              }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              {iconsMap[tab]} {labelMap[tab]}
            </motion.button>
          );
        })}
        
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <div style={{ fontSize: '13px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <MapPin size={14} color="var(--primary)" />
            <span>Delivery Location:</span>
          </div>
          <select
            value={
              Math.abs(userLocation.lat - 18.5510) < 0.005 && Math.abs(userLocation.lng - 73.9470) < 0.005 ? 'kharadi' :
              Math.abs(userLocation.lat - 18.5362) < 0.005 && Math.abs(userLocation.lng - 73.8940) < 0.005 ? 'koregaon' :
              Math.abs(userLocation.lat - 18.5480) < 0.005 && Math.abs(userLocation.lng - 73.9020) < 0.005 ? 'kalyani' : 'viman'
            }
            onChange={(e) => {
              const val = e.target.value;
              if (val === 'kharadi') {
                setUserLocation({ lat: 18.5510, lng: 73.9470 });
                addToast('Location Updated', 'Set delivery zone to Kharadi, Pune.', 'success');
              } else if (val === 'koregaon') {
                setUserLocation({ lat: 18.5362, lng: 73.8940 });
                addToast('Location Updated', 'Set delivery zone to Koregaon Park, Pune.', 'success');
              } else if (val === 'kalyani') {
                setUserLocation({ lat: 18.5480, lng: 73.9020 });
                addToast('Location Updated', 'Set delivery zone to Kalyani Nagar, Pune.', 'success');
              } else {
                setUserLocation({ lat: 18.5679, lng: 73.9143 });
                addToast('Location Updated', 'Set delivery zone to Viman Nagar, Pune.', 'success');
              }
            }}
            style={{
              background: 'var(--bg-input)',
              color: 'var(--text-main)',
              border: '1px solid var(--border-color)',
              borderRadius: '50px',
              padding: '6px 14px',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
              outline: 'none'
            }}
          >
            <option value="viman" style={{ background: 'var(--surface-2)' }}>📍 Viman Nagar, Pune</option>
            <option value="kharadi" style={{ background: 'var(--surface-2)' }}>📍 Kharadi, Pune</option>
            <option value="koregaon" style={{ background: 'var(--surface-2)' }}>📍 Koregaon Park, Pune</option>
            <option value="kalyani" style={{ background: 'var(--surface-2)' }}>📍 Kalyani Nagar, Pune</option>
          </select>
        </div>
      </div>

      {/* DISCOVER TAB */}
      {activeTab === 'discover' && !selectedRestaurant && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Slim search bar */}
          <div style={{ position: 'relative' }}>
            <Search size={18} style={{ position: 'absolute', left: '18px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
            <input
              type="text"
              className="form-input"
              placeholder="Search dishes, cuisines or kitchens…"
              style={{ width: '100%', padding: '13px 18px 13px 48px', fontSize: '14px', borderRadius: 'var(--radius-pill)' }}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Promotional Carousel Banners */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.15 }}
          >
            <h4 style={{ fontFamily: 'var(--font-heading)', fontSize: '16px', margin: '0 0 12px', color: 'var(--text-muted)' }}>Exclusive DineSphere Campaigns</h4>
            <div className="offers-carousel">
              {PROMO_OFFERS.map((promo) => {
                const associatedRest = restaurants.find((r) => r.id === promo.restId);
                return (
                  <motion.div 
                    key={promo.id} 
                    className="offer-card" 
                    onClick={() => associatedRest && setSelectedRestaurant(associatedRest)} 
                    style={{ cursor: 'pointer' }}
                    whileHover={{ scale: 1.02, y: -2 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <span className="offer-badge">{promo.badge}</span>
                    <div style={{ fontWeight: 700, fontSize: '16px', color: 'var(--text-main)' }}>{promo.title}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)', lineHeight: 1.3 }}>{promo.desc}</div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>

          <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: '24px', alignItems: 'start' }}>
            
            {/* Filters Sidebar */}
            <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <h3 style={{ margin: 0, fontSize: '18px', fontFamily: 'var(--font-heading)' }}>Refine Search</h3>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Distance Range ({maxDistance} km)</label>
                <input
                  type="range"
                  min="1"
                  max="25"
                  step="1"
                  style={{ width: '100%', accentColor: 'var(--primary)' }}
                  value={maxDistance}
                  onChange={(e) => setMaxDistance(Number(e.target.value))}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-muted)' }}>
                  <span>1 km</span>
                  <span>25 km</span>
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Minimum Rating</label>
                <select className="form-select" value={minRating} onChange={(e) => setMinRating(Number(e.target.value))}>
                  <option value="0">All Ratings</option>
                  <option value="4">4.0 ★ & Above</option>
                  <option value="4.5">4.5 ★ & Above</option>
                </select>
              </div>

              <div>
                <label className="form-label" style={{ display: 'block', marginBottom: '8px' }}>Cuisines</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  <button
                    className={`dev-btn ${selectedCuisine === null ? 'active' : ''}`}
                    style={{ fontSize: '11px', padding: '4px 8px' }}
                    onClick={() => setSelectedCuisine(null)}
                  >
                    All
                  </button>
                  {allCuisines.map((c) => (
                    <button
                      key={c}
                      className={`dev-btn ${selectedCuisine === c ? 'active' : ''}`}
                      style={{ fontSize: '11px', padding: '4px 8px' }}
                      onClick={() => setSelectedCuisine(c)}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Restaurant Listings Panel */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 style={{ margin: 0, fontFamily: 'var(--font-heading)', fontSize: '22px' }}>
                  Verified Outlets ({filteredRestaurants.length})
                </h2>

                {/* Geospatial Map Toggle */}
                <div className="dev-role-group">
                  <button className={`dev-btn ${viewMode === 'grid' ? 'active' : ''}`} onClick={() => setViewMode('grid')}>
                    <Grid size={14} /> Grid
                  </button>
                  <button className={`dev-btn ${viewMode === 'map' ? 'active' : ''}`} onClick={() => setViewMode('map')}>
                    <Map size={14} /> Map View
                  </button>
                </div>
              </div>

              {/* GRID VIEW WITH SEQUENTIAL STAGGER LOAD */}
              <AnimatePresence mode="wait">
                {viewMode === 'grid' ? (
                  <motion.div
                    key="grid"
                    variants={containerVariants}
                    initial="hidden"
                    animate="show"
                    className="grid-container"
                    style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}
                  >
                    {filteredRestaurants.map((rest) => {
                      const distance = calculateDistance(userLocation.lat, userLocation.lng, rest.lat, rest.lng);
                      const extras = RESTAURANT_EXTRA_DETAILS[rest.id] || { deliveryTime: '25-35 min', deliveryFee: '₹20 Delivery', discount: 'BOGO Offer' };

                      return (
                        <motion.div
                          key={rest.id}
                          variants={itemVariants}
                          className="glass-card restaurant-card"
                          style={{ padding: 0, cursor: 'pointer', overflow: 'hidden' }}
                          onClick={() => setSelectedRestaurant(rest)}
                          whileTap={{ scale: 0.99 }}
                        >
                          {/* Discount Ribbon tag */}
                          <div style={{ position: 'absolute', top: '12px', left: '12px', background: 'var(--primary)', color: 'var(--text-inverse)', fontSize: '10px', fontWeight: 800, padding: '3px 8px', borderRadius: '4px', zIndex: 5, boxShadow: 'var(--shadow-sm)' }}>
                            {extras.discount}
                          </div>

                          <img
                            src={rest.image}
                            alt={rest.name}
                            style={{ width: '100%', height: '160px', objectFit: 'cover' }}
                          />

                          <div style={{ padding: '16px' }}>
                            <h4 style={{ margin: '0 0 6px', fontFamily: 'var(--font-heading)', fontSize: '18px' }}>{rest.name}</h4>

                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '12px' }}>
                              {rest.cuisines.map((c) => (
                                <span key={c} style={{ fontSize: '10px', background: 'rgba(255,255,255,0.06)', padding: '2px 6px', borderRadius: '4px', color: 'var(--text-muted)' }}>
                                  {c}
                                </span>
                              ))}
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#fbbf24', fontWeight: 600 }}>
                                <Star size={14} fill="#fbbf24" />
                                <span>{rest.rating}</span>
                              </div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text-muted)' }}>
                                <span>{distance} km</span>
                                <span>•</span>
                                <span>{extras.deliveryTime}</span>
                              </div>
                            </div>

                            <div style={{ marginTop: '12px', borderTop: '1px solid var(--border-color)', paddingTop: '8px', fontSize: '11px', color: 'var(--text-muted)', fontWeight: 500 }}>
                              {extras.deliveryFee}
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}

                    {filteredRestaurants.length === 0 && (
                      <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                        No restaurants match your selected search filter criteria. Try adjusting the distance radius.
                      </div>
                    )}
                  </motion.div>
                ) : (
                  /* GEOSPATIAL MAP VIEW DISCOVERY WITH spring pop */
                  <motion.div 
                    key="map"
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ type: "spring", stiffness: 200, damping: 25 }}
                    style={{ height: '400px', borderRadius: '16px', overflow: 'hidden', boxShadow: 'var(--shadow-lg)', border: 'var(--glass-border)' }}
                  >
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

                      {/* Current User marker */}
                      <Marker position={[userLocation.lat, userLocation.lng]} icon={customerIcon}>
                        <Popup>You are here</Popup>
                      </Marker>

                      {/* Restaurant pins */}
                      {filteredRestaurants.map((rest) => (
                        <Marker key={rest.id} position={[rest.lat, rest.lng]} icon={restaurantIcon}>
                          <Popup>
                            <div style={{ color: 'var(--text-main)', minWidth: '160px' }}>
                              <strong style={{ fontSize: '14px', display: 'block', marginBottom: '4px' }}>{rest.name}</strong>
                              <div style={{ fontSize: '11px', color: '#fbbf24', marginBottom: '4px', fontWeight: 600 }}>★ {rest.rating} Rating</div>
                              <span style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'block', marginBottom: '8px' }}>
                                {rest.cuisines.join(', ')}
                              </span>
                              <button 
                                className="btn-primary" 
                                style={{ width: '100%', padding: '6px', fontSize: '11px', borderRadius: '4px', justifyContent: 'center' }}
                                onClick={() => {
                                  setSelectedRestaurant(rest);
                                  setViewMode('grid');
                                }}
                              >
                                View Menu
                              </button>
                            </div>
                          </Popup>
                        </Marker>
                      ))}
                    </MapContainer>
                  </motion.div>
                )}
              </AnimatePresence>

            </div>
          </div>
        </div>
      )}

      {/* RESTAURANT DETAILS PAGE */}
      {activeTab === 'discover' && selectedRestaurant && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '24px', alignItems: 'start' }}>
          
          {/* Menu and Reviews Section */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            
            {/* Header Banner */}
            <div className="glass-card" style={{ padding: 0, position: 'relative' }}>
              <button 
                onClick={() => setSelectedRestaurant(null)}
                style={{ position: 'absolute', top: '16px', left: '16px', background: 'rgba(0,0,0,0.5)', border: 'none', color: 'white', borderRadius: '50px', width: '36px', height: '36px', display: 'flex', alignItems: 'center', justifyItems: 'center', cursor: 'pointer', zIndex: 10 }}
              >
                <X size={18} style={{ margin: 'auto' }} />
              </button>
              <img src={selectedRestaurant.image} alt={selectedRestaurant.name} style={{ width: '100%', height: '240px', objectFit: 'cover' }} />
              <div style={{ padding: '24px' }}>
                <h2 style={{ margin: '0 0 8px', fontFamily: 'var(--font-heading)', fontSize: '32px' }}>{selectedRestaurant.name}</h2>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', color: 'var(--text-muted)', fontSize: '14px', flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#fbbf24', fontWeight: 600 }}>
                    <Star size={16} fill="#fbbf24" />
                    <span>{selectedRestaurant.rating} Rating</span>
                  </div>
                  <div>•</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <MapPin size={16} />
                    <span>{selectedRestaurant.address}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Menu Items with Staggered Intro variants */}
            <motion.div 
              className="glass-card"
              variants={containerVariants}
              initial="hidden"
              animate="show"
            >
              <h3 style={{ margin: '0 0 20px', fontFamily: 'var(--font-heading)', fontSize: '20px' }}>Food Menu</h3>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {menuItems.filter(item => item.restaurantId === selectedRestaurant.id).map(item => (
                  <motion.div 
                    key={item.id} 
                    variants={itemVariants}
                    style={{ display: 'flex', gap: '16px', paddingBottom: '16px', borderBottom: '1px solid var(--border-color)' }}
                  >
                    <img src={item.image} alt={item.name} style={{ width: '90px', height: '90px', objectFit: 'cover', borderRadius: '8px' }} />
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                        <h4 style={{ margin: '0 0 4px', fontSize: '16px' }}>{item.name}</h4>
                        <span style={{ fontWeight: 700, color: 'var(--primary)' }}>₹{item.price.toFixed(2)}</span>
                      </div>
                      <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: '0 0 8px' }}>{item.description}</p>
                      
                      {item.available ? (
                        <motion.button 
                          className="btn-primary" 
                          style={{ padding: '6px 12px', borderRadius: '6px', fontSize: '12px' }}
                          onClick={() => addToCart(item, selectedRestaurant.name)}
                          whileHover={{ scale: 1.03 }}
                          whileTap={{ scale: 0.97 }}
                        >
                          Add to Cart
                        </motion.button>
                      ) : (
                        <span style={{ fontSize: '11px', background: 'rgba(239, 68, 68, 0.1)', color: '#f87171', padding: '4px 8px', borderRadius: '4px', fontWeight: 600 }}>
                          Out of Stock
                        </span>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Reviews Section */}
            <div className="glass-card">
              <h3 style={{ margin: '0 0 20px', fontFamily: 'var(--font-heading)', fontSize: '20px' }}>User Reviews</h3>
              
              {/* Write a Review */}
              {currentUser && (
                <div style={{ background: 'rgba(255,255,255,0.02)', padding: '16px', borderRadius: '12px', marginBottom: '24px', border: '1px solid var(--border-color)' }}>
                  <h4 style={{ margin: '0 0 12px', fontSize: '14px', fontWeight: 600 }}>Leave your feedback</h4>
                  
                  <div style={{ display: 'flex', gap: '12px', marginBottom: '12px', alignItems: 'center' }}>
                    <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Rating:</span>
                    <div style={{ display: 'flex', gap: '4px' }}>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star 
                          key={star} 
                          size={18} 
                          style={{ cursor: 'pointer' }}
                          fill={star <= reviewRating ? '#fbbf24' : 'none'} 
                          color={star <= reviewRating ? '#fbbf24' : 'var(--text-muted)'}
                          onClick={() => setReviewRating(star)}
                        />
                      ))}
                    </div>
                    
                    <button 
                      type="button" 
                      className="btn-secondary" 
                      style={{ padding: '4px 10px', fontSize: '11px', borderRadius: '6px', marginLeft: 'auto', background: 'rgba(250, 184, 46, 0.1)', border: '1px solid rgba(250, 184, 46, 0.2)', color: 'var(--primary)' }}
                      onClick={handleAIReviewSuggest}
                      disabled={aiGenerating}
                    >
                      <Sparkles size={12} /> {aiGenerating ? 'Writing...' : 'AI Suggest Review'}
                    </button>
                  </div>

                  <textarea 
                    className="form-textarea"
                    placeholder="Tell us about the flavor, service, or delivery time..."
                    style={{ width: '100%', minHeight: '80px', marginBottom: '12px' }}
                    value={reviewText}
                    onChange={(e) => setReviewText(e.target.value)}
                  />

                  <button 
                    className="btn-primary"
                    style={{ padding: '8px 16px', fontSize: '13px' }}
                    onClick={() => {
                      if (!reviewText.trim()) return;
                      submitReview(selectedRestaurant.id, reviewRating, reviewText, undefined, false);
                      setReviewText('');
                    }}
                  >
                    Submit Review (+15 pts)
                  </button>
                </div>
              )}

              {/* Reviews List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {reviews.filter(r => r.restaurantId === selectedRestaurant.id).map(r => (
                  <div key={r.id} style={{ background: 'rgba(255,255,255,0.01)', padding: '14px', borderRadius: '10px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <strong>{r.userName}</strong>
                      <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{r.date}</span>
                    </div>
                    <div style={{ display: 'flex', gap: '4px', marginBottom: '8px' }}>
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} size={12} fill={i < r.rating ? '#fbbf24' : 'none'} color={i < r.rating ? '#fbbf24' : 'var(--text-muted)'} />
                      ))}
                      {r.aiSuggested && (
                        <span style={{ fontSize: '9px', background: 'rgba(250, 184, 46,0.15)', color: 'var(--primary)', padding: '1px 5px', borderRadius: '3px', marginLeft: '6px', fontWeight: 600 }}>
                          AI Prompted
                        </span>
                      )}
                    </div>
                    <p style={{ fontSize: '13px', lineHeight: 1.4 }}>{r.text}</p>
                  </div>
                ))}
                {reviews.filter(r => r.restaurantId === selectedRestaurant.id).length === 0 && (
                  <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>
                    No reviews yet. Be the first to review!
                  </div>
                )}
              </div>

            </div>
          </div>

          {/* Booking / Sidebar Reservation Info */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', position: 'sticky', top: '100px' }}>
            
            {/* Table Reservation Card */}
            <div className="glass-card">
              <h3 style={{ margin: '0 0 16px', fontFamily: 'var(--font-heading)', fontSize: '18px' }}>Book a Table</h3>
              
              <div className="form-group">
                <label className="form-label">Number of Guests</label>
                <select className="form-select" value={guestCount} onChange={(e) => setGuestCount(Number(e.target.value))}>
                  {[1, 2, 3, 4, 5, 6, 8, 10].map(n => (
                    <option key={n} value={n}>{n} {n === 1 ? 'Guest' : 'Guests'}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Booking Date</label>
                <input type="date" className="form-input" value={bookingDate} onChange={(e) => setBookingDate(e.target.value)} />
              </div>

              <div className="form-group">
                <label className="form-label">Time Slot</label>
                <select className="form-select" value={bookingTime} onChange={(e) => setBookingTime(e.target.value)}>
                  <option value="12:00">12:00 PM (Lunch)</option>
                  <option value="13:00">1:00 PM (Lunch)</option>
                  <option value="18:30">6:30 PM (Dinner)</option>
                  <option value="19:30">7:30 PM (Dinner)</option>
                  <option value="20:30">8:30 PM (Dinner)</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Special Requests (Optional)</label>
                <input type="text" className="form-input" placeholder="e.g. Birthday, window seat" value={bookingRequest} onChange={(e) => setBookingRequest(e.target.value)} />
              </div>

              <button 
                className="btn-primary" 
                style={{ width: '100%', justifyContent: 'center', marginTop: '10px' }}
                onClick={() => {
                  bookTable(selectedRestaurant.id, selectedRestaurant.name, guestCount, bookingDate, bookingTime, bookingRequest);
                  setBookingRequest('');
                }}
              >
                Confirm Reservation Request
              </button>
            </div>
            
            {/* Quick Cart Summary */}
            {cartItems.length > 0 && cartRestaurantId === selectedRestaurant.id && (
              <div className="glass-card" style={{ border: '1px solid var(--border-glow)' }}>
                <h3 style={{ margin: '0 0 12px', fontSize: '16px', display: 'flex', justifyContent: 'space-between' }}>
                  <span>Your Order</span>
                  <ShoppingBag size={18} color="var(--primary)" />
                </h3>
                <div style={{ fontSize: '13px', display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
                  {cartItems.map(i => (
                    <div key={i.menuItemId} style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>{i.quantity}x {i.name}</span>
                      <span>₹{(i.price * i.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                  <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '8px', display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
                    <span>Subtotal</span>
                    <span>₹{cartItems.reduce((s, i) => s + i.price * i.quantity, 0).toFixed(2)}</span>
                  </div>
                </div>
                <button className="btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={() => { setCheckoutMode(true); }}>
                  Go to Checkout <ChevronRight size={16} />
                </button>
              </div>
            )}

          </div>

        </div>
      )}

      {/* CHECKOUT MODE */}
      {checkoutMode && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 400px', gap: '24px', alignItems: 'start' }}>
          <motion.div 
            className="glass-card"
            initial={{ opacity: 0, x: -15 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 28 }}
          >
            <h3 style={{ margin: '0 0 20px', fontFamily: 'var(--font-heading)', fontSize: '22px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <CreditCard color="var(--primary)" /> Payment & Address Details
            </h3>

            <form onSubmit={handlePlaceOrder} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="form-group">
                <label className="form-label">Delivery Address</label>
                <input 
                  type="text" 
                  className="form-input" 
                  required 
                  value={address} 
                  onChange={(e) => setAddress(e.target.value)} 
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '12px' }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Simulated Card Number</label>
                  <input type="text" className="form-input" value={cardNumber} onChange={(e) => setCardNumber(e.target.value)} required />
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Expiry</label>
                  <input type="text" className="form-input" placeholder="MM/YY" value={cardExpiry} onChange={(e) => setCardExpiry(e.target.value)} required />
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">CVV</label>
                  <input type="password" className="form-input" value={cardCvv} onChange={(e) => setCardCvv(e.target.value)} required maxLength={3} />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Courier Tip (₹{driverTip})</label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="10"
                  value={driverTip}
                  onChange={(e) => setDriverTip(Number(e.target.value))}
                  style={{ width: '100%', accentColor: 'var(--primary)' }}
                />
                <div style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
                  {[0, 20, 30, 50].map(t => (
                    <button key={t} type="button" className={`dev-btn ${driverTip === t ? 'active' : ''}`} style={{ fontSize: '11px', padding: '4px 8px' }} onClick={() => setDriverTip(t)}>
                      ₹{t}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '12px' }}>
                <button type="button" className="btn-secondary" style={{ flex: 1, justifyContent: 'center' }} onClick={() => setCheckoutMode(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary" style={{ flex: 2, justifyContent: 'center' }} disabled={isPaying}>
                  {isPaying ? 'Simulating Bank Transfer...' : `Pay & Place Order`}
                </button>
              </div>
            </form>
          </motion.div>

          {/* Cart Pricing summary sidebar */}
          <div className="glass-card">
            <h3 style={{ margin: '0 0 16px', fontFamily: 'var(--font-heading)', fontSize: '18px' }}>Order Checkout Summary</h3>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '16px' }}>Ordering from: <strong>{cartRestaurantName}</strong></p>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '13px' }}>
              {cartItems.map(i => (
                <div key={i.menuItemId} style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
                  <span>{i.quantity}x {i.name}</span>
                  <span>{formatINR(i.price * i.quantity)}</span>
                </div>
              ))}
              <hr style={{ border: 'none', borderBottom: '1px solid var(--border-color)', margin: '8px 0' }} />

              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Subtotal</span>
                <span>{formatINR(cartItems.reduce((s, i) => s + i.price * i.quantity, 0))}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Delivery Partner Fee</span>
                <span>{formatINR(49)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Courier Tip</span>
                <span>{formatINR(driverTip)}</span>
              </div>

              <hr style={{ border: 'none', borderBottom: '1px solid var(--border-color)', margin: '8px 0' }} />

              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '16px', color: 'var(--primary)' }}>
                <span>Final Total</span>
                <span>{formatINR(cartItems.reduce((s, i) => s + i.price * i.quantity, 0) + 49 + driverTip)}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MY ACTIVE & PAST ORDERS TAB */}
      {activeTab === 'orders' && (
        <div style={{ display: 'grid', gridTemplateColumns: trackingOrder ? '1fr 480px' : '1fr', gap: '24px', alignItems: 'start' }}>
          
          {/* Orders list */}
          <div className="glass-card">
            <h3 style={{ margin: '0 0 20px', fontFamily: 'var(--font-heading)', fontSize: '20px' }}>Order Records</h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {orders.filter(o => o.customerId === currentUser?.id).map(o => (
                <div 
                  key={o.id} 
                  style={{ 
                    background: trackingOrder?.id === o.id ? 'rgba(250, 184, 46,0.04)' : 'rgba(255,255,255,0.01)',
                    border: trackingOrder?.id === o.id ? '1px solid var(--primary)' : '1px solid var(--border-color)',
                    padding: '16px',
                    borderRadius: '12px',
                    cursor: 'pointer'
                  }}
                  onClick={() => setTrackingOrder(o)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', flexWrap: 'wrap', gap: '8px' }}>
                    <div>
                      <strong>Order #{o.id}</strong>
                      <span style={{ fontSize: '12px', color: 'var(--text-muted)', marginLeft: '12px' }}>{o.restaurantName}</span>
                    </div>
                    <span style={{ 
                      fontSize: '11px', 
                      background: o.status === 'Delivered' ? 'rgba(16,185,129,0.15)' : o.status === 'Cancelled' ? 'rgba(239,68,68,0.15)' : 'rgba(250, 184, 46,0.15)',
                      color: o.status === 'Delivered' ? '#34d399' : o.status === 'Cancelled' ? '#f87171' : 'var(--primary)',
                      padding: '3px 8px',
                      borderRadius: '50px',
                      fontWeight: 600
                    }}>
                      {o.status}
                    </span>
                  </div>

                  <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '10px' }}>
                    {o.items.map(i => `${i.quantity}x ${i.name}`).join(', ')}
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', alignItems: 'center' }}>
                    <span>Total: <strong>₹{o.total.toFixed(2)}</strong></span>
                    {o.status !== 'Delivered' && o.status !== 'Cancelled' && (
                      <span style={{ color: 'var(--primary)', fontSize: '12px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
                        Track Live <ChevronRight size={14} />
                      </span>
                    )}
                  </div>
                </div>
              ))}

              {orders.filter(o => o.customerId === currentUser?.id).length === 0 && (
                <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '24px' }}>
                  No orders placed yet. Head to the Discover tab to purchase meals.
                </div>
              )}
            </div>
          </div>

          {/* Live Order Tracker Panel with Spring Transition */}
          <AnimatePresence>
            {trackingOrder && (
              <motion.div 
                className="glass-card" 
                style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}
                initial={{ opacity: 0, x: 15 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 15 }}
                transition={{ type: "spring", stiffness: 300, damping: 28 }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h4 style={{ margin: 0, fontFamily: 'var(--font-heading)', fontSize: '18px' }}>Tracking: #{trackingOrder.id}</h4>
                  <button style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }} onClick={() => setTrackingOrder(null)}>
                    <X size={18} />
                  </button>
                </div>

                {/* Animated Progress Milestones Stepper */}
                <div style={{ background: 'var(--bg-input)', padding: '16px', borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: '14px', border: 'var(--glass-border)' }}>
                  {[
                    { name: 'Pending', desc: 'Awaiting store confirmation' },
                    { name: 'Accepted', desc: 'Order confirmed by kitchen' },
                    { name: 'Preparing', desc: 'Chefs are cooking food' },
                    { name: 'Courier Assigned', desc: 'Courier dispatched to kitchen' },
                    { name: 'Picked Up', desc: 'Courier en route to your place' },
                    { name: 'Delivered', desc: 'Delivered at your doorstep' }
                  ].map((step, idx) => {
                    const statuses = ['Pending', 'Accepted', 'Preparing', 'Courier Assigned', 'Picked Up', 'Delivered'];
                    const curIdx = statuses.indexOf(trackingOrder.status);
                    const stepIdx = statuses.indexOf(step.name);
                    const isDone = stepIdx <= curIdx;
                    const isActive = stepIdx === curIdx;

                    return (
                      <div key={step.name} style={{ display: 'flex', gap: '14px', opacity: isDone ? 1 : 0.35, transition: 'opacity 0.3s ease' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                          <div 
                            className={isActive ? 'pulsing-node' : ''}
                            style={{ 
                              width: '24px', 
                              height: '24px', 
                              borderRadius: '50%', 
                              background: isDone ? 'var(--primary)' : 'rgba(255,255,255,0.08)',
                              display: 'flex', 
                              alignItems: 'center', 
                              justifyContent: 'center',
                              color: isDone ? 'var(--text-inverse)' : 'var(--text-muted)',
                              fontSize: '11px',
                              fontWeight: 'bold',
                              zIndex: 2
                            }}
                          >
                            {isDone ? <Check size={12} strokeWidth={3} /> : idx + 1}
                          </div>
                          {idx < 5 && (
                            <div style={{ 
                              width: '2px', 
                              flexGrow: 1, 
                              background: stepIdx < curIdx ? 'var(--primary)' : 'rgba(255,255,255,0.06)', 
                              minHeight: '18px',
                              margin: '4px 0',
                              zIndex: 1
                            }}></div>
                          )}
                        </div>
                        <div style={{ paddingBottom: idx < 5 ? '8px' : 0 }}>
                          <span style={{ fontSize: '13px', fontWeight: 700, color: isActive ? 'var(--primary)' : 'var(--text-main)', transition: 'color 0.25s' }}>{step.name}</span>
                          <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>{step.desc}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Leaflet map views */}
                <div style={{ height: '260px', borderRadius: '12px', overflow: 'hidden', position: 'relative' }}>
                  {trackingOrder.status !== 'Delivered' && trackingOrder.status !== 'Cancelled' ? (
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

                      <Marker position={[18.5665, 73.9180]} icon={restaurantIcon}>
                        <Popup>{trackingOrder.restaurantName}</Popup>
                      </Marker>

                      {trackingOrder.riderLat && trackingOrder.riderLng && (
                        <Marker position={[trackingOrder.riderLat, trackingOrder.riderLng]} icon={courierIcon}>
                          <Popup>{trackingOrder.riderName} is here</Popup>
                        </Marker>
                      )}
                    </MapContainer>
                  ) : (
                    <div className="map-placeholder">
                      <Check size={36} color="#10b981" style={{ marginBottom: '8px' }} />
                      <span style={{ fontSize: '14px', fontWeight: 600, color: '#34d399' }}>Delivered Successfully</span>
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Map tracking ended.</span>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

        </div>
      )}

      {/* RESERVATIONS TAB */}
      {activeTab === 'reservations' && (
        <div className="glass-card">
          <h3 style={{ margin: '0 0 20px', fontFamily: 'var(--font-heading)', fontSize: '20px' }}>Your Reservations</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {reservations.filter(r => r.customerId === currentUser?.id).map(r => (
              <div key={r.id} style={{ border: '1px solid var(--border-color)', padding: '16px', borderRadius: '12px', background: 'rgba(255,255,255,0.01)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', flexWrap: 'wrap' }}>
                  <div>
                    <strong>{r.restaurantName}</strong>
                    <span style={{ fontSize: '12px', color: 'var(--text-muted)', marginLeft: '12px' }}>Date: {r.date} at {r.timeSlot}</span>
                  </div>
                  <span style={{ 
                    fontSize: '11px',
                    background: r.status === 'Accepted' ? 'rgba(16,185,129,0.15)' : r.status === 'Declined' ? 'rgba(239,68,68,0.15)' : 'rgba(250, 184, 46,0.15)',
                    color: r.status === 'Accepted' ? '#34d399' : r.status === 'Declined' ? '#f87171' : 'var(--primary)',
                    padding: '3px 8px',
                    borderRadius: '50px',
                    fontWeight: 600
                  }}>
                    {r.status}
                  </span>
                </div>
                <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                  Guests: <strong>{r.guestCount}</strong> {r.specialRequest && `| Notes: "${r.specialRequest}"`}
                </div>
              </div>
            ))}

            {reservations.filter(r => r.customerId === currentUser?.id).length === 0 && (
              <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '24px' }}>
                No reservations requested yet. Reserve a table by exploring DineSphere outlets.
              </div>
            )}
          </div>
        </div>
      )}

      {/* EVENTS TAB */}
      {activeTab === 'events' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <h2 style={{ margin: 0, fontFamily: 'var(--font-heading)', fontSize: '24px' }}>Dine-Out Hospitality Events</h2>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
            {events.map((ev) => {
              const qty = eventTicketQty[ev.id] || 1;
              return (
                <div key={ev.id} className="glass-card" style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                  <img src={ev.image} alt={ev.title} style={{ width: '100%', height: '180px', objectFit: 'cover' }} />
                  <div style={{ padding: '20px', flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <h4 style={{ margin: 0, fontFamily: 'var(--font-heading)', fontSize: '18px' }}>{ev.title}</h4>
                    <div style={{ fontSize: '12px', color: 'var(--primary)', fontWeight: 600 }}>Hosted by {ev.restaurantName}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Date: {ev.date}</div>
                    <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: 1.4, margin: '8px 0' }}>{ev.description}</p>
                    
                    <div style={{ marginTop: 'auto', borderTop: '1px solid var(--border-color)', paddingTop: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <span style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'block' }}>Ticket Price</span>
                        <strong style={{ fontSize: '16px', color: 'var(--text-main)' }}>₹{ev.price.toFixed(2)}</strong>
                      </div>
                      
                      {ev.availableTickets > 0 ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <select 
                            style={{ padding: '4px', background: 'var(--bg-input)', border: '1px solid var(--border-color)', color: 'var(--text-main)', borderRadius: '4px' }}
                            value={qty}
                            onChange={(e) => setEventTicketQty({ ...eventTicketQty, [ev.id]: Number(e.target.value) })}
                          >
                            {[1, 2, 3, 4, 5].map(n => (
                              <option key={n} value={n}>{n}</option>
                            ))}
                          </select>
                          <button 
                            className="btn-primary" 
                            style={{ padding: '8px 14px', fontSize: '12px', borderRadius: '6px' }}
                            onClick={() => buyTickets(ev.id, qty)}
                          >
                            Book Info
                          </button>
                        </div>
                      ) : (
                        <span style={{ fontSize: '12px', color: '#ef4444', fontWeight: 600 }}>Sold Out</span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* LOYALTY REWARDS & MY TICKETS TAB */}
      {activeTab === 'rewards' && (
        <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '24px', alignItems: 'start' }}>
          
          {/* Points summary card */}
          <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px', alignItems: 'center', textAlign: 'center' }}>
            <Award size={48} color="var(--primary)" />
            <h3 style={{ margin: 0, fontFamily: 'var(--font-heading)', fontSize: '20px' }}>Your Rewards Status</h3>
            <div>
              <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>DineSphere Points</span>
              <div style={{ fontSize: '36px', fontWeight: 800, color: 'var(--primary)', margin: '4px 0' }}>{currentUser?.loyaltyPoints || 0}</div>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Earn 10% points on deliveries & 15% points on events</span>
            </div>
            <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '16px', width: '100%', fontSize: '12px', color: 'var(--text-muted)' }}>
              Points can be used to redeem future discount coupons!
            </div>
          </div>

          {/* Booked Tickets */}
          <div className="glass-card">
            <h3 style={{ margin: '0 0 20px', fontFamily: 'var(--font-heading)', fontSize: '20px' }}>Your Booked Tickets</h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {bookedTickets.map((t) => (
                <div key={t.id} style={{ display: 'flex', justifyContent: 'space-between', border: '1px solid var(--border-color)', padding: '16px', borderRadius: '12px', background: 'rgba(255,255,255,0.01)', alignItems: 'center' }}>
                  <div>
                    <h4 style={{ margin: '0 0 4px', fontSize: '15px' }}>{t.eventTitle}</h4>
                    <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Host: {t.restaurantName} | Date: {t.date}</span>
                    <div style={{ fontFamily: 'monospace', fontSize: '11px', color: 'var(--primary)', marginTop: '4px' }}>Ticket Code: <strong>{t.id}</strong></div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '14px', fontWeight: 600 }}>Qty: {t.quantity}</div>
                    <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Paid: ₹{t.totalPaid.toFixed(2)}</span>
                  </div>
                </div>
              ))}

              {bookedTickets.length === 0 && (
                <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '24px' }}>
                  No event tickets booked yet. Check out the Food Events tab!
                </div>
              )}
            </div>
          </div>

        </div>
      )}

      {/* FLOATING CART BUTTON TRIGGER WITH SPRING SCALE POP ENTRY */}
      <AnimatePresence>
        {cartItems.length > 0 && !checkoutMode && (
          <motion.div 
            className="floating-cart-btn" 
            onClick={() => setIsCartOpen(true)}
            title="Open Cart Sidebar"
            initial={{ scale: 0, y: 30 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0, y: 30 }}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.94 }}
            transition={{ type: "spring", stiffness: 350, damping: 20 }}
          >
            <ShoppingBag size={24} />
            <span style={{
              position: 'absolute',
              top: '-5px',
              right: '-5px',
              background: '#ef4444',
              color: 'white',
              fontSize: '11px',
              fontWeight: 800,
              borderRadius: '50px',
              width: '20px',
              height: '20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '2px solid var(--primary)'
            }}>
              {cartItems.reduce((sum, item) => sum + item.quantity, 0)}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FLOATING CART DRAWER OVERLAY PANEL WITH SPRING MOTION */}
      <AnimatePresence>
        {isCartOpen && (
          <>
            <motion.div 
              className="cart-drawer-overlay open" 
              onClick={() => setIsCartOpen(false)} 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            />
            <motion.div 
              className="cart-drawer open"
              initial={{ right: -420 }}
              animate={{ right: 0 }}
              exit={{ right: -420 }}
              transition={{ type: "spring", stiffness: 300, damping: 28 }}
            >
              
              {/* Drawer Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px', marginBottom: '20px' }}>
                <h3 style={{ margin: 0, fontFamily: 'var(--font-heading)', fontSize: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <ShoppingBag size={20} color="var(--primary)" /> Basket Checkout
                </h3>
                <button 
                  onClick={() => setIsCartOpen(false)} 
                  style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex' }}
                >
                  <X size={20} />
                </button>
              </div>

              {/* Scrollable Items list */}
              <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600, display: 'block', textTransform: 'uppercase' }}>
                  ordering from: {cartRestaurantName}
                </span>

                {cartItems.map((item) => (
                  <div 
                    key={item.menuItemId} 
                    style={{ 
                      background: 'rgba(255,255,255,0.02)', 
                      border: '1px solid var(--border-color)',
                      padding: '12px', 
                      borderRadius: '10px',
                      display: 'flex', 
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}
                  >
                    <div>
                      <strong style={{ fontSize: '13px', color: 'var(--text-main)', display: 'block' }}>{item.name}</strong>
                      <span style={{ fontSize: '13px', color: 'var(--primary)', fontWeight: 600 }}>
                        ₹{(item.price * item.quantity).toFixed(2)}
                      </span>
                    </div>

                    {/* Quantity selectors */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <button 
                        onClick={() => updateCartQuantity(item.menuItemId, item.quantity - 1)}
                        style={{ background: 'var(--surface-2)', border: '1px solid var(--border-color)', color: 'var(--text-main)', cursor: 'pointer', borderRadius: '6px', width: '24px', height: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                      >
                        <Minus size={12} />
                      </button>
                      <span style={{ fontSize: '13px', fontWeight: 600, minWidth: '16px', textAlign: 'center' }}>
                        {item.quantity}
                      </span>
                      <button 
                        onClick={() => updateCartQuantity(item.menuItemId, item.quantity + 1)}
                        style={{ background: 'var(--surface-2)', border: '1px solid var(--border-color)', color: 'var(--text-main)', cursor: 'pointer', borderRadius: '6px', width: '24px', height: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                      >
                        <Plus size={12} />
                      </button>

                      <button 
                        onClick={() => removeFromCart(item.menuItemId)}
                        style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', marginLeft: '6px', display: 'flex' }}
                        title="Remove item"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Drawer Footer summary */}
              <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '20px', marginTop: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '14px', fontSize: '14px' }}>
                  <span>Basket Subtotal</span>
                  <strong style={{ fontSize: '16px', color: 'var(--text-main)' }}>
                    ₹{cartItems.reduce((s, i) => s + i.price * i.quantity, 0).toFixed(2)}
                  </strong>
                </div>

                <div style={{ display: 'flex', gap: '8px' }}>
                  <button 
                    className="btn-primary" 
                    style={{ flex: 2, justifyContent: 'center', padding: '12px' }}
                    onClick={() => {
                      setIsCartOpen(false);
                      setCheckoutMode(true);
                    }}
                  >
                    Checkout Order <ChevronRight size={16} />
                  </button>
                  
                  <button 
                    className="btn-secondary"
                    style={{ flex: 1, justifyContent: 'center', padding: '12px', color: '#f87171' }}
                    onClick={clearCart}
                  >
                    Clear
                  </button>
                </div>
              </div>

            </motion.div>
          </>
        )}
      </AnimatePresence>

    </div>
  );
};
