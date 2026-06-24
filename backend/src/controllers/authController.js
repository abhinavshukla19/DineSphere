// Auth controller — JWT registration, login and profile.
//
// The frontend logs in with { email, role } (passwordless demo). We still issue a real
// signed JWT. If a password is supplied AND the account has one set, it is verified.

import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { signToken } from '../utils/jwt.js';
import { User, USER_ROLES } from '../models/User.js';
import { Restaurant, toGeoPoint } from '../models/Restaurant.js';
import { DEFAULT_CENTER } from '../utils/geo.js';

function issue(user) {
  const token = signToken({ sub: user._id.toString(), role: user.role });
  return { user: user.toJSON(), token };
}

// POST /auth/register
export const register = asyncHandler(async (req, res) => {
  const { name, email, role, restaurantName, password } = req.body;

  if (!name || !email || !role) {
    throw ApiError.badRequest('name, email and role are required.');
  }
  if (!USER_ROLES.includes(role)) {
    throw ApiError.badRequest(`role must be one of: ${USER_ROLES.join(', ')}`);
  }

  const exists = await User.findOne({ email: email.toLowerCase() });
  if (exists) throw ApiError.conflict('Email already registered.');

  const user = new User({
    name,
    email,
    role,
    loyaltyPoints: role === 'customer' ? 100 : undefined,
    earnings: role === 'delivery' ? 0 : undefined,
  });
  if (password) user.password = password;

  // Merchants get a restaurant created and linked on sign-up.
  if (role === 'merchant') {
    if (!restaurantName) throw ApiError.badRequest('restaurantName is required for merchant accounts.');
    // Scatter new restaurants slightly around the default city centre.
    const lat = DEFAULT_CENTER.lat + (Math.random() - 0.5) * 0.02;
    const lng = DEFAULT_CENTER.lng + (Math.random() - 0.5) * 0.02;
    const restaurant = await Restaurant.create({
      name: restaurantName,
      location: toGeoPoint(lat, lng),
      image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=600',
      cuisines: ['Continental', 'Fast Food'],
      rating: 4.0,
      address: 'New Restaurant Plaza, BKC, Mumbai',
      verified: false,
      ownerId: user._id,
    });
    user.restaurantId = restaurant._id;
  }

  await user.save();
  res.status(201).json(issue(user));
});

// POST /auth/login
export const login = asyncHandler(async (req, res) => {
  const { email, role, password } = req.body;
  if (!email || !role) throw ApiError.badRequest('email and role are required.');

  const user = await User.findOne({ email: email.toLowerCase(), role }).select('+passwordHash');
  if (!user) throw ApiError.unauthorized('User not found. Check the email and selected role.');
  if (user.status === 'suspended') {
    throw ApiError.forbidden('This account has been suspended by the administrator.');
  }
  // Only enforce a password when the account actually has one set.
  if (user.passwordHash && !user.comparePassword(password || '')) {
    throw ApiError.unauthorized('Incorrect password.');
  }

  res.json(issue(user));
});

// GET /auth/me
export const me = asyncHandler(async (req, res) => {
  res.json(req.user.toJSON());
});

// PUT /users/:id  (self or admin)
export const updateProfile = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (req.user.role !== 'admin' && req.user._id.toString() !== id) {
    throw ApiError.forbidden('You can only update your own profile.');
  }

  const allowed = ['name', 'avatar', 'phone', 'loyaltyPoints', 'earnings'];
  const updates = {};
  for (const key of allowed) {
    if (req.body[key] !== undefined) updates[key] = req.body[key];
  }
  if (req.body.password) updates.passwordHash = undefined; // handled below via virtual

  const user = await User.findById(id);
  if (!user) throw ApiError.notFound('User not found.');
  Object.assign(user, updates);
  if (req.body.password) user.password = req.body.password;
  await user.save();

  res.json(user.toJSON());
});
