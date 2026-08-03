// Auth controller — JWT registration, login and profile.
//
// Auth is credential-based: the user proves identity with email + password only. The
// account's role is stored in the DB and resolved from the verified credentials — it is
// never chosen by the client. A real signed JWT (carrying the role) is issued on success.

import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { signToken } from '../utils/jwt.js';
import { User } from '../models/User.js';

function issue(user) {
  const token = signToken({ sub: user._id.toString(), role: user.role });
  return { user: user.toJSON(), token };
}

// POST /auth/register
// Public sign-up always provisions a customer account. Staff roles (merchant, delivery,
// admin) are created by an administrator, so the client cannot pick a role here.
export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    throw ApiError.badRequest('Name, email and password are required.');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw ApiError.badRequest('Please provide a valid email address.');
  }
  if (password.length < 6) {
    throw ApiError.badRequest('Password must be at least 6 characters.');
  }

  const exists = await User.findOne({ email: email.toLowerCase() });
  if (exists) throw ApiError.conflict('Email already registered.');

  const user = new User({
    name,
    email,
    role: 'customer',
    loyaltyPoints: 100,
  });
  user.password = password;

  await user.save();
  res.status(201).json(issue(user));
});

// POST /auth/login
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) throw ApiError.badRequest('Email and password are required.');

  const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');
  // Uniform failure message so we never reveal which accounts exist.
  if (!user || !user.passwordHash || !(await user.comparePassword(password))) {
    throw ApiError.unauthorized('Invalid email or password.');
  }
  if (user.status === 'suspended') {
    throw ApiError.forbidden('This account has been suspended by the administrator.');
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

  // Self-service profile fields only. loyaltyPoints and earnings are currency-like and are
  // NEVER client-writable — they are mutated server-side by the order/review/delivery flows.
  const allowed = ['name', 'avatar', 'phone'];
  const updates = {};
  for (const key of allowed) {
    if (req.body[key] !== undefined) updates[key] = req.body[key];
  }

  const user = await User.findById(id);
  if (!user) throw ApiError.notFound('User not found.');
  Object.assign(user, updates);
  if (req.body.password) {
    if (String(req.body.password).length < 6) {
      throw ApiError.badRequest('Password must be at least 6 characters.');
    }
    user.password = req.body.password;
  }
  await user.save();

  res.json(user.toJSON());
});
