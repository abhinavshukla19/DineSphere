import { Router } from 'express';
import { listUsers, toggleUserStatus } from '../controllers/userController.js';
import { updateProfile } from '../controllers/authController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();

// The full directory (every user's email/phone/role) is admin-only.
router.get('/', protect, authorize('admin'), listUsers);
router.put('/:id', protect, updateProfile);
router.post('/:id/toggle-status', protect, authorize('admin'), toggleUserStatus);

export default router;
