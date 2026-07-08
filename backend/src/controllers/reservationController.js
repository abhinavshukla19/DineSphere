// Reservation controller — table booking requests and the merchant accept/decline flow.

import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { Reservation, RESERVATION_STATUSES } from '../models/Reservation.js';
import { Restaurant } from '../models/Restaurant.js';

// GET /reservations?customerId=&restaurantId=
export const listReservations = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.customerId) filter.customerId = req.query.customerId;
  if (req.query.restaurantId) filter.restaurantId = req.query.restaurantId;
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
    customerId: req.body.customerId || req.user._id,
    customerName: req.body.customerName || req.user.name,
    restaurantId,
    restaurantName: req.body.restaurantName || restaurant.name,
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
  if (!RESERVATION_STATUSES.includes(status)) {
    throw ApiError.badRequest(`status must be one of: ${RESERVATION_STATUSES.join(', ')}`);
  }

  const reservation = await Reservation.findByIdAndUpdate(
    req.params.id,
    { status },
    { new: true }
  );
  if (!reservation) throw ApiError.notFound('Reservation not found.');

  res.json(reservation.toJSON());
});
