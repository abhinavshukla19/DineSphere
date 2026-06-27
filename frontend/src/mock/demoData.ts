// DineSphere Demo Data & Type Definitions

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

// Initial Users
export const initialUsers: User[] = [
  {
    id: 'user_cust_1',
    email: 'alex@dinesphere.com',
    name: 'Aarav Kulkarni',
    role: 'customer',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
    phone: '+1 555-0199',
    loyaltyPoints: 340,
    status: 'active',
  },
  {
    id: 'user_merch_1',
    email: 'sushi_owner@dinesphere.com',
    name: 'Master Chef Kenji',
    role: 'merchant',
    avatar: 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?w=150',
    phone: '+1 555-0234',
    restaurantId: 'rest_1',
    status: 'active',
  },
  {
    id: 'user_merch_2',
    email: 'pizza_owner@dinesphere.com',
    name: 'Luigi Rossi',
    role: 'merchant',
    avatar: 'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=150',
    phone: '+1 555-0789',
    restaurantId: 'rest_2',
    status: 'active',
  },
  {
    id: 'user_deliv_1',
    email: 'rider_sam@dinesphere.com',
    name: 'Sameer Yadav',
    role: 'delivery',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
    phone: '+1 555-0909',
    earnings: 1245,
    status: 'active',
  },
  {
    id: 'user_admin',
    email: 'admin@dinesphere.com',
    name: 'Priya Nair',
    role: 'admin',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150',
    phone: '+1 555-0000',
    status: 'active',
  }
];

