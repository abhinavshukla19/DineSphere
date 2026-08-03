// Cart page (/cart) — the basket as a full page rather than a slide-out drawer, so
// there is room to show what you're actually buying before you commit to paying.

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, type Variants } from 'framer-motion';
import {
  ArrowLeft, ShoppingBag, Trash2, Plus, Minus, ChevronRight,
  Store, ShieldCheck, Utensils,
} from 'lucide-react';
import { useDineSphere } from '../context/DineSphereContext';
import { formatINR } from '../utils/currency';
import { DELIVERY_FEE, cartSubtotal, orderTotal } from '../utils/pricing';

const lineVariants: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { type: 'spring' as const, stiffness: 280, damping: 24 } },
  exit: { opacity: 0, x: -20, transition: { duration: 0.18 } },
};

export const CartPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    cartItems,
    cartRestaurantId,
    cartRestaurantName,
    menuItems,
    restaurants,
    updateCartQuantity,
    removeFromCart,
    clearCart,
  } = useDineSphere();

  const restaurant = restaurants.find((r) => r.id === cartRestaurantId);
  const subtotal = cartSubtotal(cartItems);
  const total = orderTotal(subtotal, 0);
  const itemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  if (cartItems.length === 0) {
    return (
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.24 }}>
        <button className="btn-ghost page-back" onClick={() => navigate('/')}>
          <ArrowLeft size={16} /> Continue browsing
        </button>

        <div className="glass-card empty-state">
          <span className="empty-state-icon">
            <ShoppingBag size={30} />
          </span>
          <h2 className="empty-state-title">Your basket is empty</h2>
          <p className="empty-state-body">
            Nothing here yet. Browse verified kitchens near you and your picks will land in this basket.
          </p>
          <button className="btn-primary" onClick={() => navigate('/')}>
            <Utensils size={16} /> Explore restaurants
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.24 }}>
      <button className="btn-ghost page-back" onClick={() => navigate('/')}>
        <ArrowLeft size={16} /> Continue browsing
      </button>

      <header className="page-head">
        <div>
          <span className="eyebrow">Step 1 of 2</span>
          <h1 className="page-title">Your Basket</h1>
          <p className="page-sub">
            {itemCount} {itemCount === 1 ? 'item' : 'items'} from {cartRestaurantName}
          </p>
        </div>
        <button className="btn-ghost cart-clear" onClick={clearCart}>
          <Trash2 size={15} /> Clear basket
        </button>
      </header>

      <div className="cart-layout">
        {/* ---- Line items ---- */}
        <div className="glass-card cart-panel">
          {/* Where it's coming from */}
          <div className="cart-vendor">
            {restaurant?.image ? (
              <img src={restaurant.image} alt={restaurant.name} className="cart-vendor-img" />
            ) : (
              <span className="cart-vendor-img cart-vendor-fallback">
                <Store size={20} />
              </span>
            )}
            <div>
              <span className="cart-vendor-eyebrow">Ordering from</span>
              <h3 className="cart-vendor-name">{cartRestaurantName}</h3>
            </div>
            <button className="btn-secondary cart-add-more" onClick={() => navigate('/')}>
              <Plus size={14} /> Add more items
            </button>
          </div>

          <motion.div className="cart-lines" initial="hidden" animate="show">
            <AnimatePresence mode="popLayout">
              {cartItems.map((item) => {
                const details = menuItems.find((m) => m.id === item.menuItemId);
                return (
                  <motion.div
                    key={item.menuItemId}
                    className="cart-line"
                    variants={lineVariants}
                    initial="hidden"
                    animate="show"
                    exit="exit"
                    layout
                  >
                    {details?.image ? (
                      <img src={details.image} alt={item.name} className="cart-line-img" />
                    ) : (
                      <span className="cart-line-img cart-line-fallback">
                        <Utensils size={18} />
                      </span>
                    )}

                    <div className="cart-line-body">
                      <h4 className="cart-line-name">{item.name}</h4>
                      {details?.description && <p className="cart-line-desc">{details.description}</p>}
                      <span className="cart-line-unit">{formatINR(item.price)} each</span>
                    </div>

                    <div className="cart-line-actions">
                      <div className="qty-stepper">
                        <button
                          className="qty-btn"
                          onClick={() => updateCartQuantity(item.menuItemId, item.quantity - 1)}
                          aria-label={`Reduce ${item.name} quantity`}
                        >
                          <Minus size={13} />
                        </button>
                        <span className="qty-value">{item.quantity}</span>
                        <button
                          className="qty-btn"
                          onClick={() => updateCartQuantity(item.menuItemId, item.quantity + 1)}
                          aria-label={`Increase ${item.name} quantity`}
                        >
                          <Plus size={13} />
                        </button>
                      </div>

                      <span className="cart-line-total">{formatINR(item.price * item.quantity)}</span>

                      <button
                        className="cart-line-remove"
                        onClick={() => removeFromCart(item.menuItemId)}
                        title={`Remove ${item.name}`}
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>
        </div>

        {/* ---- Summary rail ---- */}
        <aside className="summary-rail glass-card">
          <h3 className="summary-title">Bill Summary</h3>

          <div className="summary-rows">
            <div className="summary-row">
              <span>Item subtotal</span>
              <span>{formatINR(subtotal)}</span>
            </div>
            <div className="summary-row">
              <span>Delivery partner fee</span>
              <span>{formatINR(DELIVERY_FEE)}</span>
            </div>
            <div className="summary-row summary-row-muted">
              <span>Courier tip</span>
              <span>Choose at checkout</span>
            </div>
          </div>

          <div className="summary-total">
            <span>Total</span>
            <span>{formatINR(total)}</span>
          </div>

          <button className="btn-primary summary-cta" onClick={() => navigate('/checkout')}>
            Proceed to Checkout <ChevronRight size={16} />
          </button>

          <p className="summary-note">
            <ShieldCheck size={13} /> Payments are simulated — no card is ever charged.
          </p>
        </aside>
      </div>
    </motion.div>
  );
};
