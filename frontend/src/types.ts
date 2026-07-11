// DineSphere shared type definitions.
// Data lives in MongoDB and is served exclusively through the REST API — there is no
// in-code seed data. These are the shapes the API returns / accepts.

export type UserRole = 'customer' | 'merchant' | 'delivery' | 'admin';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatar?: string;
  phone?: string;
  loyaltyPoints?: number;
  restaurantId?: string; // For merchant
  earnings?: number; // For delivery
  status: 'active' | 'suspended';
}

export interface Restaurant {
  id: string;
  name: string;
  lat: number;
  lng: number;
  image: string;
  cuisines: string[];
  rating: number;
  address: string;
  verified: boolean;
  ownerId: string;
}

export interface MenuItem {
  id: string;
  restaurantId: string;
  name: string;
  price: number;
  description: string;
  image: string;
  category: string;
  available: boolean;
}

export type OrderStatus =
  | 'Pending'
  | 'Accepted'
  | 'Preparing'
  | 'Courier Assigned'
  | 'Picked Up'
  | 'Delivered'
  | 'Cancelled';

export interface OrderItem {
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  customerId: string;
  customerName: string;
  restaurantId: string;
  restaurantName: string;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  deliveryFee: number;
  tip: number;
  address: string;
  createdAt: string;
  riderId?: string;
  riderName?: string;
  riderLat?: number;
  riderLng?: number;
}

export interface Reservation {
  id: string;
  customerId: string;
  customerName: string;
  restaurantId: string;
  restaurantName: string;
  guestCount: number;
  date: string;
  timeSlot: string;
  status: 'Pending' | 'Accepted' | 'Declined';
  specialRequest?: string;
}

export interface Review {
  id: string;
  restaurantId: string;
  userId: string;
  userName: string;
  rating: number;
  text: string;
  image?: string;
  date: string;
  aiSuggested?: boolean;
}

export interface FoodEvent {
  id: string;
  title: string;
  restaurantId: string;
  restaurantName: string;
  date: string;
  description: string;
  price: number;
  image: string;
  availableTickets: number;
}

export interface Notification {
  id: string;
  userId: string;
  role: UserRole;
  title: string;
  message: string;
  date: string;
  read: boolean;
}

export interface BookedTicket {
  id: string;
  eventId: string;
  eventTitle: string;
  restaurantName: string;
  quantity: number;
  totalPaid: number;
  date: string;
  customerName: string;
}
