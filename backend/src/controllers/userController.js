// User controller — directory listing and admin suspension toggle.

import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { User } from '../models/User.js';

// GET /users  (authenticated; the frontend uses this to refresh loyalty/earnings)
export const listUsers = asyncHandler(async (_req, res) => {
  const users = await User.find().sort({ createdAt: 1 });
  res.json(users.map((u) => u.toJSON()));
});

// POST /users/:id/toggle-status  (admin only)
export const toggleUserStatus = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw ApiError.notFound('User not found.');
  user.status = user.status === 'active' ? 'suspended' : 'active';
  await user.save();
  res.json(user.toJSON());
});
