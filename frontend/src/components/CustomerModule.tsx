// Customer Module — the browsing surfaces (Discover, Bookings, Events, Rewards).
// The basket, checkout and order history live on their own routes: /cart, /checkout
// and /orders.

import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useDineSphere } from '../context/DineSphereContext';
import { calculateDistance } from '../services/geolocation';
import { ApiService } from '../services/api';
import { formatINR } from '../utils/currency';
import { cartSubtotal } from '../utils/pricing';
import { CustomerNav } from './CustomerNav';
import { customerIcon, restaurantIcon } from './mapIcons';
import {
  Search, MapPin, Star, ShoppingBag, Award,
  Sparkles, X, ChevronRight, Map, Grid
} from 'lucide-react';
import { motion, AnimatePresence, type Variants } from 'framer-motion';

// Leaflet Imports
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import type { Restaurant } from '../types';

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

type CustomerTab = 'discover' | 'reservations' | 'events' | 'rewards';

const TABS: CustomerTab[] = ['discover', 'reservations', 'events', 'rewards'];

export const CustomerModule: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const {
    currentUser,
    userLocation,
    restaurants,
    menuItems,
    reviews,
    events,
    orders,
    reservations,
    cartItems,
    cartRestaurantId,
    bookedTickets,
    addToCart,
    bookTable,
    submitReview,
    buyTickets,
    addToast
  } = useDineSphere();

  // The section lives in the URL (?tab=events) so it survives a refresh and the
  // back button. An unknown tab falls back to Discover.
  const tabParam = searchParams.get('tab') as CustomerTab | null;
  const activeTab: CustomerTab = tabParam && TABS.includes(tabParam) ? tabParam : 'discover';

  // View mode for geospatial restaurant discovery: 'grid' | 'map'
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid');

  // Search & Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCuisine, setSelectedCuisine] = useState<string | null>(null);
  const [minRating, setMinRating] = useState<number>(0);
  // Defaults to a wide radius so every verified outlet shows; the "Nearby" quick-pick
  // narrows it to 5 km on demand (the old distance slider was removed from the UI).
  const [maxDistance, setMaxDistance] = useState<number>(25);

  // Selection States
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);

  // Leaving Discover drops the open restaurant, so coming back lands on the listings.
  // Adjusted during render rather than in an effect — React re-runs this pass before
  // painting, so there is no flash of the stale restaurant.
  const [renderedTab, setRenderedTab] = useState(activeTab);
  if (renderedTab !== activeTab) {
    setRenderedTab(activeTab);
    if (selectedRestaurant) setSelectedRestaurant(null);
  }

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

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: '20px' }}>

      <CustomerNav />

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

          {/* Quick-filter rail — a sleek horizontal chip bar replaces the old boxy
              "Refine Search" sidebar. "Smart picks" (Top Rated / Nearby) and cuisine
              chips all drive the same filter state the listings already read from. */}
          <div className="discover-filters">
            <button
              className={`filter-chip ${selectedCuisine === null && minRating === 0 && maxDistance >= 25 ? 'active' : ''}`}
              onClick={() => { setSelectedCuisine(null); setMinRating(0); setMaxDistance(25); }}
            >
              <Sparkles size={13} /> All
            </button>

            <button
              className={`filter-chip ${minRating >= 4.5 ? 'active' : ''}`}
              onClick={() => setMinRating(minRating >= 4.5 ? 0 : 4.5)}
            >
              <Star size={13} /> Top Rated
            </button>

            <button
              className={`filter-chip ${maxDistance <= 5 ? 'active' : ''}`}
              onClick={() => setMaxDistance(maxDistance <= 5 ? 25 : 5)}
            >
              <MapPin size={13} /> Nearby
            </button>

            <span className="filter-divider" />

            {allCuisines.map((c) => (
              <button
                key={c}
                className={`filter-chip ${selectedCuisine === c ? 'active' : ''}`}
                onClick={() => setSelectedCuisine(selectedCuisine === c ? null : c)}
              >
                {c}
              </button>
            ))}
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
                    style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(280px, 100%), 1fr))', gap: '20px' }}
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
      )}

      {/* RESTAURANT DETAILS PAGE */}
      {activeTab === 'discover' && selectedRestaurant && (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 340px', gap: '24px', alignItems: 'start' }}>
          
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
                      <span>{formatINR(i.price * i.quantity)}</span>
                    </div>
                  ))}
                  <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '8px', display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
                    <span>Subtotal</span>
                    <span>{formatINR(cartSubtotal(cartItems))}</span>
                  </div>
                </div>
                <button className="btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={() => navigate('/cart')}>
                  View Basket <ChevronRight size={16} />
                </button>
              </div>
            )}

          </div>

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
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(320px, 100%), 1fr))', gap: '20px' }}>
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
        <div style={{ display: 'grid', gridTemplateColumns: '320px minmax(0, 1fr)', gap: '24px', alignItems: 'start' }}>
          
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

    </div>
  );
};
