// DineSphere API Service
// Every call goes to the real backend (Express + MongoDB). There is no in-code data or
// mock sandbox — all users, restaurants, menus, reviews, events, orders, reservations and
// tickets live in the database and are read/written exclusively through these endpoints.

import { Http } from './httpClient';
import { AuthService } from './auth';
import {
  type User,
  type Restaurant,
  type MenuItem,
  type Order,
  type Reservation,
  type Review,
  type FoodEvent,
  type BookedTicket,
  type OrderStatus,
} from '../types';

interface AuthResponse {
  user: User;
  token: string;
}

// Local, data-free template used only if the AI suggestion endpoint is unavailable.
// This is generated text, not stored data.
function localReviewSuggestion(restaurantName: string, selectedItemNames: string[], rating: number): string {
  if (selectedItemNames.length === 0) {
    return (
      `Really enjoyed dining with ${restaurantName}! The atmosphere was great and the service was top notch. ` +
      (rating >= 4 ? 'Will definitely order again!' : 'Hoping for a slightly better experience next time.')
    );
  }
  const itemsStr = selectedItemNames.join(' and the ');
  return (
    `Had a fantastic experience ordering from ${restaurantName}! The ${itemsStr} were absolutely delicious and cooked to perfection. ` +
    (rating >= 4 ? 'Highly recommend!' : 'Decent overall.')
  );
}

export const ApiService = {
  login: async (email: string, password: string): Promise<User> => {
    const res = await Http.post<AuthResponse>('/auth/login', { email, password });
    AuthService.setToken(res.token);
    AuthService.setUser(res.user);
    return res.user;
  },

  register: async (name: string, email: string, password: string): Promise<User> => {
    const res = await Http.post<AuthResponse>('/auth/register', { name, email, password });
    AuthService.setToken(res.token);
    AuthService.setUser(res.user);
    return res.user;
  },

  updateProfile: async (userId: string, data: Partial<User> & { password?: string }): Promise<User> => {
    const user = await Http.put<User>(`/users/${userId}`, data);
    AuthService.setUser(user);
    return user;
  },

  getUsers: async (): Promise<User[]> => {
    return Http.get<User[]>('/users');
  },

  // The caller's own record — open to any authenticated user. Use this to refresh
  // the logged-in user (earnings, loyalty points, …); `getUsers` is admin-only and
  // 403s for everyone else.
  getMe: async (): Promise<User> => {
    return Http.get<User>('/auth/me');
  },

  toggleUserStatus: async (userId: string): Promise<User> => {
    return Http.post<User>(`/users/${userId}/toggle-status`);
  },

  getRestaurants: async (): Promise<Restaurant[]> => {
    // The backend discovery endpoint returns a paginated envelope { data, page, total, ... }
    // (it runs a $geoNear pipeline when coordinates are supplied). Unwrap it, while staying
    // tolerant of a plain array in case the endpoint shape changes.
    const res = await Http.get<{ data: Restaurant[] } | Restaurant[]>('/restaurants', {
      params: { limit: '50' },
    });
    return Array.isArray(res) ? res : res.data;
  },

  getRestaurantById: async (id: string): Promise<Restaurant> => {
    return Http.get<Restaurant>(`/restaurants/${id}`);
  },

  verifyRestaurant: async (id: string, verify: boolean): Promise<Restaurant> => {
    return Http.post<Restaurant>(`/restaurants/${id}/verify`, { verified: verify });
  },

  getMenuItems: async (restaurantId?: string): Promise<MenuItem[]> => {
    return Http.get<MenuItem[]>('/menu', { params: restaurantId ? { restaurantId } : undefined });
  },

  saveMenuItem: async (item: Omit<MenuItem, 'id'> & { id?: string }): Promise<MenuItem> => {
    if (item.id) {
      return Http.put<MenuItem>(`/menu/${item.id}`, item);
    } else {
      return Http.post<MenuItem>('/menu', item);
    }
  },

  toggleMenuItemAvailability: async (id: string): Promise<MenuItem> => {
    return Http.post<MenuItem>(`/menu/${id}/toggle-availability`);
  },

  getOrders: async (filter?: { customerId?: string; restaurantId?: string; riderId?: string }): Promise<Order[]> => {
    return Http.get<Order[]>('/orders', { params: filter });
  },

  placeOrder: async (orderData: Omit<Order, 'id' | 'status' | 'createdAt'>): Promise<Order> => {
    return Http.post<Order>('/orders', orderData);
  },

  updateOrderStatus: async (id: string, status: OrderStatus, riderInfo?: { riderId: string; riderName: string; riderLat: number; riderLng: number }): Promise<Order> => {
    return Http.post<Order>(`/orders/${id}/status`, { status, ...riderInfo });
  },

  getReservations: async (filter?: { customerId?: string; restaurantId?: string }): Promise<Reservation[]> => {
    return Http.get<Reservation[]>('/reservations', { params: filter });
  },

  bookReservation: async (resData: Omit<Reservation, 'id' | 'status'>): Promise<Reservation> => {
    return Http.post<Reservation>('/reservations', resData);
  },

  updateReservationStatus: async (id: string, status: 'Accepted' | 'Declined'): Promise<Reservation> => {
    return Http.post<Reservation>(`/reservations/${id}/status`, { status });
  },

  getEvents: async (): Promise<FoodEvent[]> => {
    return Http.get<FoodEvent[]>('/events');
  },

  bookEventTicket: async (eventId: string, customerId: string, quantity: number): Promise<BookedTicket> => {
    return Http.post<BookedTicket>(`/events/${eventId}/book`, { customerId, quantity });
  },

  getBookedTickets: async (customerId: string): Promise<BookedTicket[]> => {
    return Http.get<BookedTicket[]>('/tickets', { params: { customerId } });
  },

  getReviews: async (restaurantId?: string): Promise<Review[]> => {
    return Http.get<Review[]>('/reviews', { params: restaurantId ? { restaurantId } : undefined });
  },

  addReview: async (review: Omit<Review, 'id' | 'date'>): Promise<Review> => {
    return Http.post<Review>('/reviews', review);
  },

  getAIReviewSuggestion: async (restaurantName: string, selectedItemNames: string[], rating: number): Promise<string> => {
    // Hits the backend AI generator; falls back to a local template only if it's unreachable.
    try {
      const res = await Http.get<{ text: string }>('/ai/suggest-review', {
        params: {
          restaurantName,
          selectedItems: selectedItemNames.join(','),
          rating: String(rating),
        },
      });
      return res.text;
    } catch {
      return localReviewSuggestion(restaurantName, selectedItemNames, rating);
    }
  },
};

export type ApiServiceType = typeof ApiService;
