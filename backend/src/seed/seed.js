// Database seeder — mirrors the frontend demo data (src/mock/demoData.ts) so the app
// renders identically against a real MongoDB. Run with:  npm run seed
//
// WARNING: this wipes the Users, Restaurants, MenuItems and Orders collections.

import mongoose from 'mongoose';
import { connectDatabase, disconnectDatabase } from '../config/database.js';
import { User } from '../models/User.js';
import { Restaurant, toGeoPoint } from '../models/Restaurant.js';
import { MenuItem } from '../models/MenuItem.js';
import { Order } from '../models/Order.js';

const { ObjectId } = mongoose.Types;

// Pre-generated ids keep cross-collection references stable and readable.
const ids = {
  cust1: new ObjectId(),
  merch1: new ObjectId(),
  merch2: new ObjectId(),
  deliv1: new ObjectId(),
  admin: new ObjectId(),
  rest1: new ObjectId(),
  rest2: new ObjectId(),
  rest3: new ObjectId(),
  rest4: new ObjectId(),
  // Real Pune restaurants near the Viman Nagar delivery zone
  rest5: new ObjectId(),
  rest6: new ObjectId(),
  rest7: new ObjectId(),
  rest8: new ObjectId(),
  rest9: new ObjectId(),
  rest10: new ObjectId(),
  rest11: new ObjectId(),
  rest12: new ObjectId(),
  rest13: new ObjectId(),
  rest14: new ObjectId(),
  rest15: new ObjectId(),
};

const users = [
  {
    _id: ids.cust1,
    email: 'alex@dinesphere.com',
    name: 'Aarav Kulkarni',
    role: 'customer',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
    phone: '+1 555-0199',
    loyaltyPoints: 340,
    status: 'active',
  },
  {
    _id: ids.merch1,
    email: 'sushi_owner@dinesphere.com',
    name: 'Master Chef Kenji',
    role: 'merchant',
    avatar: 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?w=150',
    phone: '+1 555-0234',
    restaurantId: ids.rest1,
    status: 'active',
  },
  {
    _id: ids.merch2,
    email: 'pizza_owner@dinesphere.com',
    name: 'Luigi Rossi',
    role: 'merchant',
    avatar: 'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=150',
    phone: '+1 555-0789',
    restaurantId: ids.rest2,
    status: 'active',
  },
  {
    _id: ids.deliv1,
    email: 'rider_sam@dinesphere.com',
    name: 'Sameer Yadav',
    role: 'delivery',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
    phone: '+1 555-0909',
    earnings: 1245,
    status: 'active',
  },
  {
    _id: ids.admin,
    email: 'admin@dinesphere.com',
    name: 'Priya Nair',
    role: 'admin',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150',
    phone: '+1 555-0000',
    status: 'active',
  },
];

