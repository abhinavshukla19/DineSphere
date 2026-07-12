// DineSphere Context Provider

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { type User, type Restaurant, type MenuItem, type Order, type Reservation, type Review, type FoodEvent, type BookedTicket, type Notification, type UserRole } from '../types';
import { ApiService } from '../services/api';
import { AuthService } from '../services/auth';
import { SocketService } from '../services/socket';
import { type Coordinate, DEFAULT_COORDINATE } from '../services/geolocation';

interface CartItem {
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
}

interface DineSphereContextType {
  currentUser: User | null;
  currentRole: UserRole;
  theme: 'light' | 'dark';
  userLocation: Coordinate;
  setUserLocation: (coords: Coordinate) => void;
  restaurants: Restaurant[];
  menuItems: MenuItem[];
  reviews: Review[];
  events: FoodEvent[];
  orders: Order[];
  reservations: Reservation[];
  notifications: Notification[];
  cartItems: CartItem[];
  cartRestaurantId: string | null;
  cartRestaurantName: string | null;
  bookedTickets: BookedTicket[];
  loading: boolean;
  error: string | null;
  
  // Auth Operations
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  switchRole: (role: UserRole) => void;
  toggleTheme: () => void;
  refreshLocation: () => Promise<void>;
  
  // Cart Operations
  addToCart: (item: MenuItem, restaurantName: string) => void;
  removeFromCart: (menuItemId: string) => void;
  updateCartQuantity: (menuItemId: string, quantity: number) => void;
  clearCart: () => void;
  
  // Checkout
  checkout: (address: string, tip: number) => Promise<Order>;
  
  // Customer Actions
  bookTable: (restaurantId: string, restaurantName: string, guestCount: number, date: string, timeSlot: string, specialRequest?: string) => Promise<void>;
  submitReview: (restaurantId: string, rating: number, text: string, image?: string, aiSuggested?: boolean) => Promise<void>;
  buyTickets: (eventId: string, quantity: number) => Promise<void>;
  
  // Merchant Actions
  updateMenu: (item: Omit<MenuItem, 'id'> & { id?: string }) => Promise<void>;
  toggleAvailability: (itemId: string) => Promise<void>;
  acceptOrder: (orderId: string) => Promise<void>;
  updateOrderProgress: (orderId: string, nextStatus: any) => Promise<void>;
  respondReservation: (resId: string, accept: boolean) => Promise<void>;
  
  // Delivery Actions
  acceptJob: (orderId: string) => Promise<void>;
  progressDelivery: (orderId: string, nextStatus: any) => Promise<void>;
  
  // Admin Actions
  verifyRestaurant: (restId: string, approve: boolean) => Promise<void>;
  toggleUserSuspension: (userId: string) => Promise<void>;

  clearError: () => void;
  markNotificationsRead: () => void;
  addToast: (title: string, message: string, type?: 'info' | 'success' | 'warning') => void;
  toasts: Toast[];
}

export interface Toast {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning';
}

const DineSphereContext = createContext<DineSphereContextType | undefined>(undefined);

