// Order pricing rules — single source of truth.
// The cart, the checkout summary and the context's checkout() all read from here so a
// quoted total can never drift from the total that is actually charged.

/** Flat delivery partner fee applied to every delivery order, in INR. */
export const DELIVERY_FEE = 49;

/** Tip amounts offered as one-tap presets at checkout, in INR. */
export const TIP_PRESETS = [0, 20, 30, 50];

interface Priced {
  price: number;
  quantity: number;
}

/** Sum of every line in the basket, before fees and tip. */
export function cartSubtotal(items: Priced[]): number {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

/** What the customer actually pays: items + delivery fee + courier tip. */
export function orderTotal(subtotal: number, tip: number): number {
  return Number((subtotal + DELIVERY_FEE + tip).toFixed(2));
}
