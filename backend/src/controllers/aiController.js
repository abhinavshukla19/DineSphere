// AI controller — generates a suggested review blurb.
// Template-based generator (no external LLM dependency) matching the frontend's fallback shape.

import { asyncHandler } from '../utils/asyncHandler.js';

// GET /ai/suggest-review?restaurantName=&selectedItems=&rating=
export const suggestReview = asyncHandler(async (req, res) => {
  const restaurantName = req.query.restaurantName || 'this restaurant';
  const rating = Number(req.query.rating) || 5;
  const selectedItems = String(req.query.selectedItems || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  let text;
  if (selectedItems.length === 0) {
    text =
      `Really enjoyed dining with ${restaurantName}! The atmosphere was great and the service was top notch. ` +
      (rating >= 4 ? 'Will definitely order again!' : 'Hoping for a slightly better experience next time.');
  } else {
    const itemsStr = selectedItems.join(' and the ');
    text =
      `Had a fantastic experience ordering from ${restaurantName}! The ${itemsStr} were absolutely delicious and cooked to perfection. ` +
      (rating >= 4 ? 'Highly recommend!' : 'Decent overall.');
  }

  res.json({ text });
});
