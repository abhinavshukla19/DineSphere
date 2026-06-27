// WebSocket Service Adapter
// Bridges local custom Mock Pub/Sub event bus with the actual production socket.io-client library

import { Config } from './config';
import type { Order } from '../mock/demoData';
import { ApiService } from './api';

// Conditionally import socket.io-client to prevent errors in mock environment if not running
import { io, type Socket } from 'socket.io-client';

type SocketCallback = (data: any) => void;

// ==========================================
// 1. MOCK SOCKET SIMULATOR (Local Sandbox)
// ==========================================

class MockSocketSimulator {
  private listeners: Map<string, Set<SocketCallback>> = new Map();

  on(event: string, callback: SocketCallback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(callback);
    return () => this.off(event, callback);
  }

  off(event: string, callback: SocketCallback) {
    const eventListeners = this.listeners.get(event);
    if (eventListeners) {
      eventListeners.delete(callback);
      if (eventListeners.size === 0) {
        this.listeners.delete(event);
      }
    }
  }

  emit(event: string, data: any) {
    const eventListeners = this.listeners.get(event);
    if (eventListeners) {
      eventListeners.forEach((cb) => cb(data));
    }
    
    // Wildcard channel support (e.g. order_update:* matches order_update:123)
    this.listeners.forEach((listenersSet, channel) => {
      if (channel.includes('*')) {
        const pattern = new RegExp('^' + channel.replace(/\*/g, '.*') + '$');
        if (pattern.test(event)) {
          listenersSet.forEach((cb) => cb({ event, data }));
        }
      }
    });
  }

  connect() {
    console.log('[WebSocket Mock] Connected to local event bus.');
  }

  disconnect() {
    console.log('[WebSocket Mock] Disconnected from local event bus.');
  }
}

const mockSocketInstance = new MockSocketSimulator();

// ==========================================
// 2. REAL SOCKET.IO CLIENT (Production Backend)
// ==========================================

class RealSocketClient {
  private socket: Socket | null = null;
  private queuedListeners: Array<{ event: string; callback: SocketCallback }> = [];

  connect() {
    if (this.socket?.connected) return;

    console.log(`[WebSocket Real] Connecting to: ${Config.WS_URL}`);
    
    // Connect to live socket.io server
    this.socket = io(Config.WS_URL, {
      autoConnect: true,
      transports: ['websocket'],
      auth: (cb) => {
        // Pass JWT token for auth handshake on server
        const token = localStorage.getItem('dinesphere_jwt_token');
        cb({ token });
      }
    });

    this.socket.on('connect', () => {
      console.log('[WebSocket Real] Handshake completed successfully. Socket ID:', this.socket?.id);
      
      // Register any listeners that were registered before the socket finished connecting
      this.queuedListeners.forEach(({ event, callback }) => {
        this.socket?.on(event, callback);
      });
    });

    this.socket.on('disconnect', (reason) => {
      console.warn('[WebSocket Real] Connection lost. Reason:', reason);
    });

    this.socket.on('connect_error', (err) => {
      console.error('[WebSocket Real] Connection handshake error:', err.message);
    });
  }

  on(event: string, callback: SocketCallback) {
    // Map wildcard order_update:* to unified order status listener in production
    const targetEvent = event.includes('*') ? 'order_status_update' : event;

    if (this.socket) {
      this.socket.on(targetEvent, callback);
    } else {
      this.queuedListeners.push({ event: targetEvent, callback });
    }

    return () => this.off(targetEvent, callback);
  }

  off(event: string, callback: SocketCallback) {
    if (this.socket) {
      this.socket.off(event, callback);
    } else {
      this.queuedListeners = this.queuedListeners.filter(
        (l) => !(l.event === event && l.callback === callback)
      );
    }
  }

  emit(event: string, data: any) {
    if (this.socket) {
      this.socket.emit(event, data);
    } else {
      console.warn('[WebSocket Real] Cannot emit event, socket disconnected.', event);
    }
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.queuedListeners = [];
      console.log('[WebSocket Real] Connection closed.');
    }
  }
}

const realSocketInstance = new RealSocketClient();

// Export the active adapter
export const SocketService = Config.USE_MOCK ? mockSocketInstance : realSocketInstance;

// ==========================================
// 3. BACKGROUND ORDER AUTO-SIMULATION ENGINE (Mock Mode Only)
// ==========================================

interface ActiveSimulation {
  orderId: string;
  intervalId: number;
}
const activeSimulations = new Map<string, ActiveSimulation>();

const RESTAURANT_COORDS: Record<string, { lat: number; lng: number }> = {
  rest_1: { lat: 18.5665, lng: 73.9180 },
  rest_2: { lat: 18.5705, lng: 73.9095 },
  rest_3: { lat: 18.5640, lng: 73.9128 },
  rest_4: { lat: 18.5722, lng: 73.9200 },
};
const CUSTOMER_COORDS = { lat: 18.5679, lng: 73.9143 };

