// Checkout page (/checkout) — a three-step flow (Address → Payment → Review) instead of
// one long form, so each decision gets its own screen and the final total is confirmed
// against a full order recap before anything is placed.

import React, { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft, ArrowRight, Check, CreditCard, MapPin, Receipt,
  ShieldCheck, Smartphone, Wallet, Home, Briefcase, Pencil, Heart,
} from 'lucide-react';
import { useDineSphere } from '../context/DineSphereContext';
import { formatINR } from '../utils/currency';
import { DELIVERY_FEE, TIP_PRESETS, cartSubtotal, orderTotal } from '../utils/pricing';

type Step = 'address' | 'payment' | 'review';
type PayMethod = 'card' | 'upi' | 'cod';

const STEPS: { key: Step; label: string }[] = [
  { key: 'address', label: 'Address' },
  { key: 'payment', label: 'Payment' },
  { key: 'review', label: 'Review' },
];

/** Address presets — saves typing in the demo. */
const SAVED_ADDRESSES = [
  { key: 'home', label: 'Home', icon: <Home size={14} />, value: 'A-704, Nyati Elysia, Viman Nagar, Pune 411014' },
  { key: 'work', label: 'Work', icon: <Briefcase size={14} />, value: 'World Trade Center, Tower 3, Kharadi, Pune 411014' },
];

const PAY_METHODS: { key: PayMethod; label: string; hint: string; icon: React.ReactNode }[] = [
  { key: 'card', label: 'Credit / Debit Card', hint: 'Visa, Mastercard, RuPay', icon: <CreditCard size={18} /> },
  { key: 'upi', label: 'UPI', hint: 'GPay, PhonePe, Paytm', icon: <Smartphone size={18} /> },
  { key: 'cod', label: 'Cash on Delivery', hint: 'Pay the courier at your door', icon: <Wallet size={18} /> },
];

