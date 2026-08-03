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
    name: 'Abhinav',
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
    avatar: 'https://randomuser.me/api/portraits/men/46.jpg',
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
  { restaurantId: ids.rest1, name: 'Spicy Salmon Crunch Roll', price: 549, category: 'Sushi Rolls', available: true, description: 'Fresh salmon, cucumber, spicy mayo, topped with tempura crunch and sweet eel sauce.', image: 'https://live.staticflickr.com/7422/9363624374_bd6a5ce457_b.jpg' },
  { restaurantId: ids.rest1, name: 'Tonkotsu Ramen Supreme', price: 649, category: 'Ramen', available: true, description: 'Rich 16-hour pork bone broth, chashu pork belly, soft-boiled ajitama egg, bamboo shoots, and nori.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/95/Tonkotsu_ramen.JPG/960px-Tonkotsu_ramen.JPG' },
  { restaurantId: ids.rest1, name: 'Vegetarian Gyoza (6pcs)', price: 329, category: 'Appetizers', available: true, description: 'Pan-fried dumplings stuffed with mixed vegetables and tofu, served with garlic dipping sauce.', image: 'https://upload.wikimedia.org/wikipedia/commons/8/88/%E5%8F%B0%E7%81%A3%E5%8D%97%E6%8A%95%E8%8D%89%E5%B1%AF%E6%B0%B4%E9%A4%83Nantou%2C_Taiwan_Caotun_dumplings.jpg' },
  { restaurantId: ids.rest1, name: 'Matcha Mochi Ice Cream', price: 249, category: 'Desserts', available: false, description: 'Sweet rice dough filled with premium Japanese green tea ice cream.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/05/Mochi_Ice_Cream.jpg/960px-Mochi_Ice_Cream.jpg' },
  { restaurantId: ids.rest1, name: 'Dragon Eel Roll', price: 599, category: 'Sushi Rolls', available: true, description: 'Grilled freshwater eel, avocado and cucumber, glazed with sweet unagi sauce.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/48/Unagi_Cream_Cheese_Sushi_Roll_-_Jugemu_and_Shimbashi_AUD18_-_by_Julia_%283723771474%29.jpg/960px-Unagi_Cream_Cheese_Sushi_Roll_-_Jugemu_and_Shimbashi_AUD18_-_by_Julia_%283723771474%29.jpg' },
  { restaurantId: ids.rest1, name: 'Chicken Katsu Ramen', price: 599, category: 'Ramen', available: true, description: 'Crispy panko chicken cutlet over shoyu ramen with greens and a soft egg.', image: 'https://live.staticflickr.com/3043/2309271699_be01143176_b.jpg' },
  { restaurantId: ids.rest1, name: 'Salmon Avocado Nigiri (4pcs)', price: 449, category: 'Nigiri', available: true, description: 'Hand-pressed vinegared rice topped with buttery salmon and avocado.', image: 'https://live.staticflickr.com/3154/2831687503_4c1f5e6f24.jpg' },
  { restaurantId: ids.rest1, name: 'Chicken Teriyaki Donburi', price: 529, category: 'Rice Bowls', available: true, description: 'Glazed teriyaki chicken over steamed rice with sesame and scallions.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/91/22nd_June_2012_Teriyaki_Duck.jpg/960px-22nd_June_2012_Teriyaki_Duck.jpg' },
  { restaurantId: ids.rest1, name: 'Prawn Tempura (5pcs)', price: 499, category: 'Appetizers', available: true, description: 'Lightly battered crisp prawns served with tentsuyu dipping sauce.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2e/Tempura_01.jpg/960px-Tempura_01.jpg' },
  { restaurantId: ids.rest1, name: 'Edamame with Sea Salt', price: 199, category: 'Appetizers', available: true, description: 'Steamed young soybeans tossed in flaky sea salt.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e7/Edamame_by_Zesmerelda_in_Chicago.jpg/960px-Edamame_by_Zesmerelda_in_Chicago.jpg' },
  // Luigi's Pizza (rest2)
  { restaurantId: ids.rest2, name: 'Margherita DOC', price: 599, category: 'Woodfired Pizza', available: true, description: 'San Marzano tomatoes, fresh buffalo mozzarella, fragrant basil leaves, and extra virgin olive oil.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c8/Pizza_Margherita_stu_spivack.jpg/960px-Pizza_Margherita_stu_spivack.jpg' },
  { restaurantId: ids.rest2, name: 'Truffle Mushroom Fettuccine', price: 749, category: 'Pasta & Entrees', available: true, description: 'House-made egg pasta tossed in a creamy wild mushroom sauce with black truffle oil and pecorino romano.', image: 'https://live.staticflickr.com/3852/15236145652_cff15ccc85_b.jpg' },
  { restaurantId: ids.rest2, name: 'Classic Tiramisu', price: 299, category: 'Desserts', available: true, description: 'Layers of espresso-soaked ladyfingers, velvety mascarpone cream, and dark cocoa dusting.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/58/Tiramisu_-_Raffaele_Diomede.jpg/960px-Tiramisu_-_Raffaele_Diomede.jpg' },
  { restaurantId: ids.rest2, name: 'Pepperoni Diavola', price: 699, category: 'Woodfired Pizza', available: true, description: 'Spicy pepperoni, chilli flakes, mozzarella and San Marzano tomato.', image: 'https://upload.wikimedia.org/wikipedia/commons/b/b1/Half_Margherita%2C_Half_Meat_%28pepperoni%2C_soppressata%2C_sausage%29._Waited_50_minutes._It_was_worth_it._-pizza_-sanleandro_%2817151139468%29.jpg' },
  { restaurantId: ids.rest2, name: 'Quattro Formaggi', price: 749, category: 'Woodfired Pizza', available: true, description: 'Four-cheese white pizza with mozzarella, gorgonzola, fontina and parmesan.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5b/%D0%98%D1%82%D0%B0%D0%BB%D0%B8%D1%8F_4_%D1%81%D1%8B%D1%80_%D0%BF%D0%B8%D1%86%D1%86%D0%B0%D1%81%D1%8B.jpg/960px-%D0%98%D1%82%D0%B0%D0%BB%D0%B8%D1%8F_4_%D1%81%D1%8B%D1%80_%D0%BF%D0%B8%D1%86%D1%86%D0%B0%D1%81%D1%8B.jpg' },
  { restaurantId: ids.rest2, name: 'Penne Arrabbiata', price: 549, category: 'Pasta & Entrees', available: true, description: 'Penne in a fiery garlic tomato sauce with chilli and fresh basil.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/cd/Penne_Arrabbiata.jpg/960px-Penne_Arrabbiata.jpg' },
  { restaurantId: ids.rest2, name: 'Spaghetti Aglio e Olio', price: 499, category: 'Pasta & Entrees', available: true, description: 'Spaghetti tossed with garlic, olive oil, chilli flakes and parsley.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6f/Aglio_e_olio.jpg/960px-Aglio_e_olio.jpg' },
  { restaurantId: ids.rest2, name: 'Chicken Lasagne', price: 649, category: 'Pasta & Entrees', available: true, description: 'Layered pasta with chicken ragu, béchamel and molten cheese.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/ba/Lasagne_-_stonesoup.jpg/960px-Lasagne_-_stonesoup.jpg' },
  { restaurantId: ids.rest2, name: 'Bruschetta al Pomodoro', price: 349, category: 'Antipasti', available: true, description: 'Toasted ciabatta topped with marinated tomatoes, basil and olive oil.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1f/2014_Bruschetta_The_Larder_Chiang_Mai.jpg/960px-2014_Bruschetta_The_Larder_Chiang_Mai.jpg' },
  { restaurantId: ids.rest2, name: 'Garlic Bread with Cheese', price: 299, category: 'Antipasti', available: true, description: 'Woodfired garlic bread topped with molten mozzarella.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/59/Garlicbread.jpg/960px-Garlicbread.jpg' },
   // El Taco Loco (rest4)
  { restaurantId: ids.rest4, name: 'Birria Beef Tacos (3pcs)', price: 499, category: 'Tacos', available: true, description: 'Slow-braised beef in rich consommé, melted cheese, onions, cilantro, in corn tortillas. Served with dipping broth.', image: 'https://live.staticflickr.com/3264/2754659744_daa9dd26a7_b.jpg' },

  { restaurantId: ids.rest4, name: 'Chicken Tinga Tacos (3pcs)', price: 449, category: 'Tacos', available: true, description: 'Shredded chipotle chicken, onions and cilantro in soft corn tortillas.', image: 'https://upload.wikimedia.org/wikipedia/commons/4/45/El_Pavo_Real_Lunch_Chicken_Tinga_Tacos.jpg' },
  { restaurantId: ids.rest4, name: 'Veg Fajita Tacos (3pcs)', price: 399, category: 'Tacos', available: true, description: 'Grilled peppers, onions and beans with salsa and guacamole.', image: 'https://live.staticflickr.com/3918/14878047717_3373ab5aea_b.jpg' },
  { restaurantId: ids.rest4, name: 'Loaded Beef Burrito', price: 499, category: 'Burritos', available: true, description: 'Rice, beans, cheese and spiced beef wrapped in a warm flour tortilla.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/60/Burrito.JPG/960px-Burrito.JPG' },
  { restaurantId: ids.rest4, name: 'Chicken Quesadilla', price: 429, category: 'Quesadillas', available: true, description: 'Grilled tortilla stuffed with chicken and melted cheese.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/01/Empanada_flor_de_Calabaza.jpg/960px-Empanada_flor_de_Calabaza.jpg' },
  { restaurantId: ids.rest4, name: 'Nachos Grande', price: 399, category: 'Starters', available: true, description: 'Tortilla chips loaded with cheese, jalapeños, salsa and sour cream.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/87/Nachos-cheese.jpg/960px-Nachos-cheese.jpg' },
  { restaurantId: ids.rest4, name: 'Chilli Con Carne', price: 449, category: 'Mains', available: true, description: 'Slow-cooked spiced beef and beans, served with tortilla chips.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/50/Bowl_of_chili.jpg/960px-Bowl_of_chili.jpg' },
  { restaurantId: ids.rest4, name: 'Mexican Rice Bowl', price: 379, category: 'Bowls', available: true, description: 'Cilantro-lime rice with beans, corn, salsa and cheese.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0e/Mexican_rice_144235.jpg/960px-Mexican_rice_144235.jpg' },
  { restaurantId: ids.rest4, name: 'Guacamole & Chips', price: 299, category: 'Starters', available: true, description: 'Fresh smashed avocado with lime, served with crisp tortilla chips.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/64/Guacamole_IMGP1271.jpg/960px-Guacamole_IMGP1271.jpg' },
  { restaurantId: ids.rest4, name: 'Churros with Chocolate', price: 249, category: 'Desserts', available: true, description: 'Cinnamon-sugar churros with a warm dark chocolate dip.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c6/Chocolate_con_churros_%2827343655726%29.jpg/960px-Chocolate_con_churros_%2827343655726%29.jpg' },
  // AB's Absolute Barbecues (rest5)
  { restaurantId: ids.rest5, name: 'Grilled Chicken Skewers', price: 649, category: 'Barbecue', available: true, description: 'Char-grilled chicken marinated in smoky paprika and herbs, served live off the grill.', image: 'https://upload.wikimedia.org/wikipedia/commons/2/20/Ddakggochi.jpg' },
  { restaurantId: ids.rest5, name: 'Cajun Spiced Prawns', price: 749, category: 'Seafood', available: true, description: 'Jumbo prawns tossed in Cajun spice and butter, flame-grilled to perfection.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f3/2026-05-24_01_Grilled_Spot_prawns_%28Pandalus_platyceros%29_-_Victoria_BC_CAN.jpg/960px-2026-05-24_01_Grilled_Spot_prawns_%28Pandalus_platyceros%29_-_Victoria_BC_CAN.jpg' },
  { restaurantId: ids.rest5, name: 'Veg Kebab Platter', price: 549, category: 'Starters', available: true, description: 'Assorted paneer tikka, hariyali kebab and grilled mushrooms with mint chutney.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2d/Paneer_Kabab.jpg/960px-Paneer_Kabab.jpg' },

  { restaurantId: ids.rest5, name: 'Smoky Mutton Chops', price: 799, category: 'Barbecue', available: true, description: 'Slow-grilled mutton chops in a smoky pepper marinade.', image: 'https://live.staticflickr.com/3638/3309853819_0bde912789_b.jpg' },
  { restaurantId: ids.rest5, name: 'Grilled Fish Tikka', price: 699, category: 'Seafood', available: true, description: 'Basa fillets marinated in tandoori spices and flame-grilled.', image: 'https://live.staticflickr.com/4047/4503061537_ee72770a95_b.jpg' },
  { restaurantId: ids.rest5, name: 'Paneer Malai Tikka', price: 549, category: 'Starters', available: true, description: 'Creamy marinated paneer grilled till golden.', image: 'https://upload.wikimedia.org/wikipedia/commons/a/a5/Malai_Paneer_Tikka%2C_PK_007.jpg' },
  { restaurantId: ids.rest5, name: 'Peri Peri Chicken Wings', price: 499, category: 'Starters', available: true, description: 'Char-grilled wings tossed in a fiery peri-peri glaze.', image: 'https://live.staticflickr.com/2752/4457608358_2bb0e6e488.jpg' },
  { restaurantId: ids.rest5, name: 'Live Grilled Corn', price: 249, category: 'Starters', available: true, description: 'Charred corn brushed with herb butter and spices.', image: 'https://images.rawpixel.com/editor_1024/czNmcy1wcml2YXRlL3Jhd3BpeGVsX2ltYWdlcy93ZWJzaXRlX2NvbnRlbnQvbHIvdXB3azYxNjY0MDgwLXdpa2ltZWRpYS1pbWFnZS1rb3diNG5zei5qcGc.jpg' },
  { restaurantId: ids.rest5, name: 'BBQ Chicken Biryani', price: 599, category: 'Mains', available: true, description: 'Smoky grilled chicken layered into a fragrant dum biryani.', image: 'https://live.staticflickr.com/22/33743078_3e1707311a_b.jpg' },
  { restaurantId: ids.rest5, name: 'Sizzling Brownie', price: 349, category: 'Desserts', available: true, description: 'Warm chocolate brownie on a sizzler with vanilla ice cream.', image: 'https://live.staticflickr.com/2597/4114243376_fda96436a3_b.jpg' },
  // Barbeque Nation (rest6)
  { restaurantId: ids.rest6, name: 'Mutton Seekh Kebab', price: 699, category: 'Kebab', available: true, description: 'Minced mutton seasoned with garam masala, skewered and grilled in the tandoor.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0c/Pakistani_Food_Beef_Kabobs.jpg/960px-Pakistani_Food_Beef_Kabobs.jpg' },
  { restaurantId: ids.rest6, name: 'Tandoori Broccoli', price: 449, category: 'Starters', available: true, description: 'Broccoli florets in a spiced hung-curd marinade, roasted in the clay oven.', image: 'https://live.staticflickr.com/7129/7864797842_0bc1f46a11_b.jpg' },
  { restaurantId: ids.rest6, name: 'Hyderabadi Chicken Biryani', price: 549, category: 'Biryani', available: true, description: 'Fragrant basmati layered with spiced chicken, saffron and fried onions, dum-cooked.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7c/Hyderabadi_Chicken_Biryani.jpg/960px-Hyderabadi_Chicken_Biryani.jpg' },

  { restaurantId: ids.rest6, name: 'Chicken Tangdi Kebab', price: 599, category: 'Kebab', available: true, description: 'Juicy chicken drumsticks in a spiced tandoori marinade.', image: 'https://upload.wikimedia.org/wikipedia/commons/e/e1/Chickentandoori.jpg' },
  { restaurantId: ids.rest6, name: 'Fish Ajwaini Tikka', price: 649, category: 'Kebab', available: true, description: 'Carom-spiced fish tikka grilled in the tandoor.', image: 'https://live.staticflickr.com/3558/3525562288_74a01e0bff_b.jpg' },
  { restaurantId: ids.rest6, name: 'Cajun Potato', price: 299, category: 'Starters', available: true, description: 'Crispy fried potato wedges tossed in Cajun spice.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/04/Potato_wedges_at_Mensa_Paderborn_%2811956794164%29.jpg/960px-Potato_wedges_at_Mensa_Paderborn_%2811956794164%29.jpg' },
  { restaurantId: ids.rest6, name: 'Paneer Tikka', price: 499, category: 'Starters', available: true, description: 'Marinated paneer cubes with peppers and onions, grilled.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f2/Paneer_tikka.jpg/960px-Paneer_tikka.jpg' },
  { restaurantId: ids.rest6, name: 'Mutton Rogan Josh', price: 649, category: 'Mains', available: true, description: 'Aromatic Kashmiri mutton curry with a rich red gravy.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/67/Rogan_Josh_Kashmiri.jpg/960px-Rogan_Josh_Kashmiri.jpg' },
  { restaurantId: ids.rest6, name: 'Dal Bukhara', price: 349, category: 'Mains', available: true, description: 'Slow-cooked black lentils finished with butter and cream.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/69/Punjabi_style_Dal_Makhani.jpg/960px-Punjabi_style_Dal_Makhani.jpg' },
  { restaurantId: ids.rest6, name: 'Angoori Gulab Jamun', price: 199, category: 'Desserts', available: true, description: 'Bite-sized gulab jamuns in warm sugar syrup.', image: 'https://upload.wikimedia.org/wikipedia/commons/c/c1/Gulab-jamun-wallpaper-1.jpg' },
  // Persian Darbar (rest7)
  { restaurantId: ids.rest7, name: 'Mutton Dum Biryani', price: 599, category: 'Biryani', available: true, description: 'Slow-cooked mutton biryani with long-grain rice, whole spices and caramelised onions.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f8/Mutton_Dum_biryani.jpg/960px-Mutton_Dum_biryani.jpg' },
  { restaurantId: ids.rest7, name: 'Chicken Malai Tikka', price: 499, category: 'Kebab', available: true, description: 'Creamy cashew and cheese marinated chicken, grilled till tender and juicy.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/31/Malai_chicken_tikka.JPG/960px-Malai_chicken_tikka.JPG' },
  { restaurantId: ids.rest7, name: 'Mughlai Chicken Curry', price: 549, category: 'Curries', available: true, description: 'Rich Mughlai gravy with almonds, cream and aromatic spices.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/00/Chicken_tikka_masala_%28cropped%29.jpg/960px-Chicken_tikka_masala_%28cropped%29.jpg' },

  { restaurantId: ids.rest7, name: 'Chicken Dum Biryani', price: 499, category: 'Biryani', available: true, description: 'Long-grain rice dum-cooked with spiced chicken and saffron.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5a/%22Hyderabadi_Dum_Biryani%22.jpg/960px-%22Hyderabadi_Dum_Biryani%22.jpg' },
  { restaurantId: ids.rest7, name: 'Egg Biryani', price: 349, category: 'Biryani', available: true, description: 'Fragrant biryani with spiced boiled eggs and fried onions.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1e/Egg_biriyani_kerala_style.jpg/960px-Egg_biriyani_kerala_style.jpg' },
  { restaurantId: ids.rest7, name: 'Mutton Seekh Kebab', price: 599, category: 'Kebab', available: true, description: 'Minced mutton skewers grilled with Mughlai spices.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0c/Pakistani_Food_Beef_Kabobs.jpg/960px-Pakistani_Food_Beef_Kabobs.jpg' },
  { restaurantId: ids.rest7, name: 'Chicken Reshmi Kebab', price: 499, category: 'Kebab', available: true, description: 'Silky cream and cheese marinated chicken kebabs.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5d/Chicken_reshmi_kebabs.jpg/960px-Chicken_reshmi_kebabs.jpg' },
  { restaurantId: ids.rest7, name: 'Mutton Nihari', price: 649, category: 'Curries', available: true, description: 'Slow-cooked mutton shank stew with aromatic spices.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4b/Nalli_Nihari_India.jpg/960px-Nalli_Nihari_India.jpg' },
  { restaurantId: ids.rest7, name: 'Butter Chicken', price: 549, category: 'Curries', available: true, description: 'Tandoori chicken in a creamy tomato-butter gravy.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/41/Butter_Chicken_%26_Butter_Naan_-_Home_-_Chandigarh_-_India_-_0006.jpg/960px-Butter_Chicken_%26_Butter_Naan_-_Home_-_Chandigarh_-_India_-_0006.jpg' },
  { restaurantId: ids.rest7, name: 'Sheer Khurma', price: 199, category: 'Desserts', available: true, description: 'Vermicelli pudding with milk, dates and dry fruits.', image: 'https://upload.wikimedia.org/wikipedia/commons/e/ed/Sheer_Khurma.jpg' },
  // Mainland China (rest8)
  { restaurantId: ids.rest8, name: 'Kung Pao Chicken', price: 549, category: 'Chinese', available: true, description: 'Diced chicken wok-tossed with dried chillies, peanuts and Szechuan pepper.', image: 'https://live.staticflickr.com/4034/4348328931_cb766718e5_b.jpg' },
  { restaurantId: ids.rest8, name: 'Veg Hakka Noodles', price: 349, category: 'Noodles', available: true, description: 'Stir-fried noodles with julienned vegetables in a light soy garlic sauce.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/13/Hakka_Noodles.JPG/960px-Hakka_Noodles.JPG' },
  { restaurantId: ids.rest8, name: 'Prawn Crystal Dumplings', price: 649, category: 'Dim Sum', available: true, description: 'Steamed translucent dumplings filled with prawns and water chestnut.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/94/Steamed_prawn_dumplings.jpg/960px-Steamed_prawn_dumplings.jpg' },

  { restaurantId: ids.rest8, name: 'Chilli Chicken', price: 499, category: 'Chinese', available: true, description: 'Crispy chicken tossed with peppers, onions and a spicy soy glaze.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/45/Chicken_Chilli.JPG/960px-Chicken_Chilli.JPG' },
  { restaurantId: ids.rest8, name: 'Veg Manchurian', price: 399, category: 'Chinese', available: true, description: 'Fried vegetable balls in a tangy garlic Manchurian sauce.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/bb/Chicken_Manchurian_%28Hyderabad_Style%29_%2811960049916%29.jpg/960px-Chicken_Manchurian_%28Hyderabad_Style%29_%2811960049916%29.jpg' },
  { restaurantId: ids.rest8, name: 'Schezwan Fried Rice', price: 379, category: 'Rice', available: true, description: 'Wok-tossed rice with vegetables and fiery Schezwan sauce.', image: 'https://upload.wikimedia.org/wikipedia/commons/6/63/Spicy_Schezwan_fried_rice.jpg' },
  { restaurantId: ids.rest8, name: 'Chicken Chow Mein', price: 399, category: 'Noodles', available: true, description: 'Stir-fried noodles with chicken and crunchy vegetables.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a6/Homemade_Chow_mein_with_shrimps_and_meat_with_a_choy_and_Choung.jpg/960px-Homemade_Chow_mein_with_shrimps_and_meat_with_a_choy_and_Choung.jpg' },
  { restaurantId: ids.rest8, name: 'Steamed Veg Momos (6pcs)', price: 299, category: 'Dim Sum', available: true, description: 'Delicate steamed dumplings with a spiced vegetable filling.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a1/Momo_nepal.jpg/960px-Momo_nepal.jpg' },
  { restaurantId: ids.rest8, name: 'Honey Chilli Prawns', price: 649, category: 'Seafood', available: true, description: 'Crispy prawns glazed in a sweet-and-spicy honey chilli sauce.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b7/Chilli_prawns_fry.jpg/960px-Chilli_prawns_fry.jpg' },
  { restaurantId: ids.rest8, name: 'Darsaan with Ice Cream', price: 299, category: 'Desserts', available: true, description: 'Crispy honey-glazed noodles served with vanilla ice cream.', image: 'https://upload.wikimedia.org/wikipedia/commons/b/ba/Honey_noodles_with_Ice-cream_at_Dehradun.jpg' },
  // Vaango (rest9)
  { restaurantId: ids.rest9, name: 'Podi Masala Dosa', price: 249, category: 'South Indian', available: true, description: 'Crispy dosa smeared with spicy podi and stuffed with buttery potato masala.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8f/Rameshwaram_Cafe_Dosa.jpg/960px-Rameshwaram_Cafe_Dosa.jpg' },
  { restaurantId: ids.rest9, name: 'Hyderabadi Veg Biryani', price: 329, category: 'Biryani', available: true, description: 'Aromatic vegetable dum biryani served with raita and mirchi ka salan.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/09/Vegetable_Biryani_IMG_001.jpg/960px-Vegetable_Biryani_IMG_001.jpg' },
  { restaurantId: ids.rest9, name: 'Filter Coffee', price: 99, category: 'Beverages', available: true, description: 'Authentic South Indian filter coffee brewed strong and frothy.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/51/Filter_kaapi.JPG/960px-Filter_kaapi.JPG' },

  { restaurantId: ids.rest9, name: 'Plain Masala Dosa', price: 199, category: 'South Indian', available: true, description: 'Crispy rice crepe stuffed with spiced potato masala.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/43/Masala_dosa_01.jpg/960px-Masala_dosa_01.jpg' },
  { restaurantId: ids.rest9, name: 'Idli Sambar (3pcs)', price: 149, category: 'South Indian', available: true, description: 'Steamed rice cakes with lentil sambar and coconut chutney.', image: 'https://upload.wikimedia.org/wikipedia/commons/1/11/Idli_Sambar.JPG' },
  { restaurantId: ids.rest9, name: 'Medu Vada (2pcs)', price: 129, category: 'South Indian', available: true, description: 'Crisp fried lentil doughnuts with sambar and chutney.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1b/Medu_Vada.JPG/960px-Medu_Vada.JPG' },
  { restaurantId: ids.rest9, name: 'Ghee Pongal', price: 179, category: 'South Indian', available: true, description: 'Comforting rice and lentil pongal tempered with ghee and pepper.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/21/Ven_pongal_with_sambar_and_chutney.jpg/960px-Ven_pongal_with_sambar_and_chutney.jpg' },
  { restaurantId: ids.rest9, name: 'Chicken Chettinad', price: 399, category: 'Curries', available: true, description: 'Spicy Chettinad chicken curry with roasted spices.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/db/Chettinad_Chicken_Fry-Home-AndhraPradesh-005.jpg/960px-Chettinad_Chicken_Fry-Home-AndhraPradesh-005.jpg' },
  { restaurantId: ids.rest9, name: 'Curd Rice', price: 149, category: 'South Indian', available: true, description: 'Soft rice folded with yoghurt and a curry-leaf tempering.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/58/Curd_Rice.jpg/960px-Curd_Rice.jpg' },
  { restaurantId: ids.rest9, name: 'Mysore Masala Uttapam', price: 229, category: 'South Indian', available: true, description: 'Thick savoury pancake with spicy podi and onions.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c6/Mini_Uttappam.jpg/960px-Mini_Uttappam.jpg' },
  // Malaka Spice (rest10)
  { restaurantId: ids.rest10, name: 'Thai Green Curry', price: 599, category: 'Thai', available: true, description: 'Fragrant green curry with coconut milk, basil and your choice of chicken or veg.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e5/Thai_green_chicken_curry_and_roti.jpg/960px-Thai_green_chicken_curry_and_roti.jpg' },
  { restaurantId: ids.rest10, name: 'Nasi Goreng', price: 549, category: 'Malaysian', available: true, description: 'Malaysian-style fried rice with prawns, chicken and a sunny-side-up egg.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c7/Nasi_Goreng_Kampung_%2811967588375%29.jpg/960px-Nasi_Goreng_Kampung_%2811967588375%29.jpg' },
  { restaurantId: ids.rest10, name: 'Chilli Basil Prawns', price: 749, category: 'Seafood', available: true, description: 'Wok-fired prawns with holy basil, bird’s eye chilli and garlic.', image: 'https://live.staticflickr.com/1011/5189355222_cf6b2f853b_b.jpg' },

  { restaurantId: ids.rest10, name: 'Thai Red Curry', price: 599, category: 'Thai', available: true, description: 'Spicy red curry with coconut milk, bamboo shoots and basil.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/29/Kaeng_phet_mu.jpg/960px-Kaeng_phet_mu.jpg' },
  { restaurantId: ids.rest10, name: 'Tom Yum Soup', price: 349, category: 'Soups', available: true, description: 'Hot-and-sour lemongrass broth with prawns and mushrooms.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e8/Tom_yam_kung_maenam.jpg/960px-Tom_yam_kung_maenam.jpg' },
  { restaurantId: ids.rest10, name: 'Pad Thai Noodles', price: 499, category: 'Noodles', available: true, description: 'Stir-fried rice noodles with peanuts, egg and tamarind.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/39/Phat_Thai_kung_Chang_Khien_street_stall.jpg/960px-Phat_Thai_kung_Chang_Khien_street_stall.jpg' },
  { restaurantId: ids.rest10, name: 'Malaysian Laksa', price: 549, category: 'Mains', available: true, description: 'Rice noodles in a spiced coconut curry broth with chicken.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1c/Nyonya_Laksa.jpg/960px-Nyonya_Laksa.jpg' },
  { restaurantId: ids.rest10, name: 'Crispy Chilli Basil Chicken', price: 549, category: 'Mains', available: true, description: 'Wok-fried chicken with holy basil and bird’s eye chilli.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/ae/Basil_fried_crispy_pork_with_rice_-_Chiang_Mai_-_2017-07-11_%28002%29.jpg/960px-Basil_fried_crispy_pork_with_rice_-_Chiang_Mai_-_2017-07-11_%28002%29.jpg' },
  { restaurantId: ids.rest10, name: 'Asian Slaw Salad', price: 349, category: 'Starters', available: true, description: 'Crunchy vegetables in a sesame-lime dressing.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/29/2015-12-20_Spitzkohlsalat_mit_M%C3%B6hren_anagoria.JPG/960px-2015-12-20_Spitzkohlsalat_mit_M%C3%B6hren_anagoria.JPG' },
  { restaurantId: ids.rest10, name: 'Sticky Rice with Mango', price: 299, category: 'Desserts', available: true, description: 'Sweet coconut sticky rice with fresh mango.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5d/Mango_sticy_rice_%283859549574%29.jpg/960px-Mango_sticy_rice_%283859549574%29.jpg' },
  // The Flour Works (rest11)
  { restaurantId: ids.rest11, name: 'The Big Breakfast', price: 549, category: 'Breakfast', available: true, description: 'Eggs your way, sausages, hash browns, grilled tomato, beans and sourdough toast.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d2/Full_English_breakfast_%28cropped%29.jpg/960px-Full_English_breakfast_%28cropped%29.jpg' },
  { restaurantId: ids.rest11, name: 'Truffle Cheese Toast', price: 399, category: 'Cafe', available: true, description: 'Toasted sourdough with molten cheese and a drizzle of truffle oil.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/Cheese_on_toast-11.jpg/960px-Cheese_on_toast-11.jpg' },
  { restaurantId: ids.rest11, name: 'Belgian Waffles', price: 349, category: 'Desserts', available: true, description: 'Golden waffles with maple syrup, fresh berries and vanilla cream.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/cf/Waffle_with_strawberries_and_confectioner%27s_sugar.jpg/960px-Waffle_with_strawberries_and_confectioner%27s_sugar.jpg' },

  { restaurantId: ids.rest11, name: 'Eggs Benedict', price: 449, category: 'Breakfast', available: true, description: 'Poached eggs and ham on English muffins with hollandaise.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/24/Traditional_Eggs_Benedict.jpg/960px-Traditional_Eggs_Benedict.jpg' },
  { restaurantId: ids.rest11, name: 'Avocado Toast', price: 399, category: 'Breakfast', available: true, description: 'Smashed avocado on sourdough with chilli flakes and feta.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5b/Avocado_toast_at_Voyager_Espresso_%2833134505776%29.jpg/960px-Avocado_toast_at_Voyager_Espresso_%2833134505776%29.jpg' },
  { restaurantId: ids.rest11, name: 'Pancake Stack', price: 349, category: 'Breakfast', available: true, description: 'Fluffy buttermilk pancakes with maple syrup and butter.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/40/Foodiesfeed.com_pouring-honey-on-pancakes-with-walnuts.jpg/960px-Foodiesfeed.com_pouring-honey-on-pancakes-with-walnuts.jpg' },
  { restaurantId: ids.rest11, name: 'Chicken Club Sandwich', price: 429, category: 'Sandwiches', available: true, description: 'Triple-decker with grilled chicken, bacon, egg and salad.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/51/Club_sandwich_at_Caf%C3%A9_Picnic.jpg/960px-Club_sandwich_at_Caf%C3%A9_Picnic.jpg' },
  { restaurantId: ids.rest11, name: 'Penne Alfredo', price: 499, category: 'Mains', available: true, description: 'Creamy parmesan penne with garlic and herbs.', image: 'https://pd.w.org/2025/11/664692941cae1ad31.18826073-1536x2048.jpeg' },
  { restaurantId: ids.rest11, name: 'Cappuccino', price: 199, category: 'Beverages', available: true, description: 'Rich espresso topped with velvety steamed milk foam.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/70/Cappuccino_in_original.jpg/960px-Cappuccino_in_original.jpg' },
  { restaurantId: ids.rest11, name: 'New York Cheesecake', price: 349, category: 'Desserts', available: true, description: 'Baked vanilla cheesecake on a buttery biscuit base.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ea/Baked_cheesecake_with_raspberries_and_blueberries.jpg/960px-Baked_cheesecake_with_raspberries_and_blueberries.jpg' },
  // Terttulia (rest12)
  { restaurantId: ids.rest12, name: 'Peri Peri Chicken', price: 599, category: 'Continental', available: true, description: 'Half chicken grilled in fiery peri-peri sauce with herbed rice.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/81/Chicken_Piripiri%2C26_July_2015_%282%29.JPG/960px-Chicken_Piripiri%2C26_July_2015_%282%29.JPG' },
  { restaurantId: ids.rest12, name: 'Wild Mushroom Risotto', price: 549, category: 'Mains', available: true, description: 'Creamy arborio risotto with wild mushrooms and parmesan.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a5/Risotto_with_speck_and_goat_cheese_%286101067436%29.jpg/960px-Risotto_with_speck_and_goat_cheese_%286101067436%29.jpg' },
  { restaurantId: ids.rest12, name: 'Virgin Sangria', price: 299, category: 'Beverages', available: true, description: 'Refreshing non-alcoholic sangria with citrus and berries.', image: 'https://upload.wikimedia.org/wikipedia/commons/b/b5/Red_Wine_Sangria_with_lemon%2C_lime%2C_apple%2C_and_orange_served_in_a_glass_-_Evan_Swigart.jpg' },

  { restaurantId: ids.rest12, name: 'Grilled Fish & Chips', price: 599, category: 'Mains', available: true, description: 'Beer-battered fish with fries and tartare sauce.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/ff/Fish_and_chips_blackpool.jpg/960px-Fish_and_chips_blackpool.jpg' },
  { restaurantId: ids.rest12, name: 'BBQ Pork Ribs', price: 749, category: 'Mains', available: true, description: 'Slow-cooked ribs glazed in a smoky barbecue sauce.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/20/Balinese_Roasted_Pork_Ribs_-_Iga_Babi_Panggang_Bali.JPG/960px-Balinese_Roasted_Pork_Ribs_-_Iga_Babi_Panggang_Bali.JPG' },
  { restaurantId: ids.rest12, name: 'Caesar Salad', price: 399, category: 'Starters', available: true, description: 'Crisp romaine, parmesan, croutons and Caesar dressing.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/23/Caesar_salad_%282%29.jpg/960px-Caesar_salad_%282%29.jpg' },
  { restaurantId: ids.rest12, name: 'Penne Primavera', price: 499, category: 'Mains', available: true, description: 'Penne with seasonal vegetables in a light tomato basil sauce.', image: 'https://live.staticflickr.com/6081/6113031911_00eb79d8c4_b.jpg' },
  { restaurantId: ids.rest12, name: 'Chicken Stroganoff', price: 599, category: 'Mains', available: true, description: 'Chicken in a creamy mushroom sauce served with rice.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/95/Moscow_%288351271825%29.jpg/960px-Moscow_%288351271825%29.jpg' },
  { restaurantId: ids.rest12, name: 'Loaded Cheese Fries', price: 349, category: 'Starters', available: true, description: 'Crispy fries topped with cheese sauce and jalapeños.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/03/Shake_shack_cheese_fries.jpg/960px-Shake_shack_cheese_fries.jpg' },
  { restaurantId: ids.rest12, name: 'Chocolate Lava Cake', price: 349, category: 'Desserts', available: true, description: 'Warm chocolate cake with a molten centre and ice cream.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6b/Chocolate_Fondant.jpg/960px-Chocolate_Fondant.jpg' },
  // Effingut Brewerkz (rest13)
  { restaurantId: ids.rest13, name: 'Loaded Nachos', price: 449, category: 'Starters', available: true, description: 'Corn nachos piled with cheese sauce, jalapeños, salsa and sour cream.', image: 'https://live.staticflickr.com/1853/44720907691_b9e0aaa4f5_b.jpg' },
  { restaurantId: ids.rest13, name: 'BBQ Chicken Pizza', price: 599, category: 'Pizza', available: true, description: 'Thin-crust pizza with smoky BBQ chicken, onions and mozzarella.', image: 'https://live.staticflickr.com/3395/3411881801_d33f6ce481_b.jpg' },
  { restaurantId: ids.rest13, name: 'Craft Root Beer', price: 249, category: 'Beverages', available: true, description: 'House-brewed non-alcoholic root beer, chilled and fizzy.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7d/Root_beer_in_glass_mug.jpg/960px-Root_beer_in_glass_mug.jpg' },

  { restaurantId: ids.rest13, name: 'Margherita Pizza', price: 499, category: 'Pizza', available: true, description: 'Classic tomato, mozzarella and basil woodfired pizza.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a3/Eq_it-na_pizza-margherita_sep2005_sml.jpg/960px-Eq_it-na_pizza-margherita_sep2005_sml.jpg' },
  { restaurantId: ids.rest13, name: 'Peri Peri Chicken Wings', price: 449, category: 'Starters', available: true, description: 'Grilled wings tossed in a tangy peri-peri sauce.', image: 'https://live.staticflickr.com/2752/4457608358_2bb0e6e488.jpg' },
  { restaurantId: ids.rest13, name: 'Loaded Cheese Burger', price: 549, category: 'Burgers', available: true, description: 'Grilled chicken patty with cheese, lettuce and house sauce.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4d/Cheeseburger.jpg/960px-Cheeseburger.jpg' },
  { restaurantId: ids.rest13, name: 'Chicken Steak', price: 649, category: 'Mains', available: true, description: 'Grilled chicken steak with pepper sauce and mash.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fa/Flickr_wordridden_3397801155--Chicken_fried_steak.jpg/960px-Flickr_wordridden_3397801155--Chicken_fried_steak.jpg' },
  { restaurantId: ids.rest13, name: 'Fish & Chips', price: 599, category: 'Mains', available: true, description: 'Crispy battered fish with fries and tartare sauce.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/be/Fish_and_chips_plate_with_peas.jpg/960px-Fish_and_chips_plate_with_peas.jpg' },
  { restaurantId: ids.rest13, name: 'Onion Rings', price: 249, category: 'Starters', available: true, description: 'Crunchy golden-fried onion rings with dip.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/eb/OnionRings.JPG/960px-OnionRings.JPG' },
  { restaurantId: ids.rest13, name: 'Choco Brownie Sundae', price: 299, category: 'Desserts', available: true, description: 'Warm brownie with ice cream and chocolate sauce.', image: 'https://live.staticflickr.com/4134/4742291745_1703c65baa_b.jpg' },
  // Elephant & Co. (rest14)
  { restaurantId: ids.rest14, name: 'Classic Smash Burger', price: 499, category: 'American', available: true, description: 'Double smashed patties, cheddar, pickles and house sauce in a brioche bun.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0b/RedDot_Burger.jpg/960px-RedDot_Burger.jpg' },
  { restaurantId: ids.rest14, name: 'Buffalo Wings', price: 449, category: 'Starters', available: true, description: 'Crispy chicken wings tossed in tangy buffalo sauce with blue-cheese dip.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/51/Buffalo_wings-01.jpg/960px-Buffalo_wings-01.jpg' },
  { restaurantId: ids.rest14, name: 'Mac & Cheese', price: 399, category: 'Mains', available: true, description: 'Elbow pasta baked in a rich three-cheese béchamel with a crumb crust.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/44/Original_Mac_n_Cheese_.jpg/960px-Original_Mac_n_Cheese_.jpg' },

  { restaurantId: ids.rest14, name: 'BBQ Bacon Burger', price: 549, category: 'American', available: true, description: 'Beef patty with bacon, cheddar and smoky BBQ sauce.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/46/Beefburger_-_A114_Whips_Cross_Road_caf%C3%A9_hut_-_Waltham_Forest_London_England.jpg/960px-Beefburger_-_A114_Whips_Cross_Road_caf%C3%A9_hut_-_Waltham_Forest_London_England.jpg' },
  { restaurantId: ids.rest14, name: 'Crispy Chicken Burger', price: 499, category: 'American', available: true, description: 'Fried chicken fillet with slaw and chipotle mayo.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8d/Fried_chicken_Burger_in_Milan%2C_Italy.jpg/960px-Fried_chicken_Burger_in_Milan%2C_Italy.jpg' },
  { restaurantId: ids.rest14, name: 'Loaded Fries', price: 299, category: 'Starters', available: true, description: 'Fries topped with cheese, jalapeños and sour cream.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0c/Pub_food_for_the_Win_%28Unsplash%29.jpg/960px-Pub_food_for_the_Win_%28Unsplash%29.jpg' },
  { restaurantId: ids.rest14, name: 'Pulled Pork Sandwich', price: 549, category: 'Sandwiches', available: true, description: 'Slow-cooked pulled pork with slaw in a brioche bun.', image: 'https://live.staticflickr.com/74/209441365_c3f4cbcb6c_b.jpg' },
  { restaurantId: ids.rest14, name: 'Chicken Caesar Salad', price: 449, category: 'Salads', available: true, description: 'Grilled chicken, romaine, parmesan and Caesar dressing.', image: 'https://live.staticflickr.com/252/521246021_2e7ba9e096_b.jpg' },
  { restaurantId: ids.rest14, name: 'BBQ Chicken Wings', price: 449, category: 'Starters', available: true, description: 'Grilled wings glazed in a smoky barbecue sauce.', image: 'https://live.staticflickr.com/5557/14630506168_783dfa3fea_b.jpg' },
  { restaurantId: ids.rest14, name: 'Chocolate Milkshake', price: 249, category: 'Beverages', available: true, description: 'Thick chocolate shake topped with whipped cream.', image: 'https://live.staticflickr.com/9/16192571_41acb46a56_b.jpg' },
  // German Bakery (rest15)
  { restaurantId: ids.rest15, name: 'Shakshuka', price: 449, category: 'Breakfast', available: true, description: 'Eggs poached in a spiced tomato and pepper sauce, served with toasted bread.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/18/Shakshuka_by_Calliopejen1.jpg/960px-Shakshuka_by_Calliopejen1.jpg' },
  { restaurantId: ids.rest15, name: 'Chocolate Croissant', price: 199, category: 'Bakery', available: true, description: 'Flaky butter croissant with a molten dark-chocolate centre.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5f/Pain_au_chocolat_Luc_Viatour.jpg/960px-Pain_au_chocolat_Luc_Viatour.jpg' },
  { restaurantId: ids.rest15, name: 'Cold Brew Coffee', price: 249, category: 'Beverages', available: true, description: 'Slow-steeped 18-hour cold brew served over ice.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f4/Preparation_of_cold_brew_coffee_06.jpg/960px-Preparation_of_cold_brew_coffee_06.jpg' },
  { restaurantId: ids.rest15, name: 'Eggs Florentine', price: 399, category: 'Breakfast', available: true, description: 'Poached eggs on spinach and muffins with hollandaise.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/81/Eggs_Florentine_-_Tutti_Frutti_Kitchen_2024-07-04.jpg/960px-Eggs_Florentine_-_Tutti_Frutti_Kitchen_2024-07-04.jpg' },
  { restaurantId: ids.rest15, name: 'Almond Danish', price: 179, category: 'Bakery', available: true, description: 'Flaky pastry filled with almond cream and sliced almonds.', image: 'https://live.staticflickr.com/2462/3577231463_eba330808e_b.jpg' },
  { restaurantId: ids.rest15, name: 'Blueberry Muffin', price: 149, category: 'Bakery', available: true, description: 'Moist muffin bursting with fresh blueberries.', image: 'https://live.staticflickr.com/7136/7590898848_97bcbf7f27_b.jpg' },
  { restaurantId: ids.rest15, name: 'Cinnamon Roll', price: 169, category: 'Bakery', available: true, description: 'Soft swirl bun with cinnamon and cream-cheese glaze.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/ad/Cinnamon_roll_in_Stockholm.jpg/960px-Cinnamon_roll_in_Stockholm.jpg' },
  { restaurantId: ids.rest15, name: 'Veg Panini', price: 349, category: 'Sandwiches', available: true, description: 'Grilled panini with roasted vegetables and cheese.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/11/Italian_Sandwich.jpeg/960px-Italian_Sandwich.jpeg' },
  { restaurantId: ids.rest15, name: 'Cappuccino', price: 179, category: 'Beverages', available: true, description: 'Espresso with steamed milk and a foam heart.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/70/Cappuccino_in_original.jpg/960px-Cappuccino_in_original.jpg' },
  { restaurantId: ids.rest15, name: 'Red Velvet Cake Slice', price: 249, category: 'Desserts', available: true, description: 'Moist red velvet with cream-cheese frosting.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b2/Red_Velvet_Cake_Waldorf_Astoria.jpg/960px-Red_Velvet_Cake_Waldorf_Astoria.jpg' },

  // Goodluck Cafe (rest16)
  { restaurantId: ids.rest16, name: 'Bun Maska', price: 79, category: 'Breakfast', available: true, description: 'Soft bun slathered with fresh butter, an Irani cafe classic.', image: 'https://upload.wikimedia.org/wikipedia/commons/a/aa/BunMaska.png' },
  { restaurantId: ids.rest16, name: 'Irani Chai', price: 49, category: 'Beverages', available: true, description: 'Sweet milky tea brewed the traditional Irani way.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b9/Tea_served_in_Kulhar_in_India.jpg/960px-Tea_served_in_Kulhar_in_India.jpg' },
  { restaurantId: ids.rest16, name: 'Kheema Pav', price: 199, category: 'Breakfast', available: true, description: 'Spiced minced mutton served with buttered pav.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/26/Keema_Pao_with_Hari_Chutney.jpg/960px-Keema_Pao_with_Hari_Chutney.jpg' },
  { restaurantId: ids.rest16, name: 'Brun Maska with Chai', price: 99, category: 'Breakfast', available: true, description: 'Crusty brun bread with butter and a cup of chai.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/11/Chai_bun_maska-Irani_cafe-pune%2CMaharashtra-008.jpg/960px-Chai_bun_maska-Irani_cafe-pune%2CMaharashtra-008.jpg' },
  { restaurantId: ids.rest16, name: 'Cheese Omelette Pav', price: 179, category: 'Breakfast', available: true, description: 'Fluffy cheese omelette served with soft pav.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Pav_Sanwich.jpg/960px-Pav_Sanwich.jpg' },
  { restaurantId: ids.rest16, name: 'Chicken Berry Pulao', price: 349, category: 'Mains', available: true, description: 'Fragrant pulao with barberries and spiced chicken.', image: 'https://upload.wikimedia.org/wikipedia/commons/f/fe/Chicken_Pulao.jpg' },
  { restaurantId: ids.rest16, name: 'Mutton Biryani', price: 399, category: 'Mains', available: true, description: 'Slow-cooked mutton biryani with aromatic spices.', image: 'https://live.staticflickr.com/5687/21914627369_9084aaeaee_b.jpg' },
  { restaurantId: ids.rest16, name: 'Caramel Custard', price: 129, category: 'Desserts', available: true, description: 'Silky baked custard with a caramel glaze.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/58/Cremecaramel.jpg/960px-Cremecaramel.jpg' },
  { restaurantId: ids.rest16, name: 'Mawa Cake', price: 89, category: 'Bakery', available: true, description: 'Rich Irani-style mawa tea cake with cardamom.', image: 'https://live.staticflickr.com/3770/9608972061_c0d4ff84a9_b.jpg' },
  { restaurantId: ids.rest16, name: 'Masala Omelette', price: 149, category: 'Breakfast', available: true, description: 'Spiced three-egg omelette with onions and green chillies.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1d/Masala_omelette.JPG/960px-Masala_omelette.JPG' },

  // Shabree (rest17)
  { restaurantId: ids.rest17, name: 'Shabree Special Thali', price: 399, category: 'Thali', available: true, description: 'Unlimited Maharashtrian thali with bhaji, dal, rice, bhakri and sweet.', image: 'https://upload.wikimedia.org/wikipedia/commons/4/49/Vegetarian_Curry.jpeg' },
  { restaurantId: ids.rest17, name: 'Puran Poli', price: 149, category: 'Sweets', available: true, description: 'Sweet flatbread stuffed with jaggery and lentils, served with ghee.', image: 'https://upload.wikimedia.org/wikipedia/commons/1/13/Puran_Poli.jpg' },
  { restaurantId: ids.rest17, name: 'Misal Pav', price: 179, category: 'Snacks', available: true, description: 'Spicy sprout curry topped with farsan, served with pav.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a0/Kolhapuri_Misal_Pav.jpg/960px-Kolhapuri_Misal_Pav.jpg' },
  { restaurantId: ids.rest17, name: 'Bharli Vangi', price: 249, category: 'Mains', available: true, description: 'Stuffed brinjal in a spiced peanut-coconut masala.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fd/Stuffed_Brinjal_Spicy_Masala.JPG/960px-Stuffed_Brinjal_Spicy_Masala.JPG' },
  { restaurantId: ids.rest17, name: 'Zunka Bhakri', price: 199, category: 'Mains', available: true, description: 'Spiced gram-flour zunka with millet bhakri.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/02/Jhunka_Bhakri_Marathi_Food_by_Dr._Raju_Kasambe_DSCN0221_%288%29.jpg/960px-Jhunka_Bhakri_Marathi_Food_by_Dr._Raju_Kasambe_DSCN0221_%288%29.jpg' },
  { restaurantId: ids.rest17, name: 'Sabudana Khichdi', price: 169, category: 'Snacks', available: true, description: 'Sago pearls tossed with peanuts, potato and cumin.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6c/Sabudana_Khichdi_with_Sweet_curd.JPG/960px-Sabudana_Khichdi_with_Sweet_curd.JPG' },
  { restaurantId: ids.rest17, name: 'Kolhapuri Veg', price: 279, category: 'Mains', available: true, description: 'Mixed vegetables in a fiery Kolhapuri masala.', image: 'https://live.staticflickr.com/1335/1040262550_39e13a3648_b.jpg' },
  { restaurantId: ids.rest17, name: 'Solkadhi', price: 89, category: 'Beverages', available: true, description: 'Cooling kokum and coconut milk drink.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/46/Solkadhi.jpg/960px-Solkadhi.jpg' },
  { restaurantId: ids.rest17, name: 'Modak (2pcs)', price: 129, category: 'Sweets', available: true, description: 'Steamed rice dumplings filled with coconut and jaggery.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f7/Ukadiche_Modak_%28Rice%29.jpg/960px-Ukadiche_Modak_%28Rice%29.jpg' },
  { restaurantId: ids.rest17, name: 'Amti Bhaat', price: 199, category: 'Mains', available: true, description: 'Tangy Maharashtrian dal served over steamed rice.', image: 'https://upload.wikimedia.org/wikipedia/commons/3/35/The_Dal_Chawal.jpg' },

  // Kobe Sizzlers (rest18)
  { restaurantId: ids.rest18, name: 'Chicken Steak Sizzler', price: 549, category: 'Sizzlers', available: true, description: 'Grilled chicken steak sizzling on a hotplate with veg and rice.', image: 'https://upload.wikimedia.org/wikipedia/commons/3/36/Chicken_Sizzlers-LULU_Mall_Edappally-Kerala-IMG_20210307_162757.jpg' },
  { restaurantId: ids.rest18, name: 'Paneer Tikka Sizzler', price: 499, category: 'Sizzlers', available: true, description: 'Marinated grilled paneer with sautéed veg on a sizzling platter.', image: 'https://live.staticflickr.com/8504/8332010820_bf7ae865f8_b.jpg' },
  { restaurantId: ids.rest18, name: 'Fish Grill Sizzler', price: 649, category: 'Sizzlers', available: true, description: 'Grilled fish fillet with herbed butter, veg and fries.', image: 'https://live.staticflickr.com/2789/5735254298_c8c989b286_b.jpg' },
  { restaurantId: ids.rest18, name: 'Mixed Grill Sizzler', price: 749, category: 'Sizzlers', available: true, description: 'Assorted grilled meats with veg, rice and pepper sauce.', image: 'https://upload.wikimedia.org/wikipedia/commons/1/11/PinchosAmericanos.jpg' },
  { restaurantId: ids.rest18, name: 'Veg Schezwan Sizzler', price: 449, category: 'Sizzlers', available: true, description: 'Crispy veg patties with Schezwan noodles on a sizzler.', image: 'https://live.staticflickr.com/3067/2535221650_7f7c5e7983.jpg' },
  { restaurantId: ids.rest18, name: 'Mushroom Steak Sizzler', price: 499, category: 'Sizzlers', available: true, description: 'Grilled mushroom steak with pepper sauce and veg.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d3/Grilled_tomatoes_and_mushrooms_at_Starmugs_Caf%C3%A9_Lordship_Lane_Tottenham_London_England.jpg/960px-Grilled_tomatoes_and_mushrooms_at_Starmugs_Caf%C3%A9_Lordship_Lane_Tottenham_London_England.jpg' },
  { restaurantId: ids.rest18, name: 'Chicken Stroganoff', price: 549, category: 'Mains', available: true, description: 'Chicken in a creamy mushroom sauce with buttered rice.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/95/Moscow_%288351271825%29.jpg/960px-Moscow_%288351271825%29.jpg' },
  { restaurantId: ids.rest18, name: 'Grilled Prawns Platter', price: 799, category: 'Seafood', available: true, description: 'Garlic-butter grilled prawns with veg and rice.', image: 'https://live.staticflickr.com/2611/3899674459_175a117149_b.jpg' },
  { restaurantId: ids.rest18, name: 'Brownie Sizzler', price: 349, category: 'Desserts', available: true, description: 'Hot brownie on a sizzler with molten chocolate and ice cream.', image: 'https://live.staticflickr.com/3128/3220832386_60ce210dc3_b.jpg' },
  { restaurantId: ids.rest18, name: 'Cold Coffee', price: 199, category: 'Beverages', available: true, description: 'Chilled blended coffee topped with cream.', image: 'https://live.staticflickr.com/4058/4269028564_98c50c7d95_b.jpg' },

  // SantéSpa Cuisine (rest19)
  { restaurantId: ids.rest19, name: 'Grilled Chicken Salad', price: 449, category: 'Salads', available: true, description: 'Grilled chicken over greens with cherry tomatoes and vinaigrette.', image: 'https://live.staticflickr.com/3162/2970776539_37628b3d56_b.jpg' },
  { restaurantId: ids.rest19, name: 'Quinoa Buddha Bowl', price: 429, category: 'Bowls', available: true, description: 'Quinoa, roasted veg, chickpeas and tahini dressing.', image: 'https://live.staticflickr.com/1814/42221121840_37e2dd753c_b.jpg' },
  { restaurantId: ids.rest19, name: 'Greek Salad', price: 349, category: 'Salads', available: true, description: 'Cucumber, tomato, olives and feta in an olive oil dressing.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f2/Greece_Food_Horiatiki.JPG/960px-Greece_Food_Horiatiki.JPG' },
  { restaurantId: ids.rest19, name: 'Avocado & Egg Toast', price: 399, category: 'Breakfast', available: true, description: 'Multigrain toast with avocado, poached egg and seeds.', image: 'https://live.staticflickr.com/8639/16667505546_0d77bca062_b.jpg' },
  { restaurantId: ids.rest19, name: 'Grilled Fish with Veg', price: 549, category: 'Mains', available: true, description: 'Herb-grilled fish fillet with steamed seasonal vegetables.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3d/Liat_Portal_for_Foodie_Disorder_-_Homemade_grilled_salmon_with_butternut_squash.jpg/960px-Liat_Portal_for_Foodie_Disorder_-_Homemade_grilled_salmon_with_butternut_squash.jpg' },
  { restaurantId: ids.rest19, name: 'Zucchini Noodle Pesto', price: 399, category: 'Mains', available: true, description: 'Spiralised zucchini tossed in fresh basil pesto.', image: 'https://live.staticflickr.com/423/31998839823_af4b69ea07_b.jpg' },
  { restaurantId: ids.rest19, name: 'Chicken Wrap', price: 379, category: 'Wraps', available: true, description: 'Grilled chicken, veg and hummus in a whole-wheat wrap.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f8/Smoked_chicken_and_avocado_wrap.jpg/960px-Smoked_chicken_and_avocado_wrap.jpg' },
  { restaurantId: ids.rest19, name: 'Detox Green Smoothie', price: 249, category: 'Beverages', available: true, description: 'Spinach, apple, cucumber and mint blended fresh.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0c/Kiwi_Smoothie.jpg/960px-Kiwi_Smoothie.jpg' },
  { restaurantId: ids.rest19, name: 'Berry Yoghurt Parfait', price: 279, category: 'Desserts', available: true, description: 'Layered yoghurt with granola and fresh berries.', image: 'https://live.staticflickr.com/2929/14187897179_2617313358_b.jpg' },
  { restaurantId: ids.rest19, name: 'Vegan Protein Bowl', price: 429, category: 'Bowls', available: true, description: 'Tofu, brown rice, edamame and greens with soy dressing.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4b/Smokey_Millet_Super_Grain_Bowl_With_Crispy_Tofu.jpg/960px-Smokey_Millet_Super_Grain_Bowl_With_Crispy_Tofu.jpg' },

  // Blue Nile (rest20)
  { restaurantId: ids.rest20, name: 'Chicken Hyderabadi Biryani', price: 449, category: 'Biryani', available: true, description: 'Dum biryani with spiced chicken, saffron and fried onions.', image: 'https://live.staticflickr.com/5127/5364945873_a87c82ee40_b.jpg' },
  { restaurantId: ids.rest20, name: 'Mutton Biryani', price: 549, category: 'Biryani', available: true, description: 'Slow-cooked mutton biryani with long-grain basmati.', image: 'https://live.staticflickr.com/5687/21914627369_9084aaeaee_b.jpg' },
  { restaurantId: ids.rest20, name: 'Chicken Tikka', price: 429, category: 'Kebab', available: true, description: 'Char-grilled marinated chicken tikka with mint chutney.', image: 'https://upload.wikimedia.org/wikipedia/commons/b/bd/Tandoorimumbai.jpg' },
  { restaurantId: ids.rest20, name: 'Mutton Boti Kebab', price: 549, category: 'Kebab', available: true, description: 'Tender mutton chunks grilled with Mughlai spices.', image: 'https://live.staticflickr.com/3385/3643748470_64219aa7b0_b.jpg' },
  { restaurantId: ids.rest20, name: 'Butter Chicken', price: 499, category: 'Curries', available: true, description: 'Tandoori chicken in a rich creamy tomato gravy.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/41/Butter_Chicken_%26_Butter_Naan_-_Home_-_Chandigarh_-_India_-_0006.jpg/960px-Butter_Chicken_%26_Butter_Naan_-_Home_-_Chandigarh_-_India_-_0006.jpg' },
  { restaurantId: ids.rest20, name: 'Chicken Changezi', price: 499, category: 'Curries', available: true, description: 'Chicken in a spiced onion-tomato Mughlai gravy.', image: 'https://live.staticflickr.com/3261/3449533112_5885bf5542_b.jpg' },
  { restaurantId: ids.rest20, name: 'Tandoori Roti', price: 40, category: 'Breads', available: true, description: 'Whole-wheat flatbread from the clay oven.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/74/2020-05-08_19_34_28_Chapati_being_made_in_a_pan_in_the_Franklin_Farm_section_of_Oak_Hill%2C_Fairfax_County%2C_Virginia.jpg/960px-2020-05-08_19_34_28_Chapati_being_made_in_a_pan_in_the_Franklin_Farm_section_of_Oak_Hill%2C_Fairfax_County%2C_Virginia.jpg' },
  { restaurantId: ids.rest20, name: 'Rumali Roti', price: 45, category: 'Breads', available: true, description: 'Thin handkerchief bread cooked on an inverted griddle.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/ca/Rumali_Roti_South_indian_Style.JPG/960px-Rumali_Roti_South_indian_Style.JPG' },
  { restaurantId: ids.rest20, name: 'Chicken Shawarma Roll', price: 249, category: 'Rolls', available: true, description: 'Spiced chicken, garlic sauce and veg in a soft roll.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e3/%D0%A8%D0%B0%D1%83%D1%80%D0%BC%D0%B0_6.jpg/960px-%D0%A8%D0%B0%D1%83%D1%80%D0%BC%D0%B0_6.jpg' },
  { restaurantId: ids.rest20, name: 'Phirni', price: 149, category: 'Desserts', available: true, description: 'Creamy ground-rice pudding flavoured with cardamom.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7a/Firni_Or_Phirni.jpg/960px-Firni_Or_Phirni.jpg' },
];

const reviews = [
  {
    restaurantId: ids.rest1,
    userId: ids.cust1,
    userName: 'Abhinav',
    rating: 5,
    text: 'The Tonkotsu Ramen is absolutely rich and authentic. It tastes like it was brewed straight in Tokyo. Fast delivery too!',
    date: '2026-06-18',
  },
  {
    restaurantId: ids.rest2,
    userId: ids.cust1,
    userName: 'Abhinav',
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

  // Save users one-by-one (not insertMany) so the pre-save hook runs and bcrypt-hashes
  // each plaintext `password` into `passwordHash`. insertMany skips document middleware.
  for (const u of users) {
    // eslint-disable-next-line no-await-in-loop
    await new User(u).save();
  }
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