export const DineSphereProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentRole, setCurrentRole] = useState<UserRole>('customer');
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');
  const [userLocation, setUserLocation] = useState<Coordinate>(DEFAULT_COORDINATE);

  // Data States
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [events, setEvents] = useState<FoodEvent[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [bookedTickets, setBookedTickets] = useState<BookedTicket[]>([]);

  // Cart States
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [cartRestaurantId, setCartRestaurantId] = useState<string | null>(null);
  const [cartRestaurantName, setCartRestaurantName] = useState<string | null>(null);
  
  // UI states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Toast Helper
  const addToast = useCallback((title: string, message: string, type: 'info' | 'success' | 'warning' = 'info') => {
    const id = `${Date.now()}_${Math.random()}`;
    setToasts((prev) => [...prev, { id, title, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const clearError = () => setError(null);

  // Initialize Theme, Role, and Location
  useEffect(() => {
    // Theme
    const storedTheme = localStorage.getItem('dinesphere_theme') as 'light' | 'dark';
    if (storedTheme) {
      setTheme(storedTheme);
    }
    
    // Role
    const storedRole = localStorage.getItem('dinesphere_role') as UserRole;
    if (storedRole) {
      setCurrentRole(storedRole);
    }
    
    // Delivery zone is fixed to Viman Nagar, Pune — device GPS is not used.
    setUserLocation(DEFAULT_COORDINATE);

    // Auto-login if previously logged in
    const storedUserObj = localStorage.getItem('dinesphere_user');
    if (storedUserObj) {
      try {
        const parsedUser = JSON.parse(storedUserObj) as User;
        setCurrentUser(parsedUser);
        setCurrentRole(parsedUser.role);
      } catch (e) {
        console.error('Failed to parse stored user', e);
      }
    }
  }, []);

  // Listen for unauthorized HTTP events (token expiration)
  useEffect(() => {
    const handleUnauthorized = () => {
      logout();
    };
    window.addEventListener('dinesphere_unauthorized', handleUnauthorized);
    return () => {
      window.removeEventListener('dinesphere_unauthorized', handleUnauthorized);
    };
  }, []);

  // Update HTML theme class when theme state changes
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.classList.remove('light');
    } else {
      root.classList.add('light');
      root.classList.remove('dark');
    }
  }, [theme]);

  // Load baseline DB records on mount & role switch.
  // Uses allSettled so that endpoints not yet implemented on the live backend
  // (reviews / events / reservations are Week 3-4 deliverables) degrade gracefully
  // to empty lists instead of blanking out the whole app.
  const fetchAllData = useCallback(async () => {
    const [rests, items, revs, evs, ords, resvs] = await Promise.allSettled([
      ApiService.getRestaurants(),
      ApiService.getMenuItems(),
      ApiService.getReviews(),
      ApiService.getEvents(),
      ApiService.getOrders(),
      ApiService.getReservations()
    ]);

    const settled = <T,>(result: PromiseSettledResult<T>, label: string, fallback: T): T => {
      if (result.status === 'fulfilled') return result.value;
      console.warn(`[data] Could not load ${label}:`, result.reason?.message ?? result.reason);
      return fallback;
    };

    setRestaurants(settled(rests, 'restaurants', []));
    setMenuItems(settled(items, 'menu items', []));
    setReviews(settled(revs, 'reviews', []));
    setEvents(settled(evs, 'events', []));
    setOrders(settled(ords, 'orders', []));
    setReservations(settled(resvs, 'reservations', []));
  }, []);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  // Load User tickets and notifications once logged in
  useEffect(() => {
    if (currentUser) {
      ApiService.getBookedTickets(currentUser.id).then(setBookedTickets);

      // Notifications arrive in real time from the backend over WebSockets — none are
      // hardcoded on the client.
      setNotifications([]);
    } else {
      setBookedTickets([]);
      setNotifications([]);
    }
  }, [currentUser]);

  // WebSocket Subscription Engine
  useEffect(() => {
    if (!currentUser) return;

    SocketService.connect();

    // Listen for order updates
    const unsubOrderUpdate = SocketService.on(`order_update:*`, ({ data }: { data: Order }) => {
      // Update orders list
      setOrders((prev) => {
        const index = prev.findIndex((o) => o.id === data.id);
        if (index === -1) return [data, ...prev];
        const newOrders = [...prev];
        newOrders[index] = data;
        return newOrders;
      });

      // Show toast if order belongs to current user
      if (data.customerId === currentUser.id) {
        addToast(
          `Order Status Update`,
          `Your order #${data.id} is now: ${data.status}`,
          data.status === 'Delivered' ? 'success' : 'info'
        );
      }
    });

    // Listen for merchant orders
    const unsubMerchantOrders = SocketService.on(`merchant_orders:${currentUser.restaurantId}`, (data: Order) => {
      setOrders((prev) => {
        const index = prev.findIndex((o) => o.id === data.id);
        if (index === -1) return [data, ...prev];
        const newOrders = [...prev];
        newOrders[index] = data;
        return newOrders;
      });
      
      if (data.status === 'Pending') {
        addToast('New Order Received!', `Order #${data.id} containing ${data.items.length} items.`, 'warning');
      }
    });

    // Listen for courier dispatcher jobs
    const unsubDeliveryJobs = SocketService.on(`delivery_jobs`, (data: Order) => {
      setOrders((prev) => {
        const index = prev.findIndex((o) => o.id === data.id);
        if (index === -1) return [data, ...prev];
        const newOrders = [...prev];
        newOrders[index] = data;
        return newOrders;
      });

      if (data.status === 'Preparing') {
        addToast('Delivery Job Available!', `Order ready for pickup from ${data.restaurantName}.`, 'info');
      }
    });

    // Listen for earnings updates for delivery riders
    const unsubEarnings = SocketService.on(`earnings_update`, async ({ riderId }) => {
      if (currentUser.id === riderId) {
        const users = await ApiService.getUsers();
        const updatedMe = users.find((u) => u.id === riderId);
        if (updatedMe) {
          setCurrentUser(updatedMe);
          localStorage.setItem('dinesphere_user', JSON.stringify(updatedMe));
          addToast('Earnings Dispatched!', 'Delivery payout added to your wallet.', 'success');
        }
      }
    });

    // Listen for live notifications
    const unsubNotifs = SocketService.on(`notification:${currentUser.id}`, (data: Notification) => {
      setNotifications((prev) => [data, ...prev]);
      addToast(data.title, data.message, 'info');
    });

    return () => {
      unsubOrderUpdate();
      unsubMerchantOrders();
      unsubDeliveryJobs();
      unsubEarnings();
      unsubNotifs();
      SocketService.disconnect();
    };
  }, [currentUser, addToast]);

  // Auth Operations — credential-based; the account's role comes back from the server.
  const login = async (email: string, password: string) => {
    setLoading(true);
    setError(null);
    try {
      const userObj = await ApiService.login(email, password);
      setCurrentUser(userObj);
      setCurrentRole(userObj.role);
      localStorage.setItem('dinesphere_user', JSON.stringify(userObj));
      localStorage.setItem('dinesphere_role', userObj.role);
      addToast('Login Successful', `Welcome back, ${userObj.name}!`, 'success');
    } catch (err: any) {
      setError(err.message || 'Login failed');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const register = async (name: string, email: string, password: string) => {
    setLoading(true);
    setError(null);
    try {
      const userObj = await ApiService.register(name, email, password);
      setCurrentUser(userObj);
      setCurrentRole(userObj.role);
      localStorage.setItem('dinesphere_user', JSON.stringify(userObj));
      localStorage.setItem('dinesphere_role', userObj.role);
      addToast('Account Created', `Welcome to DineSphere, ${userObj.name}!`, 'success');
      fetchAllData();
    } catch (err: any) {
      setError(err.message || 'Registration failed');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setCurrentUser(null);
    AuthService.clearSession();
    addToast('Logged Out', 'You have been successfully logged out.', 'info');
  };

  const switchRole = (role: UserRole) => {
    setCurrentRole(role);
    localStorage.setItem('dinesphere_role', role);
    addToast('Role Swapped', `Now viewing as: ${role.toUpperCase()}`, 'info');
  };

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    localStorage.setItem('dinesphere_theme', nextTheme);
  };

  const refreshLocation = async () => {
    // GPS is disabled — reset to the fixed Viman Nagar, Pune delivery zone.
    setUserLocation(DEFAULT_COORDINATE);
    addToast('Location Set', 'Delivery zone set to Viman Nagar, Pune.', 'success');
  };

  // Cart Operations
  const addToCart = (item: MenuItem, restaurantName: string) => {
    if (cartRestaurantId && cartRestaurantId !== item.restaurantId) {
      // Cart contains items from another restaurant
      addToast(
        'Single Restaurant Restriction',
        `You cannot add items from ${restaurantName} while your cart contains items from ${cartRestaurantName}. Clear your cart first.`,
        'warning'
      );
      setError(`Your cart contains items from "${cartRestaurantName}". You can only order from one restaurant at a time.`);
      return;
    }

    setError(null);
    setCartRestaurantId(item.restaurantId);
    setCartRestaurantName(restaurantName);
    
    setCartItems((prev) => {
      const exists = prev.find((i) => i.menuItemId === item.id);
      if (exists) {
        return prev.map((i) => (i.menuItemId === item.id ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [...prev, { menuItemId: item.id, name: item.name, price: item.price, quantity: 1 }];
    });

    addToast('Added to Cart', `${item.name} added.`, 'success');
  };

  const removeFromCart = (menuItemId: string) => {
    setCartItems((prev) => {
      const updated = prev.filter((i) => i.menuItemId !== menuItemId);
      if (updated.length === 0) {
        setCartRestaurantId(null);
        setCartRestaurantName(null);
      }
      return updated;
    });
  };

  const updateCartQuantity = (menuItemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(menuItemId);
      return;
    }
    setCartItems((prev) => prev.map((i) => (i.menuItemId === menuItemId ? { ...i, quantity } : i)));
  };

  const clearCart = () => {
    setCartItems([]);
    setCartRestaurantId(null);
    setCartRestaurantName(null);
    setError(null);
    addToast('Cart Cleared', 'All items removed.', 'info');
  };

  // Checkout
  const checkout = async (address: string, tip: number) => {
    if (!currentUser) throw new Error('Must be logged in to order.');
    if (cartItems.length === 0) throw new Error('Cart is empty.');
    if (!cartRestaurantId || !cartRestaurantName) throw new Error('Invalid cart restaurant reference.');
    
    setLoading(true);
    try {
      const itemSubtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
      const deliveryFee = 49;
      const total = Number((itemSubtotal + deliveryFee + tip).toFixed(2));
      
      const newOrder = await ApiService.placeOrder({
        customerId: currentUser.id,
        customerName: currentUser.name,
        restaurantId: cartRestaurantId,
        restaurantName: cartRestaurantName,
        items: cartItems,
        total,
        deliveryFee,
        tip,
        address
      });
      
      // Clear Cart
      setCartItems([]);
      setCartRestaurantId(null);
      setCartRestaurantName(null);
      
      // Refresh Orders
      const freshOrders = await ApiService.getOrders();
      setOrders(freshOrders);
      
      addToast('Order Placed Successfully!', `Order #${newOrder.id} is pending verification.`, 'success');

      // The backend drives the order lifecycle (merchant accepts → courier delivers) and
      // broadcasts each status change over WebSockets; the client no longer simulates it.
      SocketService.emit(`merchant_orders:${newOrder.restaurantId}`, newOrder);
      
      return newOrder;
    } catch (err: any) {
      setError(err.message || 'Checkout failed');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Customer Actions
  const bookTable = async (restaurantId: string, restaurantName: string, guestCount: number, date: string, timeSlot: string, specialRequest?: string) => {
    if (!currentUser) throw new Error('Must be logged in to reserve.');
    setLoading(true);
    try {
      const res = await ApiService.bookReservation({
        customerId: currentUser.id,
        customerName: currentUser.name,
        restaurantId,
        restaurantName,
        guestCount,
        date,
        timeSlot,
        specialRequest
      });

      // Refresh
      const freshRes = await ApiService.getReservations();
      setReservations(freshRes);
      addToast('Table Requested', `Reservation requested at ${restaurantName} for ${guestCount} guests.`, 'success');

      // Notify Merchant via sockets
      SocketService.emit(`merchant_reservations:${restaurantId}`, res);
    } catch (err: any) {
      addToast('Booking Failed', err.message, 'warning');
    } finally {
      setLoading(false);
    }
  };

  const submitReview = async (restaurantId: string, rating: number, text: string, image?: string, aiSuggested?: boolean) => {
    if (!currentUser) throw new Error('Must be logged in to review.');
    setLoading(true);
    try {
      await ApiService.addReview({
        restaurantId,
        userId: currentUser.id,
        userName: currentUser.name,
        rating,
        text,
        image,
        aiSuggested
      });

      // Refresh Data
      const [freshReviews, freshRests] = await Promise.all([
        ApiService.getReviews(),
        ApiService.getRestaurants()
      ]);
      setReviews(freshReviews);
      setRestaurants(freshRests);

      addToast('Review Submitted', 'Thank you for your feedback! Loyalty points awarded.', 'success');
      
      // Update local loyalty points
      const updatedUserObj = { ...currentUser, loyaltyPoints: (currentUser.loyaltyPoints || 0) + 15 };
      setCurrentUser(updatedUserObj);
      localStorage.setItem('dinesphere_user', JSON.stringify(updatedUserObj));
    } catch (err: any) {
      addToast('Failed to review', err.message, 'warning');
    } finally {
      setLoading(false);
    }
  };

  const buyTickets = async (eventId: string, quantity: number) => {
    if (!currentUser) throw new Error('Must be logged in to book events.');
    setLoading(true);
    try {
      await ApiService.bookEventTicket(eventId, currentUser.id, quantity);
      
      // Refresh Data
      const [freshEvents, freshTickets] = await Promise.all([
        ApiService.getEvents(),
        ApiService.getBookedTickets(currentUser.id)
      ]);
      setEvents(freshEvents);
      setBookedTickets(freshTickets);
      
      // Refresh user loyalty points
      const usersList = await ApiService.getUsers();
      const updatedMe = usersList.find(u => u.id === currentUser.id);
      if (updatedMe) {
        setCurrentUser(updatedMe);
        localStorage.setItem('dinesphere_user', JSON.stringify(updatedMe));
      }

      addToast('Tickets Purchased!', `Successfully booked ${quantity} ticket(s).`, 'success');
    } catch (err: any) {
      addToast('Booking failed', err.message, 'warning');
    } finally {
      setLoading(false);
    }
  };

  // Merchant Actions
  const updateMenu = async (item: Omit<MenuItem, 'id'> & { id?: string }) => {
    setLoading(true);
    try {
      await ApiService.saveMenuItem(item);
      const freshItems = await ApiService.getMenuItems();
      setMenuItems(freshItems);
      addToast('Menu Updated', 'Menu item saved successfully.', 'success');
    } catch (err: any) {
      addToast('Save Failed', err.message, 'warning');
    } finally {
      setLoading(false);
    }
  };

  const toggleAvailability = async (itemId: string) => {
    try {
      await ApiService.toggleMenuItemAvailability(itemId);
      const freshItems = await ApiService.getMenuItems();
      setMenuItems(freshItems);
      addToast('Availability Toggled', 'Stock state updated.', 'success');
    } catch (err: any) {
      addToast('Toggle Failed', err.message, 'warning');
    }
  };

  const acceptOrder = async (orderId: string) => {
    try {
      const updated = await ApiService.updateOrderStatus(orderId, 'Accepted');
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      addToast('Order Accepted', 'Preparing order now.', 'success');
      
      // Broadcast WebSocket
      SocketService.emit(`order_update:${orderId}`, updated);
    } catch (err: any) {
      addToast('Error', err.message, 'warning');
    }
  };

  const updateOrderProgress = async (orderId: string, nextStatus: any) => {
    try {
      const updated = await ApiService.updateOrderStatus(orderId, nextStatus);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      addToast('Order Updated', `Order set to: ${nextStatus}`, 'success');
      
      // Broadcast WebSocket
      SocketService.emit(`order_update:${orderId}`, updated);
      if (nextStatus === 'Preparing') {
        // Dispatch job to delivery
        SocketService.emit(`delivery_jobs`, updated);
      }
    } catch (err: any) {
      addToast('Error', err.message, 'warning');
    }
  };

  const respondReservation = async (resId: string, accept: boolean) => {
    try {
      const updated = await ApiService.updateReservationStatus(resId, accept ? 'Accepted' : 'Declined');
      setReservations((prev) => prev.map((r) => (r.id === resId ? updated : r)));
      addToast(accept ? 'Booking Accepted' : 'Booking Declined', 'Customer has been notified.', 'info');
      
      // Notify customer
      SocketService.emit(`notification:${updated.customerId}`, {
        id: `res_not_${Date.now()}`,
        userId: updated.customerId,
        role: 'customer',
        title: `Reservation ${accept ? 'Accepted' : 'Declined'}`,
        message: `Your booking request at ${updated.restaurantName} has been ${accept ? 'confirmed' : 'declined'}.`,
        date: new Date().toISOString(),
        read: false
      });
    } catch (err: any) {
      addToast('Error', err.message, 'warning');
    }
  };

  // Delivery Actions
  const acceptJob = async (orderId: string) => {
    if (!currentUser) return;
    try {
      const riderInfo = {
        riderId: currentUser.id,
        riderName: currentUser.name,
        riderLat: userLocation.lat,
        riderLng: userLocation.lng
      };
      const updated = await ApiService.updateOrderStatus(orderId, 'Courier Assigned', riderInfo);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      addToast('Job Assigned', 'Head to restaurant for pickup.', 'success');
      
      // Broadcast
      SocketService.emit(`order_update:${orderId}`, updated);
    } catch (err: any) {
      addToast('Error', err.message, 'warning');
    }
  };

  const progressDelivery = async (orderId: string, nextStatus: any) => {
    if (!currentUser) return;
    try {
      const riders = await ApiService.getUsers();
      const currentMe = riders.find((u) => u.id === currentUser.id);

      const order = orders.find((o) => o.id === orderId);
      const riderInfo = {
        riderId: currentUser.id,
        riderName: currentUser.name,
        riderLat: nextStatus === 'Delivered' ? userLocation.lat : order?.riderLat || userLocation.lat,
        riderLng: nextStatus === 'Delivered' ? userLocation.lng : order?.riderLng || userLocation.lng
      };

      const updated = await ApiService.updateOrderStatus(orderId, nextStatus, riderInfo);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      addToast('Delivery Status Updated', `Status: ${nextStatus}`, 'success');
      
      // Broadcast
      SocketService.emit(`order_update:${orderId}`, updated);

      if (nextStatus === 'Delivered' && order) {
        // Update earnings
        await ApiService.updateProfile(currentUser.id, {
          earnings: (currentMe?.earnings || 0) + order.deliveryFee + order.tip
        });
        const updatedMe = { ...currentUser, earnings: (currentMe?.earnings || 0) + order.deliveryFee + order.tip };
        setCurrentUser(updatedMe);
        localStorage.setItem('dinesphere_user', JSON.stringify(updatedMe));
        
        // Notify Customer
        SocketService.emit(`notification:${order.customerId}`, {
          id: `del_not_${Date.now()}`,
          userId: order.customerId,
          role: 'customer',
          title: `Order Delivered!`,
          message: `Your food from ${order.restaurantName} was delivered successfully. Enjoy!`,
          date: new Date().toISOString(),
          read: false
        });
      }
    } catch (err: any) {
      addToast('Error', err.message, 'warning');
    }
  };

  // Admin Actions
  const verifyRestaurant = async (restId: string, approve: boolean) => {
    try {
      await ApiService.verifyRestaurant(restId, approve);
      const freshRests = await ApiService.getRestaurants();
      setRestaurants(freshRests);
      addToast(approve ? 'Restaurant Verified' : 'Restaurant Denied', 'Verification state updated.', 'info');
    } catch (err: any) {
      addToast('Error', err.message, 'warning');
    }
  };

  const toggleUserSuspension = async (userId: string) => {
    try {
      const updated = await ApiService.toggleUserStatus(userId);
      // Refresh User data in UI if we list them
      addToast('User Audit Status Toggled', `${updated.name} status is now: ${updated.status.toUpperCase()}`, 'info');
      
      // Force logout suspended user if they match logged in user
      if (currentUser?.id === userId && updated.status === 'suspended') {
        logout();
      }
    } catch (err: any) {
      addToast('Error', err.message, 'warning');
    }
  };

  // Mark every notification as read (called when the notifications panel is opened).
  const markNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => (n.read ? n : { ...n, read: true })));
  };

  return (
    <DineSphereContext.Provider
      value={{
        currentUser,
        currentRole,
        theme,
        userLocation,
        setUserLocation,
        restaurants,
        menuItems,
        reviews,
        events,
        orders,
        reservations,
        notifications,
        cartItems,
        cartRestaurantId,
        cartRestaurantName,
        bookedTickets,
        loading,
        error,
        
        login,
        register,
        logout,
        switchRole,
        toggleTheme,
        refreshLocation,
        
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        
        checkout,
        bookTable,
        submitReview,
        buyTickets,
        
        updateMenu,
        toggleAvailability,
        acceptOrder,
        updateOrderProgress,
        respondReservation,
        
        acceptJob,
        progressDelivery,
        
        verifyRestaurant,
        toggleUserSuspension,
        
        clearError,
        markNotificationsRead,
        addToast,
        toasts
      }}
    >
      {children}
    </DineSphereContext.Provider>
  );
};

export const useDineSphere = () => {
  const context = useContext(DineSphereContext);
  if (context === undefined) {
    throw new Error('useDineSphere must be used within a DineSphereProvider');
  }
  return context;
};