const restaurants = [
  {
    _id: ids.rest1,
    name: 'Sakura Sushi & Ramen',
    location: toGeoPoint(18.5665, 73.918),
    image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=600',
    cuisines: ['Japanese', 'Sushi', 'Ramen'],
    rating: 4.8,
    address: 'Phoenix Marketcity, Viman Nagar, Pune',
    verified: true,
    ownerId: ids.merch1,
  },
  {
    _id: ids.rest2,
    name: 'Luigi’s Artisanal Pizza',
    location: toGeoPoint(18.5705, 73.9095),
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600',
    cuisines: ['Italian', 'Pizza', 'Pasta'],
    rating: 4.6,
    address: 'Nyati Empire, Viman Nagar, Pune',
    verified: true,
    ownerId: ids.merch2,
  },
  {
    _id: ids.rest3,
    name: 'Tandoori Nights',
    location: toGeoPoint(18.564, 73.9128),
    image: 'https://images.unsplash.com/photo-1585938338392-50a59970d2ee?w=600',
    cuisines: ['Indian', 'Tandoori', 'Curry'],
    rating: 4.5,
    address: 'Datta Mandir Road, Viman Nagar, Pune',
    verified: true,
  },
  {
    _id: ids.rest4,
    name: 'El Taco Loco',
    location: toGeoPoint(18.5722, 73.92),
    image: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=600',
    cuisines: ['Mexican', 'Tacos', 'Burritos'],
    rating: 4.2,
    address: 'Rohan Nilay, Viman Nagar, Pune',
    verified: false, // unverified — appears in the Admin approval queue
  },

  // ---- Real Pune restaurants near Viman Nagar / Kalyani Nagar / Koregaon Park / Kharadi ----
  {
    _id: ids.rest5,
    name: 'AB’s – Absolute Barbecues',
    location: toGeoPoint(18.5678, 73.916),
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=600',
    cuisines: ['Barbecue', 'Buffet', 'North Indian'],
    rating: 4.6,
    address: 'Nyati Unitree, Viman Nagar, Pune',
    verified: true,
  },
  {
    _id: ids.rest6,
    name: 'Barbeque Nation',
    location: toGeoPoint(18.569, 73.9138),
    image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600',
    cuisines: ['Barbecue', 'North Indian', 'Mughlai'],
    rating: 4.4,
    address: 'Weikfield IT Park, Viman Nagar, Pune',
    verified: true,
  },
  {
    _id: ids.rest7,
    name: 'Persian Darbar',
    location: toGeoPoint(18.5662, 73.9151),
    image: 'https://images.unsplash.com/photo-1633945274405-b6c8069047b0?w=600',
    cuisines: ['Mughlai', 'Biryani', 'Kebab'],
    rating: 4.2,
    address: 'Datta Mandir Road, Viman Nagar, Pune',
    verified: true,
  },
  {
    _id: ids.rest8,
    name: 'Mainland China',
    location: toGeoPoint(18.5701, 73.9172),
    image: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?w=600',
    cuisines: ['Chinese', 'Asian', 'Seafood'],
    rating: 4.3,
    address: 'Phoenix Marketcity, Viman Nagar, Pune',
    verified: true,
  },
  {
    _id: ids.rest9,
    name: 'Vaango',
    location: toGeoPoint(18.5651, 73.911),
    image: 'https://images.unsplash.com/photo-1630383249896-424e482df921?w=600',
    cuisines: ['South Indian', 'Biryani'],
    rating: 4.1,
    address: 'Viman Nagar Road, Viman Nagar, Pune',
    verified: true,
  },
  {
    _id: ids.rest10,
    name: 'Malaka Spice',
    location: toGeoPoint(18.5361, 73.8945),
    image: 'https://images.unsplash.com/photo-1455619452474-d2be8b1e70cd?w=600',
    cuisines: ['Pan-Asian', 'Thai', 'Malaysian'],
    rating: 4.5,
    address: 'Lane 5, Koregaon Park, Pune',
    verified: true,
  },
  {
    _id: ids.rest11,
    name: 'The Flour Works',
    location: toGeoPoint(18.5479, 73.9028),
    image: 'https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?w=600',
    cuisines: ['Cafe', 'Continental', 'Breakfast'],
    rating: 4.4,
    address: 'Kalyani Nagar, Pune',
    verified: true,
  },
  {
    _id: ids.rest12,
    name: 'Terttulia',
    location: toGeoPoint(18.5488, 73.9015),
    image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600',
    cuisines: ['Continental', 'European', 'Bar'],
    rating: 4.3,
    address: 'Kalyani Nagar, Pune',
    verified: true,
  },
  {
    _id: ids.rest13,
    name: 'Effingut Brewerkz',
    location: toGeoPoint(18.5512, 73.9468),
    image: 'https://images.unsplash.com/photo-1436076863939-06870fe779c2?w=600',
    cuisines: ['Continental', 'Pub Fare', 'Pizza'],
    rating: 4.4,
    address: 'World Trade Center, Kharadi, Pune',
    verified: true,
  },
  {
    _id: ids.rest14,
    name: 'Elephant & Co.',
    location: toGeoPoint(18.5372, 73.8968),
    image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600',
    cuisines: ['American', 'Bar', 'Continental'],
    rating: 4.3,
    address: 'Lane 7, Koregaon Park, Pune',
    verified: true,
  },
  {
    _id: ids.rest15,
    name: 'German Bakery',
    location: toGeoPoint(18.5358, 73.8952),
    image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600',
    cuisines: ['Cafe', 'Bakery', 'Desserts'],
    rating: 4.2,
    address: 'North Main Road, Koregaon Park, Pune',
    verified: true,
  },
];