// Initial Restaurants
export const initialRestaurants: Restaurant[] = [
  {
    id: 'rest_1',
    name: 'Sakura Sushi & Ramen',
    lat: 18.5665, // Phoenix Marketcity side, ~0.5km SE of centre
    lng: 73.9180,
    image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=600',
    cuisines: ['Japanese', 'Sushi', 'Ramen'],
    rating: 4.8,
    address: 'Phoenix Marketcity, Viman Nagar, Pune',
    verified: true,
    ownerId: 'user_merch_1',
  },
  {
    id: 'rest_2',
    name: 'Luigi’s Artisanal Pizza',
    lat: 18.5705, // Nyati Empire side, ~0.4km NW of centre
    lng: 73.9095,
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600',
    cuisines: ['Italian', 'Pizza', 'Pasta'],
    rating: 4.6,
    address: 'Nyati Empire, Viman Nagar, Pune',
    verified: true,
    ownerId: 'user_merch_2',
  },
  {
    id: 'rest_3',
    name: 'Tandoori Nights',
    lat: 18.5640, // Datta Mandir Rd, ~0.5km S of centre
    lng: 73.9128,
    image: 'https://images.unsplash.com/photo-1585938338392-50a59970d2ee?w=600',
    cuisines: ['Indian', 'Tandoori', 'Curry'],
    rating: 4.5,
    address: 'Datta Mandir Road, Viman Nagar, Pune',
    verified: true,
    ownerId: 'unowned_1',
  },
  {
    id: 'rest_4',
    name: 'El Taco Loco',
    lat: 18.5722, // Rohan Nilay side, ~0.6km NE of centre
    lng: 73.9200,
    image: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=600',
    cuisines: ['Mexican', 'Tacos', 'Burritos'],
    rating: 4.2,
    address: 'Rohan Nilay, Viman Nagar, Pune',
    verified: false, // Unverified restaurant for Admin dashboard to approve!
    ownerId: 'unowned_2',
  },

  // Real Pune restaurants near the Viman Nagar delivery zone
  { id: 'rest_5', name: 'AB’s – Absolute Barbecues', lat: 18.5678, lng: 73.9160, image: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=600', cuisines: ['Barbecue', 'Buffet', 'North Indian'], rating: 4.6, address: 'Nyati Unitree, Viman Nagar, Pune', verified: true, ownerId: 'unowned_3' },
  { id: 'rest_6', name: 'Barbeque Nation', lat: 18.5690, lng: 73.9138, image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600', cuisines: ['Barbecue', 'North Indian', 'Mughlai'], rating: 4.4, address: 'Weikfield IT Park, Viman Nagar, Pune', verified: true, ownerId: 'unowned_4' },
  { id: 'rest_7', name: 'Persian Darbar', lat: 18.5662, lng: 73.9151, image: 'https://images.unsplash.com/photo-1633945274405-b6c8069047b0?w=600', cuisines: ['Mughlai', 'Biryani', 'Kebab'], rating: 4.2, address: 'Datta Mandir Road, Viman Nagar, Pune', verified: true, ownerId: 'unowned_5' },
  { id: 'rest_8', name: 'Mainland China', lat: 18.5701, lng: 73.9172, image: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?w=600', cuisines: ['Chinese', 'Asian', 'Seafood'], rating: 4.3, address: 'Phoenix Marketcity, Viman Nagar, Pune', verified: true, ownerId: 'unowned_6' },
  { id: 'rest_9', name: 'Vaango', lat: 18.5651, lng: 73.9110, image: 'https://images.unsplash.com/photo-1630383249896-424e482df921?w=600', cuisines: ['South Indian', 'Biryani'], rating: 4.1, address: 'Viman Nagar Road, Viman Nagar, Pune', verified: true, ownerId: 'unowned_7' },
  { id: 'rest_10', name: 'Malaka Spice', lat: 18.5361, lng: 73.8945, image: 'https://images.unsplash.com/photo-1455619452474-d2be8b1e70cd?w=600', cuisines: ['Pan-Asian', 'Thai', 'Malaysian'], rating: 4.5, address: 'Lane 5, Koregaon Park, Pune', verified: true, ownerId: 'unowned_8' },
  { id: 'rest_11', name: 'The Flour Works', lat: 18.5479, lng: 73.9028, image: 'https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?w=600', cuisines: ['Cafe', 'Continental', 'Breakfast'], rating: 4.4, address: 'Kalyani Nagar, Pune', verified: true, ownerId: 'unowned_9' },
  { id: 'rest_12', name: 'Terttulia', lat: 18.5488, lng: 73.9015, image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600', cuisines: ['Continental', 'European', 'Bar'], rating: 4.3, address: 'Kalyani Nagar, Pune', verified: true, ownerId: 'unowned_10' },
  { id: 'rest_13', name: 'Effingut Brewerkz', lat: 18.5512, lng: 73.9468, image: 'https://images.unsplash.com/photo-1436076863939-06870fe779c2?w=600', cuisines: ['Continental', 'Pub Fare', 'Pizza'], rating: 4.4, address: 'World Trade Center, Kharadi, Pune', verified: true, ownerId: 'unowned_11' },
  { id: 'rest_14', name: 'Elephant & Co.', lat: 18.5372, lng: 73.8968, image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600', cuisines: ['American', 'Bar', 'Continental'], rating: 4.3, address: 'Lane 7, Koregaon Park, Pune', verified: true, ownerId: 'unowned_12' },
  { id: 'rest_15', name: 'German Bakery', lat: 18.5358, lng: 73.8952, image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600', cuisines: ['Cafe', 'Bakery', 'Desserts'], rating: 4.2, address: 'North Main Road, Koregaon Park, Pune', verified: true, ownerId: 'unowned_13' }
];

// Initial Menu Items
export const initialMenuItems: MenuItem[] = [
  // Sakura Sushi (rest_1)
  {
    id: 'menu_1',
    restaurantId: 'rest_1',
    name: 'Spicy Salmon Crunch Roll',
    price: 549,
    description: 'Fresh salmon, cucumber, spicy mayo, topped with tempura crunch and sweet eel sauce.',
    image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=300',
    category: 'Sushi Rolls',
    available: true,
  },
  {
    id: 'menu_2',
    restaurantId: 'rest_1',
    name: 'Tonkotsu Ramen Supreme',
    price: 649,
    description: 'Rich 16-hour pork bone broth, chashu pork belly, soft-boiled ajitama egg, bamboo shoots, and nori.',
    image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=300',
    category: 'Ramen',
    available: true,
  },
  {
    id: 'menu_3',
    restaurantId: 'rest_1',
    name: 'Vegetarian Gyoza (6pcs)',
    price: 329,
    description: 'Pan-fried dumplings stuffed with mixed vegetables and tofu, served with garlic dipping sauce.',
    image: 'https://images.unsplash.com/photo-1541696432-82c6da8ce7bf?w=300',
    category: 'Appetizers',
    available: true,
  },
  {
    id: 'menu_4',
    restaurantId: 'rest_1',
    name: 'Matcha Mochi Ice Cream',
    price: 249,
    description: 'Sweet rice dough filled with premium Japanese green tea ice cream.',
    image: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=300',
    category: 'Desserts',
    available: false, // Out of stock to test toggle
  },

  // Luigi's Pizza (rest_2)
  {
    id: 'menu_5',
    restaurantId: 'rest_2',
    name: 'Margherita DOC',
    price: 599,
    description: 'San Marzano tomatoes, fresh buffalo mozzarella, fragrant basil leaves, and extra virgin olive oil.',
    image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=300',
    category: 'Woodfired Pizza',
    available: true,
  },
  {
    id: 'menu_6',
    restaurantId: 'rest_2',
    name: 'Truffle Mushroom Fettuccine',
    price: 749,
    description: 'House-made egg pasta tossed in a creamy wild mushroom sauce with black truffle oil and pecorino romano.',
    image: 'https://images.unsplash.com/photo-1645112411341-6c4fd023714a?w=300',
    category: 'Pasta & Entrees',
    available: true,
  },
  {
    id: 'menu_7',
    restaurantId: 'rest_2',
    name: 'Classic Tiramisu',
    price: 299,
    description: 'Layers of espresso-soaked ladyfingers, velvety mascarpone cream, and dark cocoa dusting.',
    image: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=300',
    category: 'Desserts',
    available: true,
  },

  // Tandoori Nights (rest_3)
  {
    id: 'menu_8',
    restaurantId: 'rest_3',
    name: 'Butter Chicken Masala',
    price: 449,
    description: 'Tender tandoori grilled chicken simmered in a smooth, creamy, mildly spiced tomato butter gravy.',
    image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=300',
    category: 'Curries',
    available: true,
  },
  {
    id: 'menu_9',
    restaurantId: 'rest_3',
    name: 'Garlic Butter Naan',
    price: 89,
    description: 'Soft, leavened clay-oven baked flatbread brushed with garlic and butter.',
    image: 'https://images.unsplash.com/photo-1601050690597-df056fb4ce78?w=300',
    category: 'Breads',
    available: true,
  },

  // El Taco Loco (rest_4)
  {
    id: 'menu_10',
    restaurantId: 'rest_4',
    name: 'Birria Beef Tacos (3pcs)',
    price: 499,
    description: 'Slow-braised beef in rich consommé, melted cheese, onions, cilantro, in corn tortillas. Served with dipping broth.',
    image: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=300',
    category: 'Tacos',
    available: true,
  },

  // AB's Absolute Barbecues (rest_5)
  { id: 'menu_11', restaurantId: 'rest_5', name: 'Grilled Chicken Skewers', price: 649, category: 'Barbecue', available: true, description: 'Char-grilled chicken marinated in smoky paprika and herbs, served live off the grill.', image: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=300' },
  { id: 'menu_12', restaurantId: 'rest_5', name: 'Cajun Spiced Prawns', price: 749, category: 'Seafood', available: true, description: 'Jumbo prawns tossed in Cajun spice and butter, flame-grilled to perfection.', image: 'https://images.unsplash.com/photo-1625944525533-473f1a3d54e7?w=300' },
  { id: 'menu_13', restaurantId: 'rest_5', name: 'Veg Kebab Platter', price: 549, category: 'Starters', available: true, description: 'Assorted paneer tikka, hariyali kebab and grilled mushrooms with mint chutney.', image: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=300' },

  // Barbeque Nation (rest_6)
  { id: 'menu_14', restaurantId: 'rest_6', name: 'Mutton Seekh Kebab', price: 699, category: 'Kebab', available: true, description: 'Minced mutton seasoned with garam masala, skewered and grilled in the tandoor.', image: 'https://images.unsplash.com/photo-1603360946369-dc9bb6258143?w=300' },
  { id: 'menu_15', restaurantId: 'rest_6', name: 'Tandoori Broccoli', price: 449, category: 'Starters', available: true, description: 'Broccoli florets in a spiced hung-curd marinade, roasted in the clay oven.', image: 'https://images.unsplash.com/photo-1625944525533-473f1a3d54e7?w=300' },
  { id: 'menu_16', restaurantId: 'rest_6', name: 'Hyderabadi Chicken Biryani', price: 549, category: 'Biryani', available: true, description: 'Fragrant basmati layered with spiced chicken, saffron and fried onions, dum-cooked.', image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=300' },

  // Persian Darbar (rest_7)
  { id: 'menu_17', restaurantId: 'rest_7', name: 'Mutton Dum Biryani', price: 599, category: 'Biryani', available: true, description: 'Slow-cooked mutton biryani with long-grain rice, whole spices and caramelised onions.', image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=300' },
  { id: 'menu_18', restaurantId: 'rest_7', name: 'Chicken Malai Tikka', price: 499, category: 'Kebab', available: true, description: 'Creamy cashew and cheese marinated chicken, grilled till tender and juicy.', image: 'https://images.unsplash.com/photo-1610057099431-d73a1c9d2f2f?w=300' },
  { id: 'menu_19', restaurantId: 'rest_7', name: 'Mughlai Chicken Curry', price: 549, category: 'Curries', available: true, description: 'Rich Mughlai gravy with almonds, cream and aromatic spices.', image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=300' },

  // Mainland China (rest_8)
  { id: 'menu_20', restaurantId: 'rest_8', name: 'Kung Pao Chicken', price: 549, category: 'Chinese', available: true, description: 'Diced chicken wok-tossed with dried chillies, peanuts and Szechuan pepper.', image: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?w=300' },
  { id: 'menu_21', restaurantId: 'rest_8', name: 'Veg Hakka Noodles', price: 349, category: 'Noodles', available: true, description: 'Stir-fried noodles with julienned vegetables in a light soy garlic sauce.', image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=300' },
  { id: 'menu_22', restaurantId: 'rest_8', name: 'Prawn Crystal Dumplings', price: 649, category: 'Dim Sum', available: true, description: 'Steamed translucent dumplings filled with prawns and water chestnut.', image: 'https://images.unsplash.com/photo-1541696432-82c6da8ce7bf?w=300' },

  // Vaango (rest_9)
  { id: 'menu_23', restaurantId: 'rest_9', name: 'Podi Masala Dosa', price: 249, category: 'South Indian', available: true, description: 'Crispy dosa smeared with spicy podi and stuffed with buttery potato masala.', image: 'https://images.unsplash.com/photo-1630383249896-424e482df921?w=300' },
  { id: 'menu_24', restaurantId: 'rest_9', name: 'Hyderabadi Veg Biryani', price: 329, category: 'Biryani', available: true, description: 'Aromatic vegetable dum biryani served with raita and mirchi ka salan.', image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=300' },
  { id: 'menu_25', restaurantId: 'rest_9', name: 'Filter Coffee', price: 99, category: 'Beverages', available: true, description: 'Authentic South Indian filter coffee brewed strong and frothy.', image: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=300' },

  // Malaka Spice (rest_10)
  { id: 'menu_26', restaurantId: 'rest_10', name: 'Thai Green Curry', price: 599, category: 'Thai', available: true, description: 'Fragrant green curry with coconut milk, basil and your choice of chicken or veg.', image: 'https://images.unsplash.com/photo-1455619452474-d2be8b1e70cd?w=300' },
  { id: 'menu_27', restaurantId: 'rest_10', name: 'Nasi Goreng', price: 549, category: 'Malaysian', available: true, description: 'Malaysian-style fried rice with prawns, chicken and a sunny-side-up egg.', image: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=300' },
  { id: 'menu_28', restaurantId: 'rest_10', name: 'Chilli Basil Prawns', price: 749, category: 'Seafood', available: true, description: 'Wok-fired prawns with holy basil, bird’s eye chilli and garlic.', image: 'https://images.unsplash.com/photo-1625944525533-473f1a3d54e7?w=300' },

  // The Flour Works (rest_11)
  { id: 'menu_29', restaurantId: 'rest_11', name: 'The Big Breakfast', price: 549, category: 'Breakfast', available: true, description: 'Eggs your way, sausages, hash browns, grilled tomato, beans and sourdough toast.', image: 'https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?w=300' },
  { id: 'menu_30', restaurantId: 'rest_11', name: 'Truffle Cheese Toast', price: 399, category: 'Cafe', available: true, description: 'Toasted sourdough with molten cheese and a drizzle of truffle oil.', image: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=300' },
  { id: 'menu_31', restaurantId: 'rest_11', name: 'Belgian Waffles', price: 349, category: 'Desserts', available: true, description: 'Golden waffles with maple syrup, fresh berries and vanilla cream.', image: 'https://images.unsplash.com/photo-1562376552-0d160a2f238d?w=300' },

  // Terttulia (rest_12)
  { id: 'menu_32', restaurantId: 'rest_12', name: 'Peri Peri Chicken', price: 599, category: 'Continental', available: true, description: 'Half chicken grilled in fiery peri-peri sauce with herbed rice.', image: 'https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?w=300' },
  { id: 'menu_33', restaurantId: 'rest_12', name: 'Wild Mushroom Risotto', price: 549, category: 'Mains', available: true, description: 'Creamy arborio risotto with wild mushrooms and parmesan.', image: 'https://images.unsplash.com/photo-1645112411341-6c4fd023714a?w=300' },
  { id: 'menu_34', restaurantId: 'rest_12', name: 'Virgin Sangria', price: 299, category: 'Beverages', available: true, description: 'Refreshing non-alcoholic sangria with citrus and berries.', image: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=300' },

  // Effingut Brewerkz (rest_13)
  { id: 'menu_35', restaurantId: 'rest_13', name: 'Loaded Nachos', price: 449, category: 'Starters', available: true, description: 'Corn nachos piled with cheese sauce, jalapeños, salsa and sour cream.', image: 'https://images.unsplash.com/photo-1513456852971-30c0b8199d4d?w=300' },
  { id: 'menu_36', restaurantId: 'rest_13', name: 'BBQ Chicken Pizza', price: 599, category: 'Pizza', available: true, description: 'Thin-crust pizza with smoky BBQ chicken, onions and mozzarella.', image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=300' },
  { id: 'menu_37', restaurantId: 'rest_13', name: 'Craft Root Beer', price: 249, category: 'Beverages', available: true, description: 'House-brewed non-alcoholic root beer, chilled and fizzy.', image: 'https://images.unsplash.com/photo-1437418747212-8d9709afab22?w=300' },

  // Elephant & Co. (rest_14)
  { id: 'menu_38', restaurantId: 'rest_14', name: 'Classic Smash Burger', price: 499, category: 'American', available: true, description: 'Double smashed patties, cheddar, pickles and house sauce in a brioche bun.', image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=300' },
  { id: 'menu_39', restaurantId: 'rest_14', name: 'Buffalo Wings', price: 449, category: 'Starters', available: true, description: 'Crispy chicken wings tossed in tangy buffalo sauce with blue-cheese dip.', image: 'https://images.unsplash.com/photo-1608039755401-742074f0548d?w=300' },
  { id: 'menu_40', restaurantId: 'rest_14', name: 'Mac & Cheese', price: 399, category: 'Mains', available: true, description: 'Elbow pasta baked in a rich three-cheese béchamel with a crumb crust.', image: 'https://images.unsplash.com/photo-1543339494-b4cd4f7ba686?w=300' },

  // German Bakery (rest_15)
  { id: 'menu_41', restaurantId: 'rest_15', name: 'Shakshuka', price: 449, category: 'Breakfast', available: true, description: 'Eggs poached in a spiced tomato and pepper sauce, served with toasted bread.', image: 'https://images.unsplash.com/photo-1590412200988-a436970781fa?w=300' },
  { id: 'menu_42', restaurantId: 'rest_15', name: 'Chocolate Croissant', price: 199, category: 'Bakery', available: true, description: 'Flaky butter croissant with a molten dark-chocolate centre.', image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=300' },
  { id: 'menu_43', restaurantId: 'rest_15', name: 'Cold Brew Coffee', price: 249, category: 'Beverages', available: true, description: 'Slow-steeped 18-hour cold brew served over ice.', image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=300' },
];

// Initial Reviews
export const initialReviews: Review[] = [
  {
    id: 'rev_1',
    restaurantId: 'rest_1',
    userId: 'user_cust_1',
    userName: 'Aarav Kulkarni',
    rating: 5,
    text: 'The Tonkotsu Ramen is absolutely rich and authentic. It tastes like it was brewed straight in Tokyo. Fast delivery too!',
    date: '2026-06-18',
  },
  {
    id: 'rev_2',
    restaurantId: 'rest_2',
    userId: 'user_cust_1',
    userName: 'Aarav Kulkarni',
    rating: 4,
    text: 'Stunning Neapolitan pizza crust. The truffle pasta was a bit heavy on cream, but the tiramisu made up for it!',
    date: '2026-06-19',
  }
];

// Initial Food Events
export const initialEvents: FoodEvent[] = [
  {
    id: 'ev_1',
    title: 'Grand Sushi Masterclass',
    restaurantId: 'rest_1',
    restaurantName: 'Sakura Sushi & Ramen',
    date: '2026-07-02',
    description: 'Learn the art of crafting sushi rolls, nigiri, and selecting sashimi-grade fish from Master Chef Kenji himself. Includes saké pairing.',
    price: 2499,
    image: 'https://images.unsplash.com/photo-1611143669185-af224c5e3252?w=600',
    availableTickets: 12,
  },
  {
    id: 'ev_2',
    title: 'Woodfired Pizza & Wine Night',
    restaurantId: 'rest_2',
    restaurantName: 'Luigi’s Artisanal Pizza',
    date: '2026-07-10',
    description: 'Enjoy a curated 4-course pizza degustation menu matched with premium Italian wines, hosted by sommelier Luigi Rossi.',
    price: 1999,
    image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=600',
    availableTickets: 25,
  }
];

// Initial Notifications
export const initialNotifications: Notification[] = [
  {
    id: 'not_1',
    userId: 'user_cust_1',
    role: 'customer',
    title: 'Welcome to DineSphere!',
    message: 'Start exploring nearby restaurants, booking events, and ordering your favorite meals.',
    date: '2026-06-21T10:00:00Z',
    read: false
  }
];
