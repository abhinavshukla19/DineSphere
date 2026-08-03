// Order controller — placement and the real-time order state machine.
// Each mutation broadcasts over WebSockets to the customer, restaurant and courier pool.

import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { Order, ORDER_STATUSES } from '../models/Order.js';
import { MenuItem } from '../models/MenuItem.js';
import { User } from '../models/User.js';
import { bus } from '../sockets/index.js';

// Flat delivery fee, in INR. Must match the frontend's utils/pricing.ts DELIVERY_FEE.
const DELIVERY_FEE = 49;

// Orders are addressed by their friendly code (ORD-xxxx) or Mongo _id.
async function findOrderByRef(ref) {
  const byCode = await Order.findOne({ orderCode: ref });
  if (byCode) return byCode;
  if (ref.match(/^[0-9a-fA-F]{24}$/)) return Order.findById(ref);
  return null;
}

// Create an order with a unique friendly code. `orderCode` is a unique index, so a
// collision throws a duplicate-key error (11000); we retry with a fresh code a few times
// rather than silently letting two orders share a code (which would let a status update
// mutate the wrong customer's order).
async function createOrderWithUniqueCode(data) {
  for (let attempt = 0; attempt < 6; attempt += 1) {
    const orderCode = `ORD-${Math.floor(100000 + Math.random() * 900000)}`;
    try {
      // eslint-disable-next-line no-await-in-loop
      return await Order.create({ ...data, orderCode });
    } catch (err) {
      if (err.code === 11000 && attempt < 5) continue;
      throw err;
    }
  }
  throw ApiError.internal('Could not allocate a unique order code. Please retry.');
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

// GET /orders
// Scoped to the caller's own data — query params from non-admins are ignored so nobody can
// read another user's orders (which carry names + delivery addresses).
export const listOrders = asyncHandler(async (req, res) => {
  const { role, _id: userId, restaurantId } = req.user;
  let filter;

  if (role === 'customer') {
    filter = { customerId: userId };
  } else if (role === 'merchant') {
    if (!restaurantId) return res.json([]); // no linked restaurant → nothing to show
    filter = { restaurantId };
  } else if (role === 'delivery') {
    // A courier sees their own assigned jobs plus unclaimed jobs ready for pickup.
    filter = { $or: [{ riderId: userId }, { status: 'Preparing', riderId: null }] };
  } else {
    // admin — may filter freely across the whole collection.
    filter = {};
    if (req.query.customerId) filter.customerId = req.query.customerId;
    if (req.query.restaurantId) filter.restaurantId = req.query.restaurantId;
    if (req.query.riderId) filter.riderId = req.query.riderId;
  }

  const orders = await Order.find(filter).sort({ createdAt: -1 });
  res.json(orders.map((o) => o.toJSON()));
});

// POST /orders  (customer)
export const placeOrder = asyncHandler(async (req, res) => {
  const { restaurantId, restaurantName, items, tip, address } = req.body;
  if (!restaurantId || !Array.isArray(items) || items.length === 0 || !address) {
    throw ApiError.badRequest('restaurantId, items and address are required.');
  }

  // Recompute every price from the live menu — the client never dictates what it pays.
  // Each line is validated to belong to this restaurant and be currently available.
  const requestedIds = items.map((i) => i.menuItemId);
  const menuDocs = await MenuItem.find({ _id: { $in: requestedIds }, restaurantId });
  const menuById = new Map(menuDocs.map((m) => [m._id.toString(), m]));

  const lineItems = [];
  let subtotal = 0;
  for (const line of items) {
    const menu = menuById.get(String(line.menuItemId));
    if (!menu) {
      throw ApiError.badRequest('One or more items are not on this restaurant\'s menu.');
    }
    if (menu.available === false) {
      throw ApiError.badRequest(`"${menu.name}" is currently unavailable.`);
    }
    const quantity = Number(line.quantity);
    if (!Number.isInteger(quantity) || quantity < 1) {
      throw ApiError.badRequest('Each item needs a positive integer quantity.');
    }
    subtotal += menu.price * quantity;
    lineItems.push({ menuItemId: menu._id.toString(), name: menu.name, price: menu.price, quantity });
  }

  const safeTip = Math.max(0, Number(tip) || 0);
  const deliveryFee = DELIVERY_FEE;
  const total = Number((subtotal + deliveryFee + safeTip).toFixed(2));

  const order = await createOrderWithUniqueCode({
    customerId: req.user._id,
    customerName: req.user.name,
    restaurantId,
    restaurantName,
    items: lineItems,
    total,
    deliveryFee,
    tip: safeTip,
    address,
    status: 'Pending',
  });

  // Award loyalty points (10% of the server-computed order value) to the customer.
  if (req.user.loyaltyPoints !== undefined) {
    req.user.loyaltyPoints += Math.floor(total * 0.1);
    await req.user.save();
  }

  const json = order.toJSON();
  bus.merchantNewOrder(json); // notify the restaurant's dashboard in real time
  res.status(201).json(json);
});

// POST /orders/:id/status  (merchant advances prep; courier advances delivery)
export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status, riderLat, riderLng } = req.body;
  if (!ORDER_STATUSES.includes(status)) {
    throw ApiError.badRequest(`status must be one of: ${ORDER_STATUSES.join(', ')}`);
  }

  const order = await findOrderByRef(req.params.id);
  if (!order) throw ApiError.notFound('Order not found.');

  // Object-level authorization: a merchant may only touch their own restaurant's orders;
  // a courier may only act on a job that is unclaimed or already assigned to them. The
  // courier's identity is taken from the verified token, never from the request body —
  // otherwise anyone could assign themselves to an order and collect its earnings.
  const { role, _id: userId, name } = req.user;
  if (role === 'merchant') {
    if (!req.user.restaurantId || req.user.restaurantId.toString() !== order.restaurantId.toString()) {
      throw ApiError.forbidden('You can only update orders for your own restaurant.');
    }
  } else if (role === 'delivery') {
    const assignedTo = order.riderId?.toString();
    if (assignedTo && assignedTo !== userId.toString()) {
      throw ApiError.forbidden('This order is assigned to another courier.');
    }
    order.riderId = userId;
    order.riderName = name;
    if (riderLat !== undefined) order.riderLat = Number(riderLat);
    if (riderLng !== undefined) order.riderLng = Number(riderLng);
  }
  // admin: unrestricted.

  order.status = status;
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
