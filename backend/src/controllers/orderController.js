// Order controller — placement and the real-time order state machine.
// Each mutation broadcasts over WebSockets to the customer, restaurant and courier pool.

import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { Order, ORDER_STATUSES } from '../models/Order.js';
import { User } from '../models/User.js';
import { bus } from '../sockets/index.js';

// Orders are addressed by their friendly code (ORD-xxxx) or Mongo _id.
async function findOrderByRef(ref) {
  const byCode = await Order.findOne({ orderCode: ref });
  if (byCode) return byCode;
  if (ref.match(/^[0-9a-fA-F]{24}$/)) return Order.findById(ref);
  return null;
}

function makeNotification(userId, title, message) {
  return {
    id: `not_${Date.now()}`,
    userId,
    role: 'customer',
    title,
    message,
    date: new Date().toISOString(),
    read: false,
  };
}

// GET /orders?customerId=&restaurantId=&riderId=
export const listOrders = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.customerId) filter.customerId = req.query.customerId;
  if (req.query.restaurantId) filter.restaurantId = req.query.restaurantId;
  if (req.query.riderId) filter.riderId = req.query.riderId;
  const orders = await Order.find(filter).sort({ createdAt: -1 });
  res.json(orders.map((o) => o.toJSON()));
});

// POST /orders  (customer)
export const placeOrder = asyncHandler(async (req, res) => {
  const { restaurantId, restaurantName, items, total, deliveryFee, tip, address } = req.body;
  if (!restaurantId || !Array.isArray(items) || items.length === 0 || !address) {
    throw ApiError.badRequest('restaurantId, items and address are required.');
  }

  const orderCode = `ORD-${Math.floor(1000 + Math.random() * 9000)}`;
  const order = await Order.create({
    orderCode,
    customerId: req.user._id,
    customerName: req.user.name,
    restaurantId,
    restaurantName,
    items,
    total,
    deliveryFee: deliveryFee || 0,
    tip: tip || 0,
    address,
    status: 'Pending',
  });

  // Award loyalty points (10% of order value) to the customer.
  if (req.user.loyaltyPoints !== undefined) {
    req.user.loyaltyPoints += Math.floor((total || 0) * 0.1);
    await req.user.save();
  }

  const json = order.toJSON();
  bus.merchantNewOrder(json); // notify the restaurant's dashboard in real time
  res.status(201).json(json);
});

// POST /orders/:id/status  (merchant advances prep; courier advances delivery)
export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status, riderId, riderName, riderLat, riderLng } = req.body;
  if (!ORDER_STATUSES.includes(status)) {
    throw ApiError.badRequest(`status must be one of: ${ORDER_STATUSES.join(', ')}`);
  }

  const order = await findOrderByRef(req.params.id);
  if (!order) throw ApiError.notFound('Order not found.');

  order.status = status;
  if (riderId !== undefined) order.riderId = riderId;
  if (riderName !== undefined) order.riderName = riderName;
  if (riderLat !== undefined) order.riderLat = riderLat;
  if (riderLng !== undefined) order.riderLng = riderLng;
  await order.save();

  const json = order.toJSON();

  // Broadcast the mutation to everyone tracking this order.
  bus.orderStatusUpdate(json);

  // Side-effects per transition.
  if (status === 'Preparing') {
    bus.deliveryJob(json); // order is cooking → open it to the courier pool
  }
  if (status === 'Delivered' && order.riderId) {
    // Credit the courier's earnings and let them know.
    const rider = await User.findById(order.riderId);
    if (rider) {
      rider.earnings = (rider.earnings || 0) + order.deliveryFee + order.tip;
      await rider.save();
      bus.earnings(order.riderId.toString());
    }
    bus.notify(
      order.customerId.toString(),
      makeNotification(
        order.customerId.toString(),
        'Order Delivered!',
        `Your food from ${order.restaurantName} was delivered successfully. Enjoy!`
      )
    );
  }

  res.json(json);
});
