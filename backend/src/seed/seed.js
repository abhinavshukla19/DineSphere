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
import { Review } from '../models/Review.js';
import { FoodEvent } from '../models/FoodEvent.js';
import { Reservation } from '../models/Reservation.js';
import { BookedTicket } from '../models/BookedTicket.js';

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
  // Additional Pune restaurants (FC Road / Camp / Koregaon Park)
  rest16: new ObjectId(),
  rest17: new ObjectId(),
  rest18: new ObjectId(),
  rest19: new ObjectId(),
  rest20: new ObjectId(),
};

const users = [
  {
    _id: ids.cust1,
    email: 'customer@dinesphere.com',
    name: 'Aarav Kulkarni',
    role: 'customer',
    password: 'alex1234',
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
    password: 'sushi1234',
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
    password: 'pizza1234',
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
    password: 'rider1234',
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
    password: 'admin1234',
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
    image: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=600',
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

  // ---- More Pune favourites (FC Road / Camp / Koregaon Park) ----
  {
    _id: ids.rest16,
    name: 'Goodluck Cafe',
    location: toGeoPoint(18.5219, 73.8407),
    image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=600',
    cuisines: ['Irani Cafe', 'Bakery', 'Breakfast'],
    rating: 4.3,
    address: 'FC Road, Shivajinagar, Pune',
    verified: true,
  },
  {
    _id: ids.rest17,
    name: 'Shabree',
    location: toGeoPoint(18.5225, 73.8412),
    image: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=600',
    cuisines: ['Maharashtrian', 'Thali', 'Vegetarian'],
    rating: 4.4,
    address: 'FC Road, Shivajinagar, Pune',
    verified: true,
  },
  {
    _id: ids.rest18,
    name: 'Kobe Sizzlers',
    location: toGeoPoint(18.5158, 73.8785),
    image: 'https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?w=600',
    cuisines: ['Continental', 'Sizzlers', 'Grill'],
    rating: 4.5,
    address: 'MG Road, Camp, Pune',
    verified: true,
  },
  {
    _id: ids.rest19,
    name: 'SantéSpa Cuisine',
    location: toGeoPoint(18.5365, 73.8938),
    image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600',
    cuisines: ['Healthy', 'Salads', 'Continental'],
    rating: 4.4,
    address: 'Koregaon Park, Pune',
    verified: true,
  },
  {
    _id: ids.rest20,
    name: 'Blue Nile',
    location: toGeoPoint(18.5169, 73.8793),
    image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600',
    cuisines: ['Mughlai', 'Biryani', 'Kebab'],
    rating: 4.3,
    address: 'Camp, Pune',
    verified: true,
  },
];

const menuItems = [
  // Sakura Sushi (rest1)
  { restaurantId: ids.rest1, name: 'Spicy Salmon Crunch Roll', price: 549, category: 'Sushi Rolls', available: true, description: 'Fresh salmon, cucumber, spicy mayo, topped with tempura crunch and sweet eel sauce.', image: 'https://loremflickr.com/300/300/sushi?lock=1' },
  { restaurantId: ids.rest1, name: 'Tonkotsu Ramen Supreme', price: 649, category: 'Ramen', available: true, description: 'Rich 16-hour pork bone broth, chashu pork belly, soft-boiled ajitama egg, bamboo shoots, and nori.', image: 'https://loremflickr.com/300/300/ramen?lock=2' },
  { restaurantId: ids.rest1, name: 'Vegetarian Gyoza (6pcs)', price: 329, category: 'Appetizers', available: true, description: 'Pan-fried dumplings stuffed with mixed vegetables and tofu, served with garlic dipping sauce.', image: 'https://loremflickr.com/300/300/appetizer?lock=3' },
  { restaurantId: ids.rest1, name: 'Matcha Mochi Ice Cream', price: 249, category: 'Desserts', available: false, description: 'Sweet rice dough filled with premium Japanese green tea ice cream.', image: 'https://loremflickr.com/300/300/dessert?lock=4' },
  { restaurantId: ids.rest1, name: 'Dragon Eel Roll', price: 599, category: 'Sushi Rolls', available: true, description: 'Grilled freshwater eel, avocado and cucumber, glazed with sweet unagi sauce.', image: 'https://loremflickr.com/300/300/sushi?lock=5' },
  { restaurantId: ids.rest1, name: 'Chicken Katsu Ramen', price: 599, category: 'Ramen', available: true, description: 'Crispy panko chicken cutlet over shoyu ramen with greens and a soft egg.', image: 'https://loremflickr.com/300/300/ramen?lock=6' },
  { restaurantId: ids.rest1, name: 'Salmon Avocado Nigiri (4pcs)', price: 449, category: 'Nigiri', available: true, description: 'Hand-pressed vinegared rice topped with buttery salmon and avocado.', image: 'https://loremflickr.com/300/300/sushi?lock=7' },
  { restaurantId: ids.rest1, name: 'Chicken Teriyaki Donburi', price: 529, category: 'Rice Bowls', available: true, description: 'Glazed teriyaki chicken over steamed rice with sesame and scallions.', image: 'https://loremflickr.com/300/300/rice?lock=8' },
  { restaurantId: ids.rest1, name: 'Prawn Tempura (5pcs)', price: 499, category: 'Appetizers', available: true, description: 'Lightly battered crisp prawns served with tentsuyu dipping sauce.', image: 'https://loremflickr.com/300/300/appetizer?lock=9' },
  { restaurantId: ids.rest1, name: 'Edamame with Sea Salt', price: 199, category: 'Appetizers', available: true, description: 'Steamed young soybeans tossed in flaky sea salt.', image: 'https://loremflickr.com/300/300/appetizer?lock=10' },
  // Luigi's Pizza (rest2)
  { restaurantId: ids.rest2, name: 'Margherita DOC', price: 599, category: 'Woodfired Pizza', available: true, description: 'San Marzano tomatoes, fresh buffalo mozzarella, fragrant basil leaves, and extra virgin olive oil.', image: 'https://loremflickr.com/300/300/pizza?lock=11' },
  { restaurantId: ids.rest2, name: 'Truffle Mushroom Fettuccine', price: 749, category: 'Pasta & Entrees', available: true, description: 'House-made egg pasta tossed in a creamy wild mushroom sauce with black truffle oil and pecorino romano.', image: 'https://loremflickr.com/300/300/pasta?lock=12' },
  { restaurantId: ids.rest2, name: 'Classic Tiramisu', price: 299, category: 'Desserts', available: true, description: 'Layers of espresso-soaked ladyfingers, velvety mascarpone cream, and dark cocoa dusting.', image: 'https://loremflickr.com/300/300/dessert?lock=13' },
  { restaurantId: ids.rest2, name: 'Pepperoni Diavola', price: 699, category: 'Woodfired Pizza', available: true, description: 'Spicy pepperoni, chilli flakes, mozzarella and San Marzano tomato.', image: 'https://loremflickr.com/300/300/pizza?lock=14' },
  { restaurantId: ids.rest2, name: 'Quattro Formaggi', price: 749, category: 'Woodfired Pizza', available: true, description: 'Four-cheese white pizza with mozzarella, gorgonzola, fontina and parmesan.', image: 'https://loremflickr.com/300/300/pizza?lock=15' },
  { restaurantId: ids.rest2, name: 'Penne Arrabbiata', price: 549, category: 'Pasta & Entrees', available: true, description: 'Penne in a fiery garlic tomato sauce with chilli and fresh basil.', image: 'https://loremflickr.com/300/300/pasta?lock=16' },
  { restaurantId: ids.rest2, name: 'Spaghetti Aglio e Olio', price: 499, category: 'Pasta & Entrees', available: true, description: 'Spaghetti tossed with garlic, olive oil, chilli flakes and parsley.', image: 'https://loremflickr.com/300/300/pasta?lock=17' },
  { restaurantId: ids.rest2, name: 'Chicken Lasagne', price: 649, category: 'Pasta & Entrees', available: true, description: 'Layered pasta with chicken ragu, béchamel and molten cheese.', image: 'https://loremflickr.com/300/300/pasta?lock=18' },
  { restaurantId: ids.rest2, name: 'Bruschetta al Pomodoro', price: 349, category: 'Antipasti', available: true, description: 'Toasted ciabatta topped with marinated tomatoes, basil and olive oil.', image: 'https://loremflickr.com/300/300/bread?lock=19' },
  { restaurantId: ids.rest2, name: 'Garlic Bread with Cheese', price: 299, category: 'Antipasti', available: true, description: 'Woodfired garlic bread topped with molten mozzarella.', image: 'https://loremflickr.com/300/300/bread?lock=20' },
   // El Taco Loco (rest4)
  { restaurantId: ids.rest4, name: 'Birria Beef Tacos (3pcs)', price: 499, category: 'Tacos', available: true, description: 'Slow-braised beef in rich consommé, melted cheese, onions, cilantro, in corn tortillas. Served with dipping broth.', image: 'https://loremflickr.com/300/300/taco?lock=31' },

  { restaurantId: ids.rest4, name: 'Chicken Tinga Tacos (3pcs)', price: 449, category: 'Tacos', available: true, description: 'Shredded chipotle chicken, onions and cilantro in soft corn tortillas.', image: 'https://loremflickr.com/300/300/taco?lock=32' },
  { restaurantId: ids.rest4, name: 'Veg Fajita Tacos (3pcs)', price: 399, category: 'Tacos', available: true, description: 'Grilled peppers, onions and beans with salsa and guacamole.', image: 'https://loremflickr.com/300/300/taco?lock=33' },
  { restaurantId: ids.rest4, name: 'Loaded Beef Burrito', price: 499, category: 'Burritos', available: true, description: 'Rice, beans, cheese and spiced beef wrapped in a warm flour tortilla.', image: 'https://loremflickr.com/300/300/burrito?lock=34' },
  { restaurantId: ids.rest4, name: 'Chicken Quesadilla', price: 429, category: 'Quesadillas', available: true, description: 'Grilled tortilla stuffed with chicken and melted cheese.', image: 'https://loremflickr.com/300/300/quesadilla?lock=35' },
  { restaurantId: ids.rest4, name: 'Nachos Grande', price: 399, category: 'Starters', available: true, description: 'Tortilla chips loaded with cheese, jalapeños, salsa and sour cream.', image: 'https://loremflickr.com/300/300/appetizer?lock=36' },
  { restaurantId: ids.rest4, name: 'Chilli Con Carne', price: 449, category: 'Mains', available: true, description: 'Slow-cooked spiced beef and beans, served with tortilla chips.', image: 'https://loremflickr.com/300/300/dinner?lock=37' },
  { restaurantId: ids.rest4, name: 'Mexican Rice Bowl', price: 379, category: 'Bowls', available: true, description: 'Cilantro-lime rice with beans, corn, salsa and cheese.', image: 'https://loremflickr.com/300/300/rice?lock=38' },
  { restaurantId: ids.rest4, name: 'Guacamole & Chips', price: 299, category: 'Starters', available: true, description: 'Fresh smashed avocado with lime, served with crisp tortilla chips.', image: 'https://loremflickr.com/300/300/appetizer?lock=39' },
  { restaurantId: ids.rest4, name: 'Churros with Chocolate', price: 249, category: 'Desserts', available: true, description: 'Cinnamon-sugar churros with a warm dark chocolate dip.', image: 'https://loremflickr.com/300/300/dessert?lock=40' },
  // AB's Absolute Barbecues (rest5)
  { restaurantId: ids.rest5, name: 'Grilled Chicken Skewers', price: 649, category: 'Barbecue', available: true, description: 'Char-grilled chicken marinated in smoky paprika and herbs, served live off the grill.', image: 'https://loremflickr.com/300/300/barbecue?lock=41' },
  { restaurantId: ids.rest5, name: 'Cajun Spiced Prawns', price: 749, category: 'Seafood', available: true, description: 'Jumbo prawns tossed in Cajun spice and butter, flame-grilled to perfection.', image: 'https://loremflickr.com/300/300/seafood?lock=42' },
  { restaurantId: ids.rest5, name: 'Veg Kebab Platter', price: 549, category: 'Starters', available: true, description: 'Assorted paneer tikka, hariyali kebab and grilled mushrooms with mint chutney.', image: 'https://loremflickr.com/300/300/appetizer?lock=43' },

  { restaurantId: ids.rest5, name: 'Smoky Mutton Chops', price: 799, category: 'Barbecue', available: true, description: 'Slow-grilled mutton chops in a smoky pepper marinade.', image: 'https://loremflickr.com/300/300/barbecue?lock=44' },
  { restaurantId: ids.rest5, name: 'Grilled Fish Tikka', price: 699, category: 'Seafood', available: true, description: 'Basa fillets marinated in tandoori spices and flame-grilled.', image: 'https://loremflickr.com/300/300/seafood?lock=45' },
  { restaurantId: ids.rest5, name: 'Paneer Malai Tikka', price: 549, category: 'Starters', available: true, description: 'Creamy marinated paneer grilled till golden.', image: 'https://loremflickr.com/300/300/appetizer?lock=46' },
  { restaurantId: ids.rest5, name: 'Peri Peri Chicken Wings', price: 499, category: 'Starters', available: true, description: 'Char-grilled wings tossed in a fiery peri-peri glaze.', image: 'https://loremflickr.com/300/300/appetizer?lock=47' },
  { restaurantId: ids.rest5, name: 'Live Grilled Corn', price: 249, category: 'Starters', available: true, description: 'Charred corn brushed with herb butter and spices.', image: 'https://loremflickr.com/300/300/appetizer?lock=48' },
  { restaurantId: ids.rest5, name: 'BBQ Chicken Biryani', price: 599, category: 'Mains', available: true, description: 'Smoky grilled chicken layered into a fragrant dum biryani.', image: 'https://loremflickr.com/300/300/dinner?lock=49' },
  { restaurantId: ids.rest5, name: 'Sizzling Brownie', price: 349, category: 'Desserts', available: true, description: 'Warm chocolate brownie on a sizzler with vanilla ice cream.', image: 'https://loremflickr.com/300/300/dessert?lock=50' },
  // Barbeque Nation (rest6)
  { restaurantId: ids.rest6, name: 'Mutton Seekh Kebab', price: 699, category: 'Kebab', available: true, description: 'Minced mutton seasoned with garam masala, skewered and grilled in the tandoor.', image: 'https://loremflickr.com/300/300/kebab?lock=51' },
  { restaurantId: ids.rest6, name: 'Tandoori Broccoli', price: 449, category: 'Starters', available: true, description: 'Broccoli florets in a spiced hung-curd marinade, roasted in the clay oven.', image: 'https://loremflickr.com/300/300/appetizer?lock=52' },
  { restaurantId: ids.rest6, name: 'Hyderabadi Chicken Biryani', price: 549, category: 'Biryani', available: true, description: 'Fragrant basmati layered with spiced chicken, saffron and fried onions, dum-cooked.', image: 'https://loremflickr.com/300/300/biryani?lock=53' },

  { restaurantId: ids.rest6, name: 'Chicken Tangdi Kebab', price: 599, category: 'Kebab', available: true, description: 'Juicy chicken drumsticks in a spiced tandoori marinade.', image: 'https://loremflickr.com/300/300/kebab?lock=54' },
  { restaurantId: ids.rest6, name: 'Fish Ajwaini Tikka', price: 649, category: 'Kebab', available: true, description: 'Carom-spiced fish tikka grilled in the tandoor.', image: 'https://loremflickr.com/300/300/kebab?lock=55' },
  { restaurantId: ids.rest6, name: 'Cajun Potato', price: 299, category: 'Starters', available: true, description: 'Crispy fried potato wedges tossed in Cajun spice.', image: 'https://loremflickr.com/300/300/appetizer?lock=56' },
  { restaurantId: ids.rest6, name: 'Paneer Tikka', price: 499, category: 'Starters', available: true, description: 'Marinated paneer cubes with peppers and onions, grilled.', image: 'https://loremflickr.com/300/300/appetizer?lock=57' },
  { restaurantId: ids.rest6, name: 'Mutton Rogan Josh', price: 649, category: 'Mains', available: true, description: 'Aromatic Kashmiri mutton curry with a rich red gravy.', image: 'https://loremflickr.com/300/300/dinner?lock=58' },
  { restaurantId: ids.rest6, name: 'Dal Bukhara', price: 349, category: 'Mains', available: true, description: 'Slow-cooked black lentils finished with butter and cream.', image: 'https://loremflickr.com/300/300/dinner?lock=59' },
  { restaurantId: ids.rest6, name: 'Angoori Gulab Jamun', price: 199, category: 'Desserts', available: true, description: 'Bite-sized gulab jamuns in warm sugar syrup.', image: 'https://loremflickr.com/300/300/dessert?lock=60' },
  // Persian Darbar (rest7)
  { restaurantId: ids.rest7, name: 'Mutton Dum Biryani', price: 599, category: 'Biryani', available: true, description: 'Slow-cooked mutton biryani with long-grain rice, whole spices and caramelised onions.', image: 'https://loremflickr.com/300/300/biryani?lock=61' },
  { restaurantId: ids.rest7, name: 'Chicken Malai Tikka', price: 499, category: 'Kebab', available: true, description: 'Creamy cashew and cheese marinated chicken, grilled till tender and juicy.', image: 'https://loremflickr.com/300/300/kebab?lock=62' },
  { restaurantId: ids.rest7, name: 'Mughlai Chicken Curry', price: 549, category: 'Curries', available: true, description: 'Rich Mughlai gravy with almonds, cream and aromatic spices.', image: 'https://loremflickr.com/300/300/curry?lock=63' },

  { restaurantId: ids.rest7, name: 'Chicken Dum Biryani', price: 499, category: 'Biryani', available: true, description: 'Long-grain rice dum-cooked with spiced chicken and saffron.', image: 'https://loremflickr.com/300/300/biryani?lock=64' },
  { restaurantId: ids.rest7, name: 'Egg Biryani', price: 349, category: 'Biryani', available: true, description: 'Fragrant biryani with spiced boiled eggs and fried onions.', image: 'https://loremflickr.com/300/300/biryani?lock=65' },
  { restaurantId: ids.rest7, name: 'Mutton Seekh Kebab', price: 599, category: 'Kebab', available: true, description: 'Minced mutton skewers grilled with Mughlai spices.', image: 'https://loremflickr.com/300/300/kebab?lock=66' },
  { restaurantId: ids.rest7, name: 'Chicken Reshmi Kebab', price: 499, category: 'Kebab', available: true, description: 'Silky cream and cheese marinated chicken kebabs.', image: 'https://loremflickr.com/300/300/kebab?lock=67' },
  { restaurantId: ids.rest7, name: 'Mutton Nihari', price: 649, category: 'Curries', available: true, description: 'Slow-cooked mutton shank stew with aromatic spices.', image: 'https://loremflickr.com/300/300/curry?lock=68' },
  { restaurantId: ids.rest7, name: 'Butter Chicken', price: 549, category: 'Curries', available: true, description: 'Tandoori chicken in a creamy tomato-butter gravy.', image: 'https://loremflickr.com/300/300/curry?lock=69' },
  { restaurantId: ids.rest7, name: 'Sheer Khurma', price: 199, category: 'Desserts', available: true, description: 'Vermicelli pudding with milk, dates and dry fruits.', image: 'https://loremflickr.com/300/300/dessert?lock=70' },
  // Mainland China (rest8)
  { restaurantId: ids.rest8, name: 'Kung Pao Chicken', price: 549, category: 'Chinese', available: true, description: 'Diced chicken wok-tossed with dried chillies, peanuts and Szechuan pepper.', image: 'https://loremflickr.com/300/300/chinese?lock=71' },
  { restaurantId: ids.rest8, name: 'Veg Hakka Noodles', price: 349, category: 'Noodles', available: true, description: 'Stir-fried noodles with julienned vegetables in a light soy garlic sauce.', image: 'https://loremflickr.com/300/300/noodles?lock=72' },
  { restaurantId: ids.rest8, name: 'Prawn Crystal Dumplings', price: 649, category: 'Dim Sum', available: true, description: 'Steamed translucent dumplings filled with prawns and water chestnut.', image: 'https://loremflickr.com/300/300/dumplings?lock=73' },

  { restaurantId: ids.rest8, name: 'Chilli Chicken', price: 499, category: 'Chinese', available: true, description: 'Crispy chicken tossed with peppers, onions and a spicy soy glaze.', image: 'https://loremflickr.com/300/300/chinese?lock=74' },
  { restaurantId: ids.rest8, name: 'Veg Manchurian', price: 399, category: 'Chinese', available: true, description: 'Fried vegetable balls in a tangy garlic Manchurian sauce.', image: 'https://loremflickr.com/300/300/chinese?lock=75' },
  { restaurantId: ids.rest8, name: 'Schezwan Fried Rice', price: 379, category: 'Rice', available: true, description: 'Wok-tossed rice with vegetables and fiery Schezwan sauce.', image: 'https://loremflickr.com/300/300/rice?lock=76' },
  { restaurantId: ids.rest8, name: 'Chicken Chow Mein', price: 399, category: 'Noodles', available: true, description: 'Stir-fried noodles with chicken and crunchy vegetables.', image: 'https://loremflickr.com/300/300/noodles?lock=77' },
  { restaurantId: ids.rest8, name: 'Steamed Veg Momos (6pcs)', price: 299, category: 'Dim Sum', available: true, description: 'Delicate steamed dumplings with a spiced vegetable filling.', image: 'https://loremflickr.com/300/300/dumplings?lock=78' },
  { restaurantId: ids.rest8, name: 'Honey Chilli Prawns', price: 649, category: 'Seafood', available: true, description: 'Crispy prawns glazed in a sweet-and-spicy honey chilli sauce.', image: 'https://loremflickr.com/300/300/seafood?lock=79' },
  { restaurantId: ids.rest8, name: 'Darsaan with Ice Cream', price: 299, category: 'Desserts', available: true, description: 'Crispy honey-glazed noodles served with vanilla ice cream.', image: 'https://loremflickr.com/300/300/dessert?lock=80' },
  // Vaango (rest9)
  { restaurantId: ids.rest9, name: 'Podi Masala Dosa', price: 249, category: 'South Indian', available: true, description: 'Crispy dosa smeared with spicy podi and stuffed with buttery potato masala.', image: 'https://loremflickr.com/300/300/dosa?lock=81' },
  { restaurantId: ids.rest9, name: 'Hyderabadi Veg Biryani', price: 329, category: 'Biryani', available: true, description: 'Aromatic vegetable dum biryani served with raita and mirchi ka salan.', image: 'https://loremflickr.com/300/300/biryani?lock=82' },
  { restaurantId: ids.rest9, name: 'Filter Coffee', price: 99, category: 'Beverages', available: true, description: 'Authentic South Indian filter coffee brewed strong and frothy.', image: 'https://loremflickr.com/300/300/drinks?lock=83' },

  { restaurantId: ids.rest9, name: 'Plain Masala Dosa', price: 199, category: 'South Indian', available: true, description: 'Crispy rice crepe stuffed with spiced potato masala.', image: 'https://loremflickr.com/300/300/dosa?lock=84' },
  { restaurantId: ids.rest9, name: 'Idli Sambar (3pcs)', price: 149, category: 'South Indian', available: true, description: 'Steamed rice cakes with lentil sambar and coconut chutney.', image: 'https://loremflickr.com/300/300/dosa?lock=85' },
  { restaurantId: ids.rest9, name: 'Medu Vada (2pcs)', price: 129, category: 'South Indian', available: true, description: 'Crisp fried lentil doughnuts with sambar and chutney.', image: 'https://loremflickr.com/300/300/dosa?lock=86' },
  { restaurantId: ids.rest9, name: 'Ghee Pongal', price: 179, category: 'South Indian', available: true, description: 'Comforting rice and lentil pongal tempered with ghee and pepper.', image: 'https://loremflickr.com/300/300/dosa?lock=87' },
  { restaurantId: ids.rest9, name: 'Chicken Chettinad', price: 399, category: 'Curries', available: true, description: 'Spicy Chettinad chicken curry with roasted spices.', image: 'https://loremflickr.com/300/300/curry?lock=88' },
  { restaurantId: ids.rest9, name: 'Curd Rice', price: 149, category: 'South Indian', available: true, description: 'Soft rice folded with yoghurt and a curry-leaf tempering.', image: 'https://loremflickr.com/300/300/dosa?lock=89' },
  { restaurantId: ids.rest9, name: 'Mysore Masala Uttapam', price: 229, category: 'South Indian', available: true, description: 'Thick savoury pancake with spicy podi and onions.', image: 'https://loremflickr.com/300/300/dosa?lock=90' },
  // Malaka Spice (rest10)
  { restaurantId: ids.rest10, name: 'Thai Green Curry', price: 599, category: 'Thai', available: true, description: 'Fragrant green curry with coconut milk, basil and your choice of chicken or veg.', image: 'https://loremflickr.com/300/300/thai?lock=91' },
  { restaurantId: ids.rest10, name: 'Nasi Goreng', price: 549, category: 'Malaysian', available: true, description: 'Malaysian-style fried rice with prawns, chicken and a sunny-side-up egg.', image: 'https://loremflickr.com/300/300/noodles?lock=92' },
  { restaurantId: ids.rest10, name: 'Chilli Basil Prawns', price: 749, category: 'Seafood', available: true, description: 'Wok-fired prawns with holy basil, bird’s eye chilli and garlic.', image: 'https://loremflickr.com/300/300/seafood?lock=93' },

  { restaurantId: ids.rest10, name: 'Thai Red Curry', price: 599, category: 'Thai', available: true, description: 'Spicy red curry with coconut milk, bamboo shoots and basil.', image: 'https://loremflickr.com/300/300/thai?lock=94' },
  { restaurantId: ids.rest10, name: 'Tom Yum Soup', price: 349, category: 'Soups', available: true, description: 'Hot-and-sour lemongrass broth with prawns and mushrooms.', image: 'https://loremflickr.com/300/300/soup?lock=95' },
  { restaurantId: ids.rest10, name: 'Pad Thai Noodles', price: 499, category: 'Noodles', available: true, description: 'Stir-fried rice noodles with peanuts, egg and tamarind.', image: 'https://loremflickr.com/300/300/noodles?lock=96' },
  { restaurantId: ids.rest10, name: 'Malaysian Laksa', price: 549, category: 'Mains', available: true, description: 'Rice noodles in a spiced coconut curry broth with chicken.', image: 'https://loremflickr.com/300/300/dinner?lock=97' },
  { restaurantId: ids.rest10, name: 'Crispy Chilli Basil Chicken', price: 549, category: 'Mains', available: true, description: 'Wok-fried chicken with holy basil and bird’s eye chilli.', image: 'https://loremflickr.com/300/300/dinner?lock=98' },
  { restaurantId: ids.rest10, name: 'Asian Slaw Salad', price: 349, category: 'Starters', available: true, description: 'Crunchy vegetables in a sesame-lime dressing.', image: 'https://loremflickr.com/300/300/appetizer?lock=99' },
  { restaurantId: ids.rest10, name: 'Sticky Rice with Mango', price: 299, category: 'Desserts', available: true, description: 'Sweet coconut sticky rice with fresh mango.', image: 'https://loremflickr.com/300/300/dessert?lock=100' },
  // The Flour Works (rest11)
  { restaurantId: ids.rest11, name: 'The Big Breakfast', price: 549, category: 'Breakfast', available: true, description: 'Eggs your way, sausages, hash browns, grilled tomato, beans and sourdough toast.', image: 'https://loremflickr.com/300/300/breakfast?lock=101' },
  { restaurantId: ids.rest11, name: 'Truffle Cheese Toast', price: 399, category: 'Cafe', available: true, description: 'Toasted sourdough with molten cheese and a drizzle of truffle oil.', image: 'https://loremflickr.com/300/300/sandwich?lock=102' },
  { restaurantId: ids.rest11, name: 'Belgian Waffles', price: 349, category: 'Desserts', available: true, description: 'Golden waffles with maple syrup, fresh berries and vanilla cream.', image: 'https://loremflickr.com/300/300/dessert?lock=103' },

  { restaurantId: ids.rest11, name: 'Eggs Benedict', price: 449, category: 'Breakfast', available: true, description: 'Poached eggs and ham on English muffins with hollandaise.', image: 'https://loremflickr.com/300/300/breakfast?lock=104' },
  { restaurantId: ids.rest11, name: 'Avocado Toast', price: 399, category: 'Breakfast', available: true, description: 'Smashed avocado on sourdough with chilli flakes and feta.', image: 'https://loremflickr.com/300/300/breakfast?lock=105' },
  { restaurantId: ids.rest11, name: 'Pancake Stack', price: 349, category: 'Breakfast', available: true, description: 'Fluffy buttermilk pancakes with maple syrup and butter.', image: 'https://loremflickr.com/300/300/breakfast?lock=106' },
  { restaurantId: ids.rest11, name: 'Chicken Club Sandwich', price: 429, category: 'Sandwiches', available: true, description: 'Triple-decker with grilled chicken, bacon, egg and salad.', image: 'https://loremflickr.com/300/300/sandwich?lock=107' },
  { restaurantId: ids.rest11, name: 'Penne Alfredo', price: 499, category: 'Mains', available: true, description: 'Creamy parmesan penne with garlic and herbs.', image: 'https://loremflickr.com/300/300/dinner?lock=108' },
  { restaurantId: ids.rest11, name: 'Cappuccino', price: 199, category: 'Beverages', available: true, description: 'Rich espresso topped with velvety steamed milk foam.', image: 'https://loremflickr.com/300/300/drinks?lock=109' },
  { restaurantId: ids.rest11, name: 'New York Cheesecake', price: 349, category: 'Desserts', available: true, description: 'Baked vanilla cheesecake on a buttery biscuit base.', image: 'https://loremflickr.com/300/300/dessert?lock=110' },
  // Terttulia (rest12)
  { restaurantId: ids.rest12, name: 'Peri Peri Chicken', price: 599, category: 'Continental', available: true, description: 'Half chicken grilled in fiery peri-peri sauce with herbed rice.', image: 'https://loremflickr.com/300/300/steak?lock=111' },
  { restaurantId: ids.rest12, name: 'Wild Mushroom Risotto', price: 549, category: 'Mains', available: true, description: 'Creamy arborio risotto with wild mushrooms and parmesan.', image: 'https://loremflickr.com/300/300/dinner?lock=112' },
  { restaurantId: ids.rest12, name: 'Virgin Sangria', price: 299, category: 'Beverages', available: true, description: 'Refreshing non-alcoholic sangria with citrus and berries.', image: 'https://loremflickr.com/300/300/drinks?lock=113' },

  { restaurantId: ids.rest12, name: 'Grilled Fish & Chips', price: 599, category: 'Mains', available: true, description: 'Beer-battered fish with fries and tartare sauce.', image: 'https://loremflickr.com/300/300/dinner?lock=114' },
  { restaurantId: ids.rest12, name: 'BBQ Pork Ribs', price: 749, category: 'Mains', available: true, description: 'Slow-cooked ribs glazed in a smoky barbecue sauce.', image: 'https://loremflickr.com/300/300/dinner?lock=115' },
  { restaurantId: ids.rest12, name: 'Caesar Salad', price: 399, category: 'Starters', available: true, description: 'Crisp romaine, parmesan, croutons and Caesar dressing.', image: 'https://loremflickr.com/300/300/appetizer?lock=116' },
  { restaurantId: ids.rest12, name: 'Penne Primavera', price: 499, category: 'Mains', available: true, description: 'Penne with seasonal vegetables in a light tomato basil sauce.', image: 'https://loremflickr.com/300/300/dinner?lock=117' },
  { restaurantId: ids.rest12, name: 'Chicken Stroganoff', price: 599, category: 'Mains', available: true, description: 'Chicken in a creamy mushroom sauce served with rice.', image: 'https://loremflickr.com/300/300/dinner?lock=118' },
  { restaurantId: ids.rest12, name: 'Loaded Cheese Fries', price: 349, category: 'Starters', available: true, description: 'Crispy fries topped with cheese sauce and jalapeños.', image: 'https://loremflickr.com/300/300/appetizer?lock=119' },
  { restaurantId: ids.rest12, name: 'Chocolate Lava Cake', price: 349, category: 'Desserts', available: true, description: 'Warm chocolate cake with a molten centre and ice cream.', image: 'https://loremflickr.com/300/300/dessert?lock=120' },
  // Effingut Brewerkz (rest13)
  { restaurantId: ids.rest13, name: 'Loaded Nachos', price: 449, category: 'Starters', available: true, description: 'Corn nachos piled with cheese sauce, jalapeños, salsa and sour cream.', image: 'https://loremflickr.com/300/300/appetizer?lock=121' },
  { restaurantId: ids.rest13, name: 'BBQ Chicken Pizza', price: 599, category: 'Pizza', available: true, description: 'Thin-crust pizza with smoky BBQ chicken, onions and mozzarella.', image: 'https://loremflickr.com/300/300/pizza?lock=122' },
  { restaurantId: ids.rest13, name: 'Craft Root Beer', price: 249, category: 'Beverages', available: true, description: 'House-brewed non-alcoholic root beer, chilled and fizzy.', image: 'https://loremflickr.com/300/300/drinks?lock=123' },

  { restaurantId: ids.rest13, name: 'Margherita Pizza', price: 499, category: 'Pizza', available: true, description: 'Classic tomato, mozzarella and basil woodfired pizza.', image: 'https://loremflickr.com/300/300/pizza?lock=124' },
  { restaurantId: ids.rest13, name: 'Peri Peri Chicken Wings', price: 449, category: 'Starters', available: true, description: 'Grilled wings tossed in a tangy peri-peri sauce.', image: 'https://loremflickr.com/300/300/appetizer?lock=125' },
  { restaurantId: ids.rest13, name: 'Loaded Cheese Burger', price: 549, category: 'Burgers', available: true, description: 'Grilled chicken patty with cheese, lettuce and house sauce.', image: 'https://loremflickr.com/300/300/burger?lock=126' },
  { restaurantId: ids.rest13, name: 'Chicken Steak', price: 649, category: 'Mains', available: true, description: 'Grilled chicken steak with pepper sauce and mash.', image: 'https://loremflickr.com/300/300/dinner?lock=127' },
  { restaurantId: ids.rest13, name: 'Fish & Chips', price: 599, category: 'Mains', available: true, description: 'Crispy battered fish with fries and tartare sauce.', image: 'https://loremflickr.com/300/300/dinner?lock=128' },
  { restaurantId: ids.rest13, name: 'Onion Rings', price: 249, category: 'Starters', available: true, description: 'Crunchy golden-fried onion rings with dip.', image: 'https://loremflickr.com/300/300/appetizer?lock=129' },
  { restaurantId: ids.rest13, name: 'Choco Brownie Sundae', price: 299, category: 'Desserts', available: true, description: 'Warm brownie with ice cream and chocolate sauce.', image: 'https://loremflickr.com/300/300/dessert?lock=130' },
  // Elephant & Co. (rest14)
  { restaurantId: ids.rest14, name: 'Classic Smash Burger', price: 499, category: 'American', available: true, description: 'Double smashed patties, cheddar, pickles and house sauce in a brioche bun.', image: 'https://loremflickr.com/300/300/burger?lock=131' },
  { restaurantId: ids.rest14, name: 'Buffalo Wings', price: 449, category: 'Starters', available: true, description: 'Crispy chicken wings tossed in tangy buffalo sauce with blue-cheese dip.', image: 'https://loremflickr.com/300/300/appetizer?lock=132' },
  { restaurantId: ids.rest14, name: 'Mac & Cheese', price: 399, category: 'Mains', available: true, description: 'Elbow pasta baked in a rich three-cheese béchamel with a crumb crust.', image: 'https://loremflickr.com/300/300/dinner?lock=133' },

  { restaurantId: ids.rest14, name: 'BBQ Bacon Burger', price: 549, category: 'American', available: true, description: 'Beef patty with bacon, cheddar and smoky BBQ sauce.', image: 'https://loremflickr.com/300/300/burger?lock=134' },
  { restaurantId: ids.rest14, name: 'Crispy Chicken Burger', price: 499, category: 'American', available: true, description: 'Fried chicken fillet with slaw and chipotle mayo.', image: 'https://loremflickr.com/300/300/burger?lock=135' },
  { restaurantId: ids.rest14, name: 'Loaded Fries', price: 299, category: 'Starters', available: true, description: 'Fries topped with cheese, jalapeños and sour cream.', image: 'https://loremflickr.com/300/300/appetizer?lock=136' },
  { restaurantId: ids.rest14, name: 'Pulled Pork Sandwich', price: 549, category: 'Sandwiches', available: true, description: 'Slow-cooked pulled pork with slaw in a brioche bun.', image: 'https://loremflickr.com/300/300/sandwich?lock=137' },
  { restaurantId: ids.rest14, name: 'Chicken Caesar Salad', price: 449, category: 'Salads', available: true, description: 'Grilled chicken, romaine, parmesan and Caesar dressing.', image: 'https://loremflickr.com/300/300/salad?lock=138' },
  { restaurantId: ids.rest14, name: 'BBQ Chicken Wings', price: 449, category: 'Starters', available: true, description: 'Grilled wings glazed in a smoky barbecue sauce.', image: 'https://loremflickr.com/300/300/appetizer?lock=139' },
  { restaurantId: ids.rest14, name: 'Chocolate Milkshake', price: 249, category: 'Beverages', available: true, description: 'Thick chocolate shake topped with whipped cream.', image: 'https://loremflickr.com/300/300/drinks?lock=140' },
  // German Bakery (rest15)
  { restaurantId: ids.rest15, name: 'Shakshuka', price: 449, category: 'Breakfast', available: true, description: 'Eggs poached in a spiced tomato and pepper sauce, served with toasted bread.', image: 'https://loremflickr.com/300/300/breakfast?lock=141' },
  { restaurantId: ids.rest15, name: 'Chocolate Croissant', price: 199, category: 'Bakery', available: true, description: 'Flaky butter croissant with a molten dark-chocolate centre.', image: 'https://loremflickr.com/300/300/pastry?lock=142' },
  { restaurantId: ids.rest15, name: 'Cold Brew Coffee', price: 249, category: 'Beverages', available: true, description: 'Slow-steeped 18-hour cold brew served over ice.', image: 'https://loremflickr.com/300/300/drinks?lock=143' },
  { restaurantId: ids.rest15, name: 'Eggs Florentine', price: 399, category: 'Breakfast', available: true, description: 'Poached eggs on spinach and muffins with hollandaise.', image: 'https://loremflickr.com/300/300/breakfast?lock=144' },
  { restaurantId: ids.rest15, name: 'Almond Danish', price: 179, category: 'Bakery', available: true, description: 'Flaky pastry filled with almond cream and sliced almonds.', image: 'https://loremflickr.com/300/300/pastry?lock=145' },
  { restaurantId: ids.rest15, name: 'Blueberry Muffin', price: 149, category: 'Bakery', available: true, description: 'Moist muffin bursting with fresh blueberries.', image: 'https://loremflickr.com/300/300/pastry?lock=146' },
  { restaurantId: ids.rest15, name: 'Cinnamon Roll', price: 169, category: 'Bakery', available: true, description: 'Soft swirl bun with cinnamon and cream-cheese glaze.', image: 'https://loremflickr.com/300/300/pastry?lock=147' },
  { restaurantId: ids.rest15, name: 'Veg Panini', price: 349, category: 'Sandwiches', available: true, description: 'Grilled panini with roasted vegetables and cheese.', image: 'https://loremflickr.com/300/300/sandwich?lock=148' },
  { restaurantId: ids.rest15, name: 'Cappuccino', price: 179, category: 'Beverages', available: true, description: 'Espresso with steamed milk and a foam heart.', image: 'https://loremflickr.com/300/300/drinks?lock=149' },
  { restaurantId: ids.rest15, name: 'Red Velvet Cake Slice', price: 249, category: 'Desserts', available: true, description: 'Moist red velvet with cream-cheese frosting.', image: 'https://loremflickr.com/300/300/dessert?lock=150' },

  // Goodluck Cafe (rest16)
  { restaurantId: ids.rest16, name: 'Bun Maska', price: 79, category: 'Breakfast', available: true, description: 'Soft bun slathered with fresh butter, an Irani cafe classic.', image: 'https://loremflickr.com/300/300/breakfast?lock=151' },
  { restaurantId: ids.rest16, name: 'Irani Chai', price: 49, category: 'Beverages', available: true, description: 'Sweet milky tea brewed the traditional Irani way.', image: 'https://loremflickr.com/300/300/drinks?lock=152' },
  { restaurantId: ids.rest16, name: 'Kheema Pav', price: 199, category: 'Breakfast', available: true, description: 'Spiced minced mutton served with buttered pav.', image: 'https://loremflickr.com/300/300/breakfast?lock=153' },
  { restaurantId: ids.rest16, name: 'Brun Maska with Chai', price: 99, category: 'Breakfast', available: true, description: 'Crusty brun bread with butter and a cup of chai.', image: 'https://loremflickr.com/300/300/breakfast?lock=154' },
  { restaurantId: ids.rest16, name: 'Cheese Omelette Pav', price: 179, category: 'Breakfast', available: true, description: 'Fluffy cheese omelette served with soft pav.', image: 'https://loremflickr.com/300/300/breakfast?lock=155' },
  { restaurantId: ids.rest16, name: 'Chicken Berry Pulao', price: 349, category: 'Mains', available: true, description: 'Fragrant pulao with barberries and spiced chicken.', image: 'https://loremflickr.com/300/300/dinner?lock=156' },
  { restaurantId: ids.rest16, name: 'Mutton Biryani', price: 399, category: 'Mains', available: true, description: 'Slow-cooked mutton biryani with aromatic spices.', image: 'https://loremflickr.com/300/300/dinner?lock=157' },
  { restaurantId: ids.rest16, name: 'Caramel Custard', price: 129, category: 'Desserts', available: true, description: 'Silky baked custard with a caramel glaze.', image: 'https://loremflickr.com/300/300/dessert?lock=158' },
  { restaurantId: ids.rest16, name: 'Mawa Cake', price: 89, category: 'Bakery', available: true, description: 'Rich Irani-style mawa tea cake with cardamom.', image: 'https://loremflickr.com/300/300/pastry?lock=159' },
  { restaurantId: ids.rest16, name: 'Masala Omelette', price: 149, category: 'Breakfast', available: true, description: 'Spiced three-egg omelette with onions and green chillies.', image: 'https://loremflickr.com/300/300/breakfast?lock=160' },

  // Shabree (rest17)
  { restaurantId: ids.rest17, name: 'Shabree Special Thali', price: 399, category: 'Thali', available: true, description: 'Unlimited Maharashtrian thali with bhaji, dal, rice, bhakri and sweet.', image: 'https://loremflickr.com/300/300/curry?lock=161' },
  { restaurantId: ids.rest17, name: 'Puran Poli', price: 149, category: 'Sweets', available: true, description: 'Sweet flatbread stuffed with jaggery and lentils, served with ghee.', image: 'https://loremflickr.com/300/300/dessert?lock=162' },
  { restaurantId: ids.rest17, name: 'Misal Pav', price: 179, category: 'Snacks', available: true, description: 'Spicy sprout curry topped with farsan, served with pav.', image: 'https://loremflickr.com/300/300/snacks?lock=163' },
  { restaurantId: ids.rest17, name: 'Bharli Vangi', price: 249, category: 'Mains', available: true, description: 'Stuffed brinjal in a spiced peanut-coconut masala.', image: 'https://loremflickr.com/300/300/dinner?lock=164' },
  { restaurantId: ids.rest17, name: 'Zunka Bhakri', price: 199, category: 'Mains', available: true, description: 'Spiced gram-flour zunka with millet bhakri.', image: 'https://loremflickr.com/300/300/dinner?lock=165' },
  { restaurantId: ids.rest17, name: 'Sabudana Khichdi', price: 169, category: 'Snacks', available: true, description: 'Sago pearls tossed with peanuts, potato and cumin.', image: 'https://loremflickr.com/300/300/snacks?lock=166' },
  { restaurantId: ids.rest17, name: 'Kolhapuri Veg', price: 279, category: 'Mains', available: true, description: 'Mixed vegetables in a fiery Kolhapuri masala.', image: 'https://loremflickr.com/300/300/dinner?lock=167' },
  { restaurantId: ids.rest17, name: 'Solkadhi', price: 89, category: 'Beverages', available: true, description: 'Cooling kokum and coconut milk drink.', image: 'https://loremflickr.com/300/300/drinks?lock=168' },
  { restaurantId: ids.rest17, name: 'Modak (2pcs)', price: 129, category: 'Sweets', available: true, description: 'Steamed rice dumplings filled with coconut and jaggery.', image: 'https://loremflickr.com/300/300/dessert?lock=169' },
  { restaurantId: ids.rest17, name: 'Amti Bhaat', price: 199, category: 'Mains', available: true, description: 'Tangy Maharashtrian dal served over steamed rice.', image: 'https://loremflickr.com/300/300/dinner?lock=170' },

  // Kobe Sizzlers (rest18)
  { restaurantId: ids.rest18, name: 'Chicken Steak Sizzler', price: 549, category: 'Sizzlers', available: true, description: 'Grilled chicken steak sizzling on a hotplate with veg and rice.', image: 'https://loremflickr.com/300/300/steak?lock=171' },
  { restaurantId: ids.rest18, name: 'Paneer Tikka Sizzler', price: 499, category: 'Sizzlers', available: true, description: 'Marinated grilled paneer with sautéed veg on a sizzling platter.', image: 'https://loremflickr.com/300/300/steak?lock=172' },
  { restaurantId: ids.rest18, name: 'Fish Grill Sizzler', price: 649, category: 'Sizzlers', available: true, description: 'Grilled fish fillet with herbed butter, veg and fries.', image: 'https://loremflickr.com/300/300/steak?lock=173' },
  { restaurantId: ids.rest18, name: 'Mixed Grill Sizzler', price: 749, category: 'Sizzlers', available: true, description: 'Assorted grilled meats with veg, rice and pepper sauce.', image: 'https://loremflickr.com/300/300/steak?lock=174' },
  { restaurantId: ids.rest18, name: 'Veg Schezwan Sizzler', price: 449, category: 'Sizzlers', available: true, description: 'Crispy veg patties with Schezwan noodles on a sizzler.', image: 'https://loremflickr.com/300/300/steak?lock=175' },
  { restaurantId: ids.rest18, name: 'Mushroom Steak Sizzler', price: 499, category: 'Sizzlers', available: true, description: 'Grilled mushroom steak with pepper sauce and veg.', image: 'https://loremflickr.com/300/300/steak?lock=176' },
  { restaurantId: ids.rest18, name: 'Chicken Stroganoff', price: 549, category: 'Mains', available: true, description: 'Chicken in a creamy mushroom sauce with buttered rice.', image: 'https://loremflickr.com/300/300/dinner?lock=177' },
  { restaurantId: ids.rest18, name: 'Grilled Prawns Platter', price: 799, category: 'Seafood', available: true, description: 'Garlic-butter grilled prawns with veg and rice.', image: 'https://loremflickr.com/300/300/seafood?lock=178' },
  { restaurantId: ids.rest18, name: 'Brownie Sizzler', price: 349, category: 'Desserts', available: true, description: 'Hot brownie on a sizzler with molten chocolate and ice cream.', image: 'https://loremflickr.com/300/300/dessert?lock=179' },
  { restaurantId: ids.rest18, name: 'Cold Coffee', price: 199, category: 'Beverages', available: true, description: 'Chilled blended coffee topped with cream.', image: 'https://loremflickr.com/300/300/drinks?lock=180' },

  // SantéSpa Cuisine (rest19)
  { restaurantId: ids.rest19, name: 'Grilled Chicken Salad', price: 449, category: 'Salads', available: true, description: 'Grilled chicken over greens with cherry tomatoes and vinaigrette.', image: 'https://loremflickr.com/300/300/salad?lock=181' },
  { restaurantId: ids.rest19, name: 'Quinoa Buddha Bowl', price: 429, category: 'Bowls', available: true, description: 'Quinoa, roasted veg, chickpeas and tahini dressing.', image: 'https://loremflickr.com/300/300/rice?lock=182' },
  { restaurantId: ids.rest19, name: 'Greek Salad', price: 349, category: 'Salads', available: true, description: 'Cucumber, tomato, olives and feta in an olive oil dressing.', image: 'https://loremflickr.com/300/300/salad?lock=183' },
  { restaurantId: ids.rest19, name: 'Avocado & Egg Toast', price: 399, category: 'Breakfast', available: true, description: 'Multigrain toast with avocado, poached egg and seeds.', image: 'https://loremflickr.com/300/300/breakfast?lock=184' },
  { restaurantId: ids.rest19, name: 'Grilled Fish with Veg', price: 549, category: 'Mains', available: true, description: 'Herb-grilled fish fillet with steamed seasonal vegetables.', image: 'https://loremflickr.com/300/300/dinner?lock=185' },
  { restaurantId: ids.rest19, name: 'Zucchini Noodle Pesto', price: 399, category: 'Mains', available: true, description: 'Spiralised zucchini tossed in fresh basil pesto.', image: 'https://loremflickr.com/300/300/dinner?lock=186' },
  { restaurantId: ids.rest19, name: 'Chicken Wrap', price: 379, category: 'Wraps', available: true, description: 'Grilled chicken, veg and hummus in a whole-wheat wrap.', image: 'https://loremflickr.com/300/300/wrap?lock=187' },
  { restaurantId: ids.rest19, name: 'Detox Green Smoothie', price: 249, category: 'Beverages', available: true, description: 'Spinach, apple, cucumber and mint blended fresh.', image: 'https://loremflickr.com/300/300/drinks?lock=188' },
  { restaurantId: ids.rest19, name: 'Berry Yoghurt Parfait', price: 279, category: 'Desserts', available: true, description: 'Layered yoghurt with granola and fresh berries.', image: 'https://loremflickr.com/300/300/dessert?lock=189' },
  { restaurantId: ids.rest19, name: 'Vegan Protein Bowl', price: 429, category: 'Bowls', available: true, description: 'Tofu, brown rice, edamame and greens with soy dressing.', image: 'https://loremflickr.com/300/300/rice?lock=190' },

  // Blue Nile (rest20)
  { restaurantId: ids.rest20, name: 'Chicken Hyderabadi Biryani', price: 449, category: 'Biryani', available: true, description: 'Dum biryani with spiced chicken, saffron and fried onions.', image: 'https://loremflickr.com/300/300/biryani?lock=191' },
  { restaurantId: ids.rest20, name: 'Mutton Biryani', price: 549, category: 'Biryani', available: true, description: 'Slow-cooked mutton biryani with long-grain basmati.', image: 'https://loremflickr.com/300/300/biryani?lock=192' },
  { restaurantId: ids.rest20, name: 'Chicken Tikka', price: 429, category: 'Kebab', available: true, description: 'Char-grilled marinated chicken tikka with mint chutney.', image: 'https://loremflickr.com/300/300/kebab?lock=193' },
  { restaurantId: ids.rest20, name: 'Mutton Boti Kebab', price: 549, category: 'Kebab', available: true, description: 'Tender mutton chunks grilled with Mughlai spices.', image: 'https://loremflickr.com/300/300/kebab?lock=194' },
  { restaurantId: ids.rest20, name: 'Butter Chicken', price: 499, category: 'Curries', available: true, description: 'Tandoori chicken in a rich creamy tomato gravy.', image: 'https://loremflickr.com/300/300/curry?lock=195' },
  { restaurantId: ids.rest20, name: 'Chicken Changezi', price: 499, category: 'Curries', available: true, description: 'Chicken in a spiced onion-tomato Mughlai gravy.', image: 'https://loremflickr.com/300/300/curry?lock=196' },
  { restaurantId: ids.rest20, name: 'Tandoori Roti', price: 40, category: 'Breads', available: true, description: 'Whole-wheat flatbread from the clay oven.', image: 'https://loremflickr.com/300/300/bread?lock=197' },
  { restaurantId: ids.rest20, name: 'Rumali Roti', price: 45, category: 'Breads', available: true, description: 'Thin handkerchief bread cooked on an inverted griddle.', image: 'https://loremflickr.com/300/300/bread?lock=198' },
  { restaurantId: ids.rest20, name: 'Chicken Shawarma Roll', price: 249, category: 'Rolls', available: true, description: 'Spiced chicken, garlic sauce and veg in a soft roll.', image: 'https://loremflickr.com/300/300/wrap?lock=199' },
  { restaurantId: ids.rest20, name: 'Phirni', price: 149, category: 'Desserts', available: true, description: 'Creamy ground-rice pudding flavoured with cardamom.', image: 'https://loremflickr.com/300/300/dessert?lock=200' },
];

const reviews = [
  {
    restaurantId: ids.rest1,
    userId: ids.cust1,
    userName: 'Aarav Kulkarni',
    rating: 5,
    text: 'The Tonkotsu Ramen is absolutely rich and authentic. It tastes like it was brewed straight in Tokyo. Fast delivery too!',
    date: '2026-06-18',
  },
  {
    restaurantId: ids.rest2,
    userId: ids.cust1,
    userName: 'Aarav Kulkarni',
    rating: 4,
    text: 'Stunning Neapolitan pizza crust. The truffle pasta was a bit heavy on cream, but the tiramisu made up for it!',
    date: '2026-06-19',
  },
];

const events = [
  {
    title: 'Grand Sushi Masterclass',
    restaurantId: ids.rest1,
    restaurantName: 'Sakura Sushi & Ramen',
    date: '2026-07-02',
    description:
      'Learn the art of crafting sushi rolls, nigiri, and selecting sashimi-grade fish from Master Chef Kenji himself. Includes saké pairing.',
    price: 2499,
    image: 'https://images.unsplash.com/photo-1611143669185-af224c5e3252?w=600',
    availableTickets: 12,
  },
  {
    title: 'Woodfired Pizza & Wine Night',
    restaurantId: ids.rest2,
    restaurantName: 'Luigi’s Artisanal Pizza',
    date: '2026-07-10',
    description:
      'Enjoy a curated 4-course pizza degustation menu matched with premium Italian wines, hosted by sommelier Luigi Rossi.',
    price: 1999,
    image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=600',
    availableTickets: 25,
  },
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
    Review.deleteMany({}),
    FoodEvent.deleteMany({}),
    Reservation.deleteMany({}),
    BookedTicket.deleteMany({}),
  ]);

  await User.insertMany(users);
  await Restaurant.insertMany(restaurants);
  await MenuItem.insertMany(menuItems);
  await Review.insertMany(reviews);
  await FoodEvent.insertMany(events);

  // eslint-disable-next-line no-console
  console.log(
    `[seed] Inserted ${users.length} users, ${restaurants.length} restaurants, ${menuItems.length} menu items, ` +
      `${reviews.length} reviews, ${events.length} events.`
  );
  // eslint-disable-next-line no-console
  console.log(
    '[seed] Demo logins (email / password):\n' +
      '        customer@dinesphere.com / alex1234           (customer)\n' +
      '        sushi_owner@dinesphere.com / sushi1234    (merchant)\n' +
      '        pizza_owner@dinesphere.com / pizza1234    (merchant)\n' +
      '        rider_sam@dinesphere.com / rider1234      (delivery)\n' +
      '        admin@dinesphere.com / admin1234          (admin)'
  );

  await disconnectDatabase();
  process.exit(0);
}

seed().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('[seed] Failed:', err);
  process.exit(1);
});
