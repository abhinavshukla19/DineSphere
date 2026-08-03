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

  // Atomic decrement: the {$gte} guard + {$inc} runs as a single document operation, so two
  // concurrent bookings can never both pass an availability check and oversell the event.
  const event = await FoodEvent.findOneAndUpdate(
    { _id: req.params.id, availableTickets: { $gte: quantity } },
    { $inc: { availableTickets: -quantity } },
    { new: true }
  );
  if (!event) {
    // Distinguish "no such event" from "sold out" for a clear message.
    const exists = await FoodEvent.exists({ _id: req.params.id });
    throw exists
      ? ApiError.badRequest('Not enough tickets available.')
      : ApiError.notFound('Event not found.');
  }

  const totalPaid = event.price * quantity;
  const ticket = await BookedTicket.create({
    eventId: event._id,
    eventTitle: event.title,
    restaurantName: event.restaurantName,
    // Owner is always the authenticated user — never attributed from the request body.
    customerId: req.user._id,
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

// GET /tickets
// Always scoped to the caller (admins may look up another customer via ?customerId=).
export const listBookedTickets = asyncHandler(async (req, res) => {
  const customerId =
    req.user.role === 'admin' && req.query.customerId ? req.query.customerId : req.user._id;
  const tickets = await BookedTicket.find({ customerId }).sort({ createdAt: -1 });
  res.json(tickets.map((t) => t.toJSON()));
});
