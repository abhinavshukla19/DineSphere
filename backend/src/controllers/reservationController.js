// Reservation controller — table booking requests and the merchant accept/decline flow.

import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { Reservation } from '../models/Reservation.js';
import { Restaurant } from '../models/Restaurant.js';

// GET /reservations
// Scoped to the caller — reservations carry customer names + free-text special requests.
export const listReservations = asyncHandler(async (req, res) => {
  const { role, _id: userId, restaurantId } = req.user;
  let filter;

  if (role === 'customer') {
    filter = { customerId: userId };
  } else if (role === 'merchant') {
    if (!restaurantId) return res.json([]);
    filter = { restaurantId };
  } else {
    // admin — may filter freely.
    filter = {};
    if (req.query.customerId) filter.customerId = req.query.customerId;
    if (req.query.restaurantId) filter.restaurantId = req.query.restaurantId;
  }

  const reservations = await Reservation.find(filter).sort({ createdAt: -1 });
  res.json(reservations.map((r) => r.toJSON()));
});

// POST /reservations  (customer)
export const bookReservation = asyncHandler(async (req, res) => {
  const { restaurantId, guestCount, date, timeSlot, specialRequest } = req.body;
  if (!restaurantId || !guestCount || !date || !timeSlot) {
    throw ApiError.badRequest('restaurantId, guestCount, date and timeSlot are required.');
  }

  const restaurant = await Restaurant.findById(restaurantId);
  if (!restaurant) throw ApiError.notFound('Restaurant not found.');

  const reservation = await Reservation.create({
    // Requester is always the authenticated user — not attributed from the body.
    customerId: req.user._id,
    customerName: req.user.name,
    restaurantId,
    restaurantName: restaurant.name,
    guestCount,
    date,
    timeSlot,
    specialRequest,
    status: 'Pending',
  });

  res.status(201).json(reservation.toJSON());
});

// POST /reservations/:id/status  (merchant / admin)
export const updateReservationStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!['Accepted', 'Declined'].includes(status)) {
    throw ApiError.badRequest("status must be 'Accepted' or 'Declined'.");
  }

  const reservation = await Reservation.findById(req.params.id);
  if (!reservation) throw ApiError.notFound('Reservation not found.');

  // A merchant may only respond to bookings for their own restaurant.
  if (req.user.role === 'merchant') {
    if (
      !req.user.restaurantId ||
      req.user.restaurantId.toString() !== reservation.restaurantId.toString()
    ) {
      throw ApiError.forbidden('You can only respond to bookings for your own restaurant.');
    }
  }

  reservation.status = status;
  await reservation.save();

  res.json(reservation.toJSON());
});
