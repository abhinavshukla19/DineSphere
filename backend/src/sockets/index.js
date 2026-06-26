// Real-time layer (Socket.io).
//
// Architecture: the REST controllers are the single source of truth. Whenever an order
// mutates, they call the `bus` helpers below, which push the change to exactly the clients
// that care — the customer, the owning restaurant, and available couriers — over rooms.
//
// Room model (joined on connect, based on the JWT identity):
//   user:<userId>            every authenticated socket
//   restaurant:<restId>      merchant sockets, for incoming orders/reservations
//   couriers                 delivery sockets, for the dispatch pool
//
// Event contract matches the frontend's socket client (src/services/socket.ts):
//   order_status_update  -> { event, data: Order }   (customer/merchant/courier live status)
//   merchant_orders:<id> -> Order                     (new order landed at a restaurant)
//   delivery_jobs        -> Order                     (order ready for courier pickup)
//   earnings_update      -> { riderId }               (courier payout dispatched)
//   notification:<uid>   -> Notification

import { verifyToken } from '../utils/jwt.js';
import { User } from '../models/User.js';

let io = null;

export function initSockets(server, corsOrigins) {
  // Lazy import keeps socket.io out of the hot path until the server boots.
  return import('socket.io').then(({ Server }) => {
    io = new Server(server, {
      cors: { origin: corsOrigins, credentials: true },
    });

    // Authenticate every socket during the handshake.
    io.use(async (socket, next) => {
      try {
        const token = socket.handshake.auth?.token;
        if (!token) return next(new Error('Authentication token missing'));
        const decoded = verifyToken(token);
        const user = await User.findById(decoded.sub).lean();
        if (!user) return next(new Error('Account not found'));
        socket.data.user = {
          id: user._id.toString(),
          role: user.role,
          restaurantId: user.restaurantId?.toString(),
        };
        return next();
      } catch {
        return next(new Error('Invalid socket token'));
      }
    });

    io.on('connection', (socket) => {
      const { id, role, restaurantId } = socket.data.user;
      socket.join(`user:${id}`);
      if (role === 'merchant' && restaurantId) socket.join(`restaurant:${restaurantId}`);
      if (role === 'delivery') socket.join('couriers');

      // eslint-disable-next-line no-console
      console.log(`[ws] connected ${socket.id} (user ${id}, role ${role})`);

      socket.on('disconnect', (reason) => {
        // eslint-disable-next-line no-console
        console.log(`[ws] disconnected ${socket.id} (${reason})`);
      });
    });

    // eslint-disable-next-line no-console
    console.log('[ws] Socket.io server initialised.');
    return io;
  });
}

function ensureIo() {
  if (!io) {
    // eslint-disable-next-line no-console
    console.warn('[ws] emit skipped — socket server not initialised yet.');
    return false;
  }
  return true;
}

export const bus = {
  // Broadcast an order status mutation to the customer, the restaurant, and the courier pool.
  orderStatusUpdate(order) {
    if (!ensureIo()) return;
    const payload = { event: `order_update:${order.id}`, data: order };
    io.to(`user:${order.customerId}`).emit('order_status_update', payload);
    io.to(`restaurant:${order.restaurantId}`).emit('order_status_update', payload);
    io.to('couriers').emit('order_status_update', payload);
    if (order.riderId) io.to(`user:${order.riderId}`).emit('order_status_update', payload);
  },

  // A brand-new order arriving at a restaurant's queue.
  merchantNewOrder(order) {
    if (!ensureIo()) return;
    io.to(`restaurant:${order.restaurantId}`).emit(`merchant_orders:${order.restaurantId}`, order);
  },

  // An order that is ready to be dispatched to the courier pool.
  deliveryJob(order) {
    if (!ensureIo()) return;
    io.to('couriers').emit('delivery_jobs', order);
  },

  // Courier payout notification.
  earnings(riderId) {
    if (!ensureIo()) return;
    io.to(`user:${riderId}`).emit('earnings_update', { riderId });
  },

  // Targeted user notification.
  notify(userId, notification) {
    if (!ensureIo()) return;
    io.to(`user:${userId}`).emit(`notification:${userId}`, notification);
  },
};
