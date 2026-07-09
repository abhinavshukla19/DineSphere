// Review controller — list reviews and post a new one.
// Posting a review recomputes the restaurant's aggregate rating.

import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { Review } from '../models/Review.js';
import { Restaurant } from '../models/Restaurant.js';

// GET /reviews?restaurantId=
export const listReviews = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.restaurantId) filter.restaurantId = req.query.restaurantId;
  const reviews = await Review.find(filter).sort({ createdAt: -1 });
  res.json(reviews.map((r) => r.toJSON()));
});

// POST /reviews  (any authenticated user — typically a customer)
export const createReview = asyncHandler(async (req, res) => {
  const { restaurantId, rating, text, image, aiSuggested } = req.body;
  if (!restaurantId || rating === undefined) {
    throw ApiError.badRequest('restaurantId and rating are required.');
  }

  const restaurant = await Restaurant.findById(restaurantId);
  if (!restaurant) throw ApiError.notFound('Restaurant not found.');

  const review = await Review.create({
    restaurantId,
    userId: req.body.userId || req.user._id,
    userName: req.body.userName || req.user.name,
    rating,
    text: text || '',
    image,
    aiSuggested: Boolean(aiSuggested),
    date: new Date().toISOString().split('T')[0],
  });

  // Recompute the restaurant's aggregate rating from all its reviews.
  const agg = await Review.aggregate([
    { $match: { restaurantId: restaurant._id } },
    { $group: { _id: '$restaurantId', avg: { $avg: '$rating' } } },
  ]);
  if (agg[0]) {
    restaurant.rating = Number(agg[0].avg.toFixed(1));
    await restaurant.save();
  }

  res.status(201).json(review.toJSON());
});
