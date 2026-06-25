// Menu controller — CRUD + availability toggle for restaurant menu items.

import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { MenuItem } from '../models/MenuItem.js';

// Guard: a merchant may only touch items belonging to their own restaurant.
function assertOwnsRestaurant(user, restaurantId) {
  if (user.role === 'admin') return;
  if (user.role !== 'merchant' || user.restaurantId?.toString() !== restaurantId?.toString()) {
    throw ApiError.forbidden('You can only manage your own restaurant menu.');
  }
}

// GET /menu?restaurantId=...
export const listMenu = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.restaurantId) filter.restaurantId = req.query.restaurantId;
  const items = await MenuItem.find(filter).sort({ category: 1, name: 1 });
  res.json(items.map((i) => i.toJSON()));
});

// POST /menu  (merchant)
export const createMenuItem = asyncHandler(async (req, res) => {
  const { restaurantId, name, price } = req.body;
  if (!restaurantId || !name || price === undefined) {
    throw ApiError.badRequest('restaurantId, name and price are required.');
  }
  assertOwnsRestaurant(req.user, restaurantId);

  const item = await MenuItem.create({
    restaurantId,
    name,
    price,
    description: req.body.description,
    image: req.body.image,
    category: req.body.category,
    available: req.body.available ?? true,
  });
  res.status(201).json(item.toJSON());
});

// PUT /menu/:id  (merchant)
export const updateMenuItem = asyncHandler(async (req, res) => {
  const item = await MenuItem.findById(req.params.id);
  if (!item) throw ApiError.notFound('Menu item not found.');
  assertOwnsRestaurant(req.user, item.restaurantId);

  const fields = ['name', 'price', 'description', 'image', 'category', 'available'];
  for (const f of fields) if (req.body[f] !== undefined) item[f] = req.body[f];
  await item.save();
  res.json(item.toJSON());
});

// POST /menu/:id/toggle-availability  (merchant)
export const toggleAvailability = asyncHandler(async (req, res) => {
  const item = await MenuItem.findById(req.params.id);
  if (!item) throw ApiError.notFound('Menu item not found.');
  assertOwnsRestaurant(req.user, item.restaurantId);

  item.available = !item.available;
  await item.save();
  res.json(item.toJSON());
});
