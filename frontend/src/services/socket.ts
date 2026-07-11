// WebSocket Service — thin adapter over the production socket.io-client.
// Real-time order/notification events are driven entirely by the backend; there is no
// client-side simulation or mock event bus.

import { Config } from './config';
import { io, type Socket } from 'socket.io-client';

type SocketCallback = (data: any) => void;

class RealSocketClient {
  private socket: Socket | null = null;
  private queuedListeners: Array<{ event: string; callback: SocketCallback }> = [];

  connect() {
    if (this.socket?.connected) return;

    console.log(`[WebSocket] Connecting to: ${Config.WS_URL}`);

    // Connect to live socket.io server
    this.socket = io(Config.WS_URL, {
      autoConnect: true,
      transports: ['websocket'],
      auth: (cb) => {
        // Pass JWT token for auth handshake on server
        const token = localStorage.getItem('dinesphere_jwt_token');
        cb({ token });
      },
    });

    this.socket.on('connect', () => {
      console.log('[WebSocket] Handshake completed successfully. Socket ID:', this.socket?.id);

      // Register any listeners that were registered before the socket finished connecting
      this.queuedListeners.forEach(({ event, callback }) => {
        this.socket?.on(event, callback);
      });
    });

    this.socket.on('disconnect', (reason) => {
      console.warn('[WebSocket] Connection lost. Reason:', reason);
    });

    this.socket.on('connect_error', (err) => {
      console.error('[WebSocket] Connection handshake error:', err.message);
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
      console.warn('[WebSocket] Cannot emit event, socket disconnected.', event);
    }
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.queuedListeners = [];
      console.log('[WebSocket] Connection closed.');
    }
  }
}

export const SocketService = new RealSocketClient();
