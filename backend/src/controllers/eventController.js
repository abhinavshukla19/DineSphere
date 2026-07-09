// Event controller — list food events, book tickets, and list a customer's booked tickets.

import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { FoodEvent } from '../models/FoodEvent.js';
import { BookedTicket } from '../models/BookedTicket.js';

// GET /events
export const listEvents = asyncHandler(async (_req, res) => {
  const events = await FoodEvent.find().sort({ date: 1 });
  res.json(events.map((e) => e.toJSON()));
});

// POST /events/:id/book  (customer)
export const bookEventTicket = asyncHandler(async (req, res) => {
  const quantity = Number(req.body.quantity);
  if (!Number.isInteger(quantity) || quantity < 1) {
    throw ApiError.badRequest('quantity must be a positive integer.');
  }

  const event = await FoodEvent.findById(req.params.id);
  if (!event) throw ApiError.notFound('Event not found.');
  if (event.availableTickets < quantity) {
    throw ApiError.badRequest('Not enough tickets available.');
  }

  event.availableTickets -= quantity;
  await event.save();

  const totalPaid = event.price * quantity;
  const ticket = await BookedTicket.create({
    eventId: event._id,
    eventTitle: event.title,
    restaurantName: event.restaurantName,
    customerId: req.body.customerId || req.user._id,
    customerName: req.user.name,
    quantity,
    totalPaid,
    date: event.date,
  });

  // Award loyalty points (15% of ticket value) to the customer.
  if (req.user.loyaltyPoints !== undefined) {
    req.user.loyaltyPoints += Math.floor(totalPaid * 0.15);
    await req.user.save();
  }

  res.status(201).json(ticket.toJSON());
});

// GET /tickets?customerId=
export const listBookedTickets = asyncHandler(async (req, res) => {
  const customerId = req.query.customerId || req.user._id;
  const tickets = await BookedTicket.find({ customerId }).sort({ createdAt: -1 });
  res.json(tickets.map((t) => t.toJSON()));
});
