// DineSphere Unified API Dispatcher
// Routes calls to MockApiService (local in-memory sandbox) or RealApiService (production backend endpoints)

import { Config } from './config';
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
  type UserRole,
  initialUsers,
  initialRestaurants,
  initialMenuItems,
  initialReviews,
  initialEvents
} from '../mock/demoData';

// ==========================================
// 1. MOCK API SERVICE (In-Memory Database Sandbox)
// ==========================================

let dbUsers: User[] = [...initialUsers];
let dbRestaurants: Restaurant[] = [...initialRestaurants];
let dbMenuItems: MenuItem[] = [...initialMenuItems];
let dbReviews: Review[] = [...initialReviews];
let dbEvents: FoodEvent[] = [...initialEvents];
let dbOrders: Order[] = [];
let dbReservations: Reservation[] = [];
let dbBookedTickets: BookedTicket[] = [];

const delay = (ms: number = 200) => new Promise((resolve) => setTimeout(resolve, ms));

const MockApiService = {
  login: async (email: string, role: UserRole): Promise<User> => {
    await delay(300);
    const user = dbUsers.find((u) => u.email.toLowerCase() === email.toLowerCase() && u.role === role);
    if (!user) {
      throw new Error('User not found. Use one of the demo credentials.');
    }
    if (user.status === 'suspended') {
      throw new Error('This account has been suspended by the administrator.');
    }
    // Simulate JWT token write
    AuthService.setToken(`mock_jwt_token_for_${user.id}`);
    AuthService.setUser(user);
    return { ...user };
  },

  register: async (name: string, email: string, role: UserRole, restaurantName?: string): Promise<User> => {
    await delay(400);
    const exists = dbUsers.some((u) => u.email.toLowerCase() === email.toLowerCase());
    if (exists) {
      throw new Error('Email already registered.');
    }

    const newUser: User = {
      id: `user_${Date.now()}`,
      name,
      email,
      role,
      status: 'active',
      loyaltyPoints: role === 'customer' ? 100 : undefined,
      earnings: role === 'delivery' ? 0 : undefined,
    };

    if (role === 'merchant' && restaurantName) {
      const newRestId = `rest_${Date.now()}`;
      const newRest: Restaurant = {
        id: newRestId,
        name: restaurantName,
        lat: 18.5679 + (Math.random() - 0.5) * 0.02,
        lng: 73.9143 + (Math.random() - 0.5) * 0.02,
        image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=600',
        cuisines: ['Continental', 'Fast Food'],
        rating: 4.0,
        address: 'Nyati Empire, Viman Nagar, Pune',
        verified: false,
        ownerId: newUser.id,
      };
      dbRestaurants.push(newRest);
      newUser.restaurantId = newRestId;
    }

    dbUsers.push(newUser);
    AuthService.setToken(`mock_jwt_token_for_${newUser.id}`);
    AuthService.setUser(newUser);
    return { ...newUser };
  },

  updateProfile: async (userId: string, data: Partial<User>): Promise<User> => {
    await delay(200);
    const index = dbUsers.findIndex((u) => u.id === userId);
    if (index === -1) throw new Error('User not found');
    dbUsers[index] = { ...dbUsers[index], ...data };
    AuthService.setUser(dbUsers[index]);
    return { ...dbUsers[index] };
  },

  getUsers: async (): Promise<User[]> => {
    await delay(150);
    return [...dbUsers];
  },

  toggleUserStatus: async (userId: string): Promise<User> => {
    await delay(200);
    const index = dbUsers.findIndex((u) => u.id === userId);
    if (index === -1) throw new Error('User not found');
    const newStatus = dbUsers[index].status === 'active' ? 'suspended' : 'active';
    dbUsers[index] = { ...dbUsers[index], status: newStatus };
    return { ...dbUsers[index] };
  },

  getRestaurants: async (): Promise<Restaurant[]> => {
    await delay(150);
    return [...dbRestaurants];
  },

  getRestaurantById: async (id: string): Promise<Restaurant> => {
    await delay(100);
    const rest = dbRestaurants.find((r) => r.id === id);
    if (!rest) throw new Error('Restaurant not found');
    return { ...rest };
  },

  verifyRestaurant: async (id: string, verify: boolean): Promise<Restaurant> => {
    await delay(250);
    const index = dbRestaurants.findIndex((r) => r.id === id);
    if (index === -1) throw new Error('Restaurant not found');
    dbRestaurants[index] = { ...dbRestaurants[index], verified: verify };
    return { ...dbRestaurants[index] };
  },

  getMenuItems: async (restaurantId?: string): Promise<MenuItem[]> => {
    await delay(150);
    if (restaurantId) {
      return dbMenuItems.filter((item) => item.restaurantId === restaurantId);
    }
    return [...dbMenuItems];
  },

  saveMenuItem: async (item: Omit<MenuItem, 'id'> & { id?: string }): Promise<MenuItem> => {
    await delay(250);
    if (item.id) {
      const index = dbMenuItems.findIndex((i) => i.id === item.id);
      if (index === -1) throw new Error('Menu item not found');
      dbMenuItems[index] = { ...dbMenuItems[index], ...item } as MenuItem;
      return dbMenuItems[index];
    } else {
      const newItem: MenuItem = {
        ...item,
        id: `menu_${Date.now()}`
      } as MenuItem;
      dbMenuItems.push(newItem);
      return newItem;
    }
  },

  toggleMenuItemAvailability: async (id: string): Promise<MenuItem> => {
    await delay(100);
    const index = dbMenuItems.findIndex((i) => i.id === id);
    if (index === -1) throw new Error('Menu item not found');
    dbMenuItems[index] = { ...dbMenuItems[index], available: !dbMenuItems[index].available };
    return { ...dbMenuItems[index] };
  },

  getOrders: async (filter?: { customerId?: string; restaurantId?: string; riderId?: string }): Promise<Order[]> => {
    await delay(150);
    let orders = [...dbOrders];
    if (filter) {
      if (filter.customerId) orders = orders.filter((o) => o.customerId === filter.customerId);
      if (filter.restaurantId) orders = orders.filter((o) => o.restaurantId === filter.restaurantId);
      if (filter.riderId) orders = orders.filter((o) => o.riderId === filter.riderId);
    }
    return orders;
  },

  placeOrder: async (orderData: Omit<Order, 'id' | 'status' | 'createdAt'>): Promise<Order> => {
    await delay(300);
    const newOrder: Order = {
      ...orderData,
      id: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
      status: 'Pending',
      createdAt: new Date().toISOString()
    };
    dbOrders.push(newOrder);

    const userIndex = dbUsers.findIndex((u) => u.id === orderData.customerId);
    if (userIndex !== -1 && dbUsers[userIndex].loyaltyPoints !== undefined) {
      dbUsers[userIndex].loyaltyPoints = (dbUsers[userIndex].loyaltyPoints || 0) + Math.floor(orderData.total * 0.1);
      AuthService.setUser(dbUsers[userIndex]);
    }

    return newOrder;
  },

  updateOrderStatus: async (id: string, status: OrderStatus, riderInfo?: { riderId: string; riderName: string; riderLat: number; riderLng: number }): Promise<Order> => {
    await delay(200);
    const index = dbOrders.findIndex((o) => o.id === id);
    if (index === -1) throw new Error('Order not found');

    dbOrders[index] = {
      ...dbOrders[index],
      status,
      ...(riderInfo || {})
    };
    return dbOrders[index];
  },

  getReservations: async (filter?: { customerId?: string; restaurantId?: string }): Promise<Reservation[]> => {
    await delay(150);
    let res = [...dbReservations];
    if (filter) {
      if (filter.customerId) res = res.filter((r) => r.customerId === filter.customerId);
      if (filter.restaurantId) res = res.filter((r) => r.restaurantId === filter.restaurantId);
    }
    return res;
  },

  bookReservation: async (resData: Omit<Reservation, 'id' | 'status'>): Promise<Reservation> => {
    await delay(250);
    const newRes: Reservation = {
      ...resData,
      id: `RES-${Math.floor(1000 + Math.random() * 9000)}`,
      status: 'Pending'
    };
    dbReservations.push(newRes);
    return newRes;
  },

  updateReservationStatus: async (id: string, status: 'Accepted' | 'Declined'): Promise<Reservation> => {
    await delay(200);
    const index = dbReservations.findIndex((r) => r.id === id);
    if (index === -1) throw new Error('Reservation not found');
    dbReservations[index] = { ...dbReservations[index], status };
    return dbReservations[index];
  },

  getEvents: async (): Promise<FoodEvent[]> => {
    await delay(150);
    return [...dbEvents];
  },

  bookEventTicket: async (eventId: string, customerId: string, quantity: number): Promise<BookedTicket> => {
    await delay(350);
    const eventIndex = dbEvents.findIndex((e) => e.id === eventId);
    if (eventIndex === -1) throw new Error('Event not found');
    if (dbEvents[eventIndex].availableTickets < quantity) {
      throw new Error('Not enough tickets available');
    }

    dbEvents[eventIndex].availableTickets -= quantity;

    const user = dbUsers.find((u) => u.id === customerId);
    const totalPaid = dbEvents[eventIndex].price * quantity;

    const newTicket: BookedTicket = {
      id: `TCK-${Math.floor(100000 + Math.random() * 900000)}`,
      eventId,
      eventTitle: dbEvents[eventIndex].title,
      restaurantName: dbEvents[eventIndex].restaurantName,
      quantity,
      totalPaid,
      date: dbEvents[eventIndex].date,
      customerName: user ? user.name : 'Valued Customer'
    };

    dbBookedTickets.push(newTicket);

    if (user && user.loyaltyPoints !== undefined) {
      const userIndex = dbUsers.findIndex((u) => u.id === customerId);
      dbUsers[userIndex].loyaltyPoints = (dbUsers[userIndex].loyaltyPoints || 0) + Math.floor(totalPaid * 0.15);
      AuthService.setUser(dbUsers[userIndex]);
    }

    return newTicket;
  },

  getBookedTickets: async (customerId: string): Promise<BookedTicket[]> => {
    await delay(150);
    return dbBookedTickets.filter((t) => t.customerName === dbUsers.find((u) => u.id === customerId)?.name);
  },

  getReviews: async (restaurantId?: string): Promise<Review[]> => {
    await delay(150);
    if (restaurantId) {
      return dbReviews.filter((r) => r.restaurantId === restaurantId);
    }
    return [...dbReviews];
  },

  addReview: async (review: Omit<Review, 'id' | 'date'>): Promise<Review> => {
    await delay(250);
    const newReview: Review = {
      ...review,
      id: `rev_${Date.now()}`,
      date: new Date().toISOString().split('T')[0]
    };
    dbReviews.push(newReview);

    const restReviews = dbReviews.filter((r) => r.restaurantId === review.restaurantId);
    const avgRating = restReviews.reduce((sum, r) => sum + r.rating, 0) / restReviews.length;
    const restIndex = dbRestaurants.findIndex((r) => r.id === review.restaurantId);
    if (restIndex !== -1) {
      dbRestaurants[restIndex].rating = Number(avgRating.toFixed(1));
    }

    return newReview;
  },

  getAIReviewSuggestion: async (restaurantName: string, selectedItemNames: string[], rating: number): Promise<string> => {
    await delay(500);
    if (selectedItemNames.length === 0) {
      return `Really enjoyed dining with ${restaurantName}! The atmosphere was great and the service was top notch. ${rating >= 4 ? 'Will definitely order again!' : 'Hoping for a slightly better experience next time.'}`;
    }
    const itemsStr = selectedItemNames.join(' and the ');
    return `Had a fantastic experience ordering from ${restaurantName}! The ${itemsStr} were absolutely delicious and cooked to perfection. ${rating >= 4 ? 'Highly recommend!' : 'Decent overall.'}`;
  }
};