export const CheckoutPage: React.FC = () => {
  const navigate = useNavigate();
  const { cartItems, cartRestaurantName, checkout, addToast } = useDineSphere();

  const [step, setStep] = useState<Step>('address');
  const [placed, setPlaced] = useState(false);
  const [isPaying, setIsPaying] = useState(false);

  // Address step
  const [address, setAddress] = useState(SAVED_ADDRESSES[0].value);
  const [deliveryNote, setDeliveryNote] = useState('');

  // Payment step
  const [payMethod, setPayMethod] = useState<PayMethod>('card');
  const [cardNumber, setCardNumber] = useState('4111 2222 3333 4444');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvv, setCardCvv] = useState('123');
  const [upiId, setUpiId] = useState('');

  // Review step
  const [driverTip, setDriverTip] = useState(20);

  const subtotal = cartSubtotal(cartItems);
  const total = orderTotal(subtotal, driverTip);
  const stepIndex = STEPS.findIndex((s) => s.key === step);

  // An empty basket has nothing to check out — except in the moment right after the
  // order lands, when checkout() has cleared the cart and we're on our way to /orders.
  if (cartItems.length === 0 && !placed) {
    return <Navigate to="/cart" replace />;
  }

  const paymentReady =
    payMethod === 'cod' ||
    (payMethod === 'upi' && upiId.trim().includes('@')) ||
    (payMethod === 'card' && cardNumber.trim().length >= 12 && cardExpiry.trim().length >= 4 && cardCvv.trim().length === 3);

  const payLabel = PAY_METHODS.find((m) => m.key === payMethod)?.label ?? '';

  const handlePlaceOrder = async () => {
    setIsPaying(true);
    // Suppress the empty-cart redirect above: checkout() clears the basket, which
    // re-renders this page before our navigate() to the tracker runs.
    setPlaced(true);
    try {
      // Simulated bank round-trip — the backend takes no payment details.
      await new Promise((resolve) => setTimeout(resolve, 1600));
      const fullAddress = deliveryNote.trim() ? `${address} (${deliveryNote.trim()})` : address;
      const order = await checkout(fullAddress, driverTip);
      navigate(`/orders?track=${order.id}`, { replace: true });
    } catch (err) {
      console.error(err);
      setPlaced(false);
      addToast('Payment Failed', 'We could not place your order. Please try again.', 'warning');
    } finally {
      setIsPaying(false);
    }
  };

  const goBack = () => {
    if (stepIndex === 0) navigate('/cart');
    else setStep(STEPS[stepIndex - 1].key);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.24 }}>
      <button className="btn-ghost page-back" onClick={goBack} disabled={isPaying}>
        <ArrowLeft size={16} /> {stepIndex === 0 ? 'Back to basket' : `Back to ${STEPS[stepIndex - 1].label.toLowerCase()}`}
      </button>

      <header className="page-head">
        <div>
          <span className="eyebrow">Step 2 of 2</span>
          <h1 className="page-title">Checkout</h1>
          <p className="page-sub">Ordering from {cartRestaurantName}</p>
        </div>
      </header>

      {/* ---- Step rail ---- */}
      <ol className="checkout-steps">
        {STEPS.map((s, idx) => {
          const done = idx < stepIndex;
          const active = idx === stepIndex;
          return (
            <li key={s.key} className={`checkout-step ${done ? 'is-done' : ''} ${active ? 'is-active' : ''}`}>
              <button
                className="checkout-step-btn"
                // Only completed steps are re-openable — you can't skip ahead.
                onClick={() => done && setStep(s.key)}
                disabled={!done || isPaying}
              >
                <span className="checkout-step-node">{done ? <Check size={13} strokeWidth={3} /> : idx + 1}</span>
                <span className="checkout-step-label">{s.label}</span>
              </button>
              {idx < STEPS.length - 1 && <span className="checkout-step-bar" />}
            </li>
          );
        })}
      </ol>

      <div className="checkout-layout">
        <div className="glass-card checkout-panel">
          <AnimatePresence mode="wait">
            {/* ---- STEP 1: ADDRESS ---- */}
            {step === 'address' && (
              <motion.div
                key="address"
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.2 }}
              >
                <h3 className="checkout-panel-title">
                  <MapPin size={19} color="var(--primary)" /> Where should we deliver?
                </h3>

                <div className="addr-presets">
                  {SAVED_ADDRESSES.map((preset) => (
                    <button
                      key={preset.key}
                      className={`chip ${address === preset.value ? 'active' : ''}`}
                      onClick={() => setAddress(preset.value)}
                    >
                      {preset.icon} {preset.label}
                    </button>
                  ))}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="co-address">Delivery Address</label>
                  <textarea
                    id="co-address"
                    className="form-textarea"
                    rows={3}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Flat / building, street, area, city, PIN"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="co-note">Delivery Instructions (Optional)</label>
                  <input
                    id="co-note"
                    type="text"
                    className="form-input"
                    value={deliveryNote}
                    onChange={(e) => setDeliveryNote(e.target.value)}
                    placeholder="e.g. Ring the bell twice, leave at the gate"
                  />
                </div>

                <button
                  className="btn-primary checkout-next"
                  onClick={() => setStep('payment')}
                  disabled={address.trim().length < 8}
                >
                  Continue to Payment <ArrowRight size={16} />
                </button>
              </motion.div>
            )}

            {/* ---- STEP 2: PAYMENT ---- */}
            {step === 'payment' && (
              <motion.div
                key="payment"
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.2 }}
              >
                <h3 className="checkout-panel-title">
                  <CreditCard size={19} color="var(--primary)" /> How would you like to pay?
                </h3>

                <div className="pay-options">
                  {PAY_METHODS.map((method) => (
                    <button
                      key={method.key}
                      className={`pay-option ${payMethod === method.key ? 'is-selected' : ''}`}
                      onClick={() => setPayMethod(method.key)}
                    >
                      <span className="pay-option-icon">{method.icon}</span>
                      <span className="pay-option-body">
                        <span className="pay-option-label">{method.label}</span>
                        <span className="pay-option-hint">{method.hint}</span>
                      </span>
                      <span className="pay-option-radio">
                        {payMethod === method.key && <Check size={12} strokeWidth={3} />}
                      </span>
                    </button>
                  ))}
                </div>

                <AnimatePresence mode="wait">
                  {payMethod === 'card' && (
                    <motion.div
                      key="card-fields"
                      className="pay-fields"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <div className="form-group">
                        <label className="form-label" htmlFor="co-card">Card Number</label>
                        <input
                          id="co-card"
                          type="text"
                          className="form-input"
                          value={cardNumber}
                          onChange={(e) => setCardNumber(e.target.value)}
                          inputMode="numeric"
                        />
                      </div>
                      <div className="pay-fields-row">
                        <div className="form-group">
                          <label className="form-label" htmlFor="co-exp">Expiry</label>
                          <input
                            id="co-exp"
                            type="text"
                            className="form-input"
                            placeholder="MM/YY"
                            value={cardExpiry}
                            onChange={(e) => setCardExpiry(e.target.value)}
                          />
                        </div>
                        <div className="form-group">
                          <label className="form-label" htmlFor="co-cvv">CVV</label>
                          <input
                            id="co-cvv"
                            type="password"
                            className="form-input"
                            value={cardCvv}
                            onChange={(e) => setCardCvv(e.target.value)}
                            maxLength={3}
                            inputMode="numeric"
                          />
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {payMethod === 'upi' && (
                    <motion.div
                      key="upi-fields"
                      className="pay-fields"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <div className="form-group">
                        <label className="form-label" htmlFor="co-upi">UPI ID</label>
                        <input
                          id="co-upi"
                          type="text"
                          className="form-input"
                          placeholder="yourname@bank"
                          value={upiId}
                          onChange={(e) => setUpiId(e.target.value)}
                        />
                      </div>
                    </motion.div>
                  )}

                  {payMethod === 'cod' && (
                    <motion.p
                      key="cod-note"
                      className="pay-cod-note"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    >
                      Keep {formatINR(total)} ready. Your courier carries change for up to {formatINR(500)}.
                    </motion.p>
                  )}
                </AnimatePresence>

                <button className="btn-primary checkout-next" onClick={() => setStep('review')} disabled={!paymentReady}>
                  Review Order <ArrowRight size={16} />
                </button>
              </motion.div>
            )}

            {/* ---- STEP 3: REVIEW ---- */}
            {step === 'review' && (
              <motion.div
                key="review"
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.2 }}
              >
                <h3 className="checkout-panel-title">
                  <Receipt size={19} color="var(--primary)" /> Confirm your order
                </h3>

                <div className="review-block">
                  <div className="review-block-head">
                    <span className="review-block-label"><MapPin size={13} /> Delivering to</span>
                    <button className="btn-ghost review-edit" onClick={() => setStep('address')}>
                      <Pencil size={12} /> Edit
                    </button>
                  </div>
                  <p className="review-block-value">{address}</p>
                  {deliveryNote.trim() && <p className="review-block-note">“{deliveryNote.trim()}”</p>}
                </div>

                <div className="review-block">
                  <div className="review-block-head">
                    <span className="review-block-label"><CreditCard size={13} /> Paying with</span>
                    <button className="btn-ghost review-edit" onClick={() => setStep('payment')}>
                      <Pencil size={12} /> Edit
                    </button>
                  </div>
                  <p className="review-block-value">
                    {payLabel}
                    {payMethod === 'card' && ` ···· ${cardNumber.replace(/\s/g, '').slice(-4)}`}
                    {payMethod === 'upi' && ` · ${upiId}`}
                  </p>
                </div>

                <div className="review-block">
                  <span className="review-block-label"><Heart size={13} /> Tip your courier</span>
                  <div className="tip-row">
                    {TIP_PRESETS.map((tip) => (
                      <button
                        key={tip}
                        className={`chip ${driverTip === tip ? 'active' : ''}`}
                        onClick={() => setDriverTip(tip)}
                      >
                        {tip === 0 ? 'No tip' : formatINR(tip)}
                      </button>
                    ))}
                  </div>
                  <p className="review-block-note">100% of your tip goes to the courier who delivers this order.</p>
                </div>

                <button className="btn-primary checkout-place" onClick={handlePlaceOrder} disabled={isPaying}>
                  {isPaying ? 'Simulating bank transfer…' : `Place Order · ${formatINR(total)}`}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ---- Summary rail ---- */}
        <aside className="summary-rail glass-card">
          <h3 className="summary-title">Order Summary</h3>

          <div className="summary-items">
            {cartItems.map((item) => (
              <div key={item.menuItemId} className="summary-item">
                <span className="summary-item-qty">{item.quantity}×</span>
                <span className="summary-item-name">{item.name}</span>
                <span className="summary-item-price">{formatINR(item.price * item.quantity)}</span>
              </div>
            ))}
          </div>

          <div className="summary-rows">
            <div className="summary-row">
              <span>Item subtotal</span>
              <span>{formatINR(subtotal)}</span>
            </div>
            <div className="summary-row">
              <span>Delivery partner fee</span>
              <span>{formatINR(DELIVERY_FEE)}</span>
            </div>
            <div className="summary-row">
              <span>Courier tip</span>
              <span>{formatINR(driverTip)}</span>
            </div>
          </div>

          <div className="summary-total">
            <span>Total</span>
            <span>{formatINR(total)}</span>
          </div>

          <p className="summary-note">
            <ShieldCheck size={13} /> Payments are simulated — no card is ever charged.
          </p>
        </aside>
      </div>
    </motion.div>
  );
};