const menuItems = [
  // Sakura Sushi (rest1)
  { restaurantId: ids.rest1, name: 'Spicy Salmon Crunch Roll', price: 549, category: 'Sushi Rolls', available: true, description: 'Fresh salmon, cucumber, spicy mayo, topped with tempura crunch and sweet eel sauce.', image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=300' },
  { restaurantId: ids.rest1, name: 'Tonkotsu Ramen Supreme', price: 649, category: 'Ramen', available: true, description: 'Rich 16-hour pork bone broth, chashu pork belly, soft-boiled ajitama egg, bamboo shoots, and nori.', image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=300' },
  { restaurantId: ids.rest1, name: 'Vegetarian Gyoza (6pcs)', price: 329, category: 'Appetizers', available: true, description: 'Pan-fried dumplings stuffed with mixed vegetables and tofu, served with garlic dipping sauce.', image: 'https://images.unsplash.com/photo-1541696432-82c6da8ce7bf?w=300' },
  { restaurantId: ids.rest1, name: 'Matcha Mochi Ice Cream', price: 249, category: 'Desserts', available: false, description: 'Sweet rice dough filled with premium Japanese green tea ice cream.', image: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=300' },
  // Luigi's Pizza (rest2)
  { restaurantId: ids.rest2, name: 'Margherita DOC', price: 599, category: 'Woodfired Pizza', available: true, description: 'San Marzano tomatoes, fresh buffalo mozzarella, fragrant basil leaves, and extra virgin olive oil.', image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=300' },
  { restaurantId: ids.rest2, name: 'Truffle Mushroom Fettuccine', price: 749, category: 'Pasta & Entrees', available: true, description: 'House-made egg pasta tossed in a creamy wild mushroom sauce with black truffle oil and pecorino romano.', image: 'https://images.unsplash.com/photo-1645112411341-6c4fd023714a?w=300' },
  { restaurantId: ids.rest2, name: 'Classic Tiramisu', price: 299, category: 'Desserts', available: true, description: 'Layers of espresso-soaked ladyfingers, velvety mascarpone cream, and dark cocoa dusting.', image: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=300' },
  // Tandoori Nights (rest3)
  { restaurantId: ids.rest3, name: 'Butter Chicken Masala', price: 449, category: 'Curries', available: true, description: 'Tender tandoori grilled chicken simmered in a smooth, creamy, mildly spiced tomato butter gravy.', image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=300' },
  { restaurantId: ids.rest3, name: 'Garlic Butter Naan', price: 89, category: 'Breads', available: true, description: 'Soft, leavened clay-oven baked flatbread brushed with garlic and butter.', image: 'https://images.unsplash.com/photo-1601050690597-df056fb4ce78?w=300' },
  // El Taco Loco (rest4)
  { restaurantId: ids.rest4, name: 'Birria Beef Tacos (3pcs)', price: 499, category: 'Tacos', available: true, description: 'Slow-braised beef in rich consommé, melted cheese, onions, cilantro, in corn tortillas. Served with dipping broth.', image: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=300' },

  // AB's Absolute Barbecues (rest5)
  { restaurantId: ids.rest5, name: 'Grilled Chicken Skewers', price: 649, category: 'Barbecue', available: true, description: 'Char-grilled chicken marinated in smoky paprika and herbs, served live off the grill.', image: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=300' },
  { restaurantId: ids.rest5, name: 'Cajun Spiced Prawns', price: 749, category: 'Seafood', available: true, description: 'Jumbo prawns tossed in Cajun spice and butter, flame-grilled to perfection.', image: 'https://images.unsplash.com/photo-1625944525533-473f1a3d54e7?w=300' },
  { restaurantId: ids.rest5, name: 'Veg Kebab Platter', price: 549, category: 'Starters', available: true, description: 'Assorted paneer tikka, hariyali kebab and grilled mushrooms with mint chutney.', image: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=300' },

  // Barbeque Nation (rest6)
  { restaurantId: ids.rest6, name: 'Mutton Seekh Kebab', price: 699, category: 'Kebab', available: true, description: 'Minced mutton seasoned with garam masala, skewered and grilled in the tandoor.', image: 'https://images.unsplash.com/photo-1603360946369-dc9bb6258143?w=300' },
  { restaurantId: ids.rest6, name: 'Tandoori Broccoli', price: 449, category: 'Starters', available: true, description: 'Broccoli florets in a spiced hung-curd marinade, roasted in the clay oven.', image: 'https://images.unsplash.com/photo-1625944525533-473f1a3d54e7?w=300' },
  { restaurantId: ids.rest6, name: 'Hyderabadi Chicken Biryani', price: 549, category: 'Biryani', available: true, description: 'Fragrant basmati layered with spiced chicken, saffron and fried onions, dum-cooked.', image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=300' },

  // Persian Darbar (rest7)
  { restaurantId: ids.rest7, name: 'Mutton Dum Biryani', price: 599, category: 'Biryani', available: true, description: 'Slow-cooked mutton biryani with long-grain rice, whole spices and caramelised onions.', image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=300' },
  { restaurantId: ids.rest7, name: 'Chicken Malai Tikka', price: 499, category: 'Kebab', available: true, description: 'Creamy cashew and cheese marinated chicken, grilled till tender and juicy.', image: 'https://images.unsplash.com/photo-1610057099431-d73a1c9d2f2f?w=300' },
  { restaurantId: ids.rest7, name: 'Mughlai Chicken Curry', price: 549, category: 'Curries', available: true, description: 'Rich Mughlai gravy with almonds, cream and aromatic spices.', image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=300' },

  // Mainland China (rest8)
  { restaurantId: ids.rest8, name: 'Kung Pao Chicken', price: 549, category: 'Chinese', available: true, description: 'Diced chicken wok-tossed with dried chillies, peanuts and Szechuan pepper.', image: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?w=300' },
  { restaurantId: ids.rest8, name: 'Veg Hakka Noodles', price: 349, category: 'Noodles', available: true, description: 'Stir-fried noodles with julienned vegetables in a light soy garlic sauce.', image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=300' },
  { restaurantId: ids.rest8, name: 'Prawn Crystal Dumplings', price: 649, category: 'Dim Sum', available: true, description: 'Steamed translucent dumplings filled with prawns and water chestnut.', image: 'https://images.unsplash.com/photo-1541696432-82c6da8ce7bf?w=300' },

  // Vaango (rest9)
  { restaurantId: ids.rest9, name: 'Podi Masala Dosa', price: 249, category: 'South Indian', available: true, description: 'Crispy dosa smeared with spicy podi and stuffed with buttery potato masala.', image: 'https://images.unsplash.com/photo-1630383249896-424e482df921?w=300' },
  { restaurantId: ids.rest9, name: 'Hyderabadi Veg Biryani', price: 329, category: 'Biryani', available: true, description: 'Aromatic vegetable dum biryani served with raita and mirchi ka salan.', image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=300' },
  { restaurantId: ids.rest9, name: 'Filter Coffee', price: 99, category: 'Beverages', available: true, description: 'Authentic South Indian filter coffee brewed strong and frothy.', image: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=300' },

  // Malaka Spice (rest10)
  { restaurantId: ids.rest10, name: 'Thai Green Curry', price: 599, category: 'Thai', available: true, description: 'Fragrant green curry with coconut milk, basil and your choice of chicken or veg.', image: 'https://images.unsplash.com/photo-1455619452474-d2be8b1e70cd?w=300' },
  { restaurantId: ids.rest10, name: 'Nasi Goreng', price: 549, category: 'Malaysian', available: true, description: 'Malaysian-style fried rice with prawns, chicken and a sunny-side-up egg.', image: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=300' },
  { restaurantId: ids.rest10, name: 'Chilli Basil Prawns', price: 749, category: 'Seafood', available: true, description: 'Wok-fired prawns with holy basil, bird’s eye chilli and garlic.', image: 'https://images.unsplash.com/photo-1625944525533-473f1a3d54e7?w=300' },

  // The Flour Works (rest11)
  { restaurantId: ids.rest11, name: 'The Big Breakfast', price: 549, category: 'Breakfast', available: true, description: 'Eggs your way, sausages, hash browns, grilled tomato, beans and sourdough toast.', image: 'https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?w=300' },
  { restaurantId: ids.rest11, name: 'Truffle Cheese Toast', price: 399, category: 'Cafe', available: true, description: 'Toasted sourdough with molten cheese and a drizzle of truffle oil.', image: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=300' },
  { restaurantId: ids.rest11, name: 'Belgian Waffles', price: 349, category: 'Desserts', available: true, description: 'Golden waffles with maple syrup, fresh berries and vanilla cream.', image: 'https://images.unsplash.com/photo-1562376552-0d160a2f238d?w=300' },

  // Terttulia (rest12)
  { restaurantId: ids.rest12, name: 'Peri Peri Chicken', price: 599, category: 'Continental', available: true, description: 'Half chicken grilled in fiery peri-peri sauce with herbed rice.', image: 'https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?w=300' },
  { restaurantId: ids.rest12, name: 'Wild Mushroom Risotto', price: 549, category: 'Mains', available: true, description: 'Creamy arborio risotto with wild mushrooms and parmesan.', image: 'https://images.unsplash.com/photo-1645112411341-6c4fd023714a?w=300' },
  { restaurantId: ids.rest12, name: 'Virgin Sangria', price: 299, category: 'Beverages', available: true, description: 'Refreshing non-alcoholic sangria with citrus and berries.', image: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=300' },

  // Effingut Brewerkz (rest13)
  { restaurantId: ids.rest13, name: 'Loaded Nachos', price: 449, category: 'Starters', available: true, description: 'Corn nachos piled with cheese sauce, jalapeños, salsa and sour cream.', image: 'https://images.unsplash.com/photo-1513456852971-30c0b8199d4d?w=300' },
  { restaurantId: ids.rest13, name: 'BBQ Chicken Pizza', price: 599, category: 'Pizza', available: true, description: 'Thin-crust pizza with smoky BBQ chicken, onions and mozzarella.', image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=300' },
  { restaurantId: ids.rest13, name: 'Craft Root Beer', price: 249, category: 'Beverages', available: true, description: 'House-brewed non-alcoholic root beer, chilled and fizzy.', image: 'https://images.unsplash.com/photo-1437418747212-8d9709afab22?w=300' },

  // Elephant & Co. (rest14)
  { restaurantId: ids.rest14, name: 'Classic Smash Burger', price: 499, category: 'American', available: true, description: 'Double smashed patties, cheddar, pickles and house sauce in a brioche bun.', image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=300' },
  { restaurantId: ids.rest14, name: 'Buffalo Wings', price: 449, category: 'Starters', available: true, description: 'Crispy chicken wings tossed in tangy buffalo sauce with blue-cheese dip.', image: 'https://images.unsplash.com/photo-1608039755401-742074f0548d?w=300' },
  { restaurantId: ids.rest14, name: 'Mac & Cheese', price: 399, category: 'Mains', available: true, description: 'Elbow pasta baked in a rich three-cheese béchamel with a crumb crust.', image: 'https://images.unsplash.com/photo-1543339494-b4cd4f7ba686?w=300' },

  // German Bakery (rest15)
  { restaurantId: ids.rest15, name: 'Shakshuka', price: 449, category: 'Breakfast', available: true, description: 'Eggs poached in a spiced tomato and pepper sauce, served with toasted bread.', image: 'https://images.unsplash.com/photo-1590412200988-a436970781fa?w=300' },
  { restaurantId: ids.rest15, name: 'Chocolate Croissant', price: 199, category: 'Bakery', available: true, description: 'Flaky butter croissant with a molten dark-chocolate centre.', image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=300' },
  { restaurantId: ids.rest15, name: 'Cold Brew Coffee', price: 249, category: 'Beverages', available: true, description: 'Slow-steeped 18-hour cold brew served over ice.', image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=300' },
];

async function seed() {
  await connectDatabase();

  // eslint-disable-next-line no-console
  console.log('[seed] Clearing existing collections...');
  await Promise.all([
    User.deleteMany({}),
    Restaurant.deleteMany({}),
    MenuItem.deleteMany({}),
    Order.deleteMany({}),
  ]);

  await User.insertMany(users);
  await Restaurant.insertMany(restaurants);
  await MenuItem.insertMany(menuItems);

  // eslint-disable-next-line no-console
  console.log(
    `[seed] Inserted ${users.length} users, ${restaurants.length} restaurants, ${menuItems.length} menu items.`
  );
  // eslint-disable-next-line no-console
  console.log('[seed] Demo logins (passwordless): alex@ / sushi_owner@ / pizza_owner@ / rider_sam@ / admin@dinesphere.com');

  await disconnectDatabase();
  process.exit(0);
}

seed().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('[seed] Failed:', err);
  process.exit(1);
});