// ==========================================
// 2. REAL API SERVICE (Hit Real Production Server Endpoints)
// ==========================================

interface AuthResponse {
  user: User;
  token: string;
}

const RealApiService = {
  login: async (email: string, role: UserRole): Promise<User> => {
    const res = await Http.post<AuthResponse>('/auth/login', { email, role });
    AuthService.setToken(res.token);
    AuthService.setUser(res.user);
    return res.user;
  },

  register: async (name: string, email: string, role: UserRole, restaurantName?: string): Promise<User> => {
    const res = await Http.post<AuthResponse>('/auth/register', { name, email, role, restaurantName });
    AuthService.setToken(res.token);
    AuthService.setUser(res.user);
    return res.user;
  },

  updateProfile: async (userId: string, data: Partial<User>): Promise<User> => {
    const user = await Http.put<User>(`/users/${userId}`, data);
    AuthService.setUser(user);
    return user;
  },

  getUsers: async (): Promise<User[]> => {
    return Http.get<User[]>('/users');
  },

  toggleUserStatus: async (userId: string): Promise<User> => {
    return Http.post<User>(`/users/${userId}/toggle-status`);
  },

  getRestaurants: async (): Promise<Restaurant[]> => {
    // The backend discovery endpoint returns a paginated envelope { data, page, total, ... }
    // (it runs a $geoNear pipeline when coordinates are supplied). Unwrap it, while staying
    // tolerant of a plain array in case the endpoint shape changes.
    const res = await Http.get<{ data: Restaurant[] } | Restaurant[]>('/restaurants', {
      params: { limit: '50' }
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
    // Hits Express AI model generator on the backend
    try {
      const res = await Http.get<{ text: string }>('/ai/suggest-review', {
        params: {
          restaurantName,
          selectedItems: selectedItemNames.join(','),
          rating: String(rating)
        }
      });
      return res.text;
    } catch {
      // Fallback if AI server endpoint fails or is in dev phase
      return MockApiService.getAIReviewSuggestion(restaurantName, selectedItemNames, rating);
    }
  }
};

// ==========================================
// 3. EXPORT CORRESPONDING IMPLEMENTATION
// ==========================================

export const ApiService = Config.USE_MOCK ? MockApiService : RealApiService;
export type ApiServiceType = typeof MockApiService;