export function startOrderSimulation(order: Order) {
  // If in real production mode, order simulation runs on the backend, not in the client!
  if (!Config.USE_MOCK) return;
  
  if (activeSimulations.has(order.id)) return;

  let currentStatus = order.status;
  const restCoord = RESTAURANT_COORDS[order.restaurantId] || RESTAURANT_COORDS.rest_1;
  const custCoord = CUSTOMER_COORDS;

  let riderLat = restCoord.lat + 0.01;
  let riderLng = restCoord.lng + 0.01;
  let step = 0;

  const intervalId = window.setInterval(async () => {
    try {
      const ordersList = await ApiService.getOrders();
      const currentOrder = ordersList.find((o) => o.id === order.id);
      if (!currentOrder || currentOrder.status === 'Delivered' || currentOrder.status === 'Cancelled') {
        stopOrderSimulation(order.id);
        return;
      }
      currentStatus = currentOrder.status;

      if (currentStatus === 'Pending') {
        const updated = await ApiService.updateOrderStatus(order.id, 'Accepted');
        SocketService.emit(`order_update:${order.id}`, updated);
        SocketService.emit(`merchant_orders:${order.restaurantId}`, updated);
        sendNotification(order.customerId, 'Order Accepted', `Your order ${order.id} has been accepted by ${order.restaurantName}.`);
      } else if (currentStatus === 'Accepted') {
        const updated = await ApiService.updateOrderStatus(order.id, 'Preparing');
        SocketService.emit(`order_update:${order.id}`, updated);
        SocketService.emit(`merchant_orders:${order.restaurantId}`, updated);
        sendNotification(order.customerId, 'Preparing Food', `${order.restaurantName} is preparing your food.`);
      } else if (currentStatus === 'Preparing') {
        const riderInfo = {
          riderId: 'user_deliv_1',
          riderName: 'Sameer Yadav',
          riderLat,
          riderLng
        };
        const updated = await ApiService.updateOrderStatus(order.id, 'Courier Assigned', riderInfo);
        SocketService.emit(`order_update:${order.id}`, updated);
        SocketService.emit(`delivery_jobs`, updated);
        sendNotification(order.customerId, 'Courier Assigned', `Courier Sameer Yadav has been assigned to pick up your order.`);
      } else if (currentStatus === 'Courier Assigned') {
        step++;
        const ratio = Math.min(step / 4, 1);
        riderLat = (restCoord.lat + 0.01) * (1 - ratio) + restCoord.lat * ratio;
        riderLng = (restCoord.lng + 0.01) * (1 - ratio) + restCoord.lng * ratio;

        const riderInfo = { riderId: 'user_deliv_1', riderName: 'Sameer Yadav', riderLat, riderLng };
        const updated = await ApiService.updateOrderStatus(order.id, 'Courier Assigned', riderInfo);
        SocketService.emit(`order_update:${order.id}`, updated);

        if (ratio >= 1) {
          step = 0;
          const pickedUp = await ApiService.updateOrderStatus(order.id, 'Picked Up', riderInfo);
          SocketService.emit(`order_update:${order.id}`, pickedUp);
          sendNotification(order.customerId, 'Order Picked Up', `Sameer Yadav has picked up your order and is on the way.`);
        }
      } else if (currentStatus === 'Picked Up') {
        step++;
        const ratio = Math.min(step / 4, 1);
        riderLat = restCoord.lat * (1 - ratio) + custCoord.lat * ratio;
        riderLng = restCoord.lng * (1 - ratio) + custCoord.lng * ratio;

        const riderInfo = { riderId: 'user_deliv_1', riderName: 'Sameer Yadav', riderLat, riderLng };
        const updated = await ApiService.updateOrderStatus(order.id, 'Picked Up', riderInfo);
        SocketService.emit(`order_update:${order.id}`, updated);

        if (ratio >= 1) {
          const delivered = await ApiService.updateOrderStatus(order.id, 'Delivered', riderInfo);
          SocketService.emit(`order_update:${order.id}`, delivered);
          sendNotification(order.customerId, 'Order Delivered', `Your order ${order.id} has been delivered. Enjoy!`);

          const riders = await ApiService.getUsers();
          const rider = riders.find((r) => r.id === 'user_deliv_1');
          if (rider) {
            await ApiService.updateProfile('user_deliv_1', {
              earnings: (rider.earnings || 0) + order.deliveryFee + order.tip
            });
            SocketService.emit(`earnings_update`, { riderId: 'user_deliv_1' });
          }

          stopOrderSimulation(order.id);
        }
      }
    } catch (err) {
      console.error('Error simulating order progress:', err);
      stopOrderSimulation(order.id);
    }
  }, 5000);

  activeSimulations.set(order.id, { orderId: order.id, intervalId });
}

export function stopOrderSimulation(orderId: string) {
  const active = activeSimulations.get(orderId);
  if (active) {
    clearInterval(active.intervalId);
    activeSimulations.delete(orderId);
  }
}

async function sendNotification(userId: string, title: string, message: string) {
  const notif = {
    id: `not_${Date.now()}`,
    userId,
    role: 'customer' as const,
    title,
    message,
    date: new Date().toISOString(),
    read: false
  };
  SocketService.emit(`notification:${userId}`, notif);
}
