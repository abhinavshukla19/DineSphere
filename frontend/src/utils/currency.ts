// Currency formatting — the platform operates in Indian Rupees (INR).

/**
 * Format a number as an INR amount, e.g. 1299 -> "₹1,299", 49.5 -> "₹49.50".
 * Whole numbers render without decimals for a clean, premium look; fractional
 * amounts keep two decimals. Uses the Indian digit-grouping convention.
 */
export function formatINR(amount: number): string {
  const value = Number.isFinite(amount) ? amount : 0;
  const hasFraction = Math.abs(value % 1) > 0.001;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: hasFraction ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(value);
}

/** The ₹ symbol, for inline labels where a full format isn't needed. */
export const RUPEE = '₹';
