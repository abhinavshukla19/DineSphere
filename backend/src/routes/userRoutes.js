import { Router } from 'express';
import { listUsers, toggleUserStatus } from '../controllers/userController.js';
import { updateProfile } from '../controllers/authController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();

router.get('/', protect, listUsers);
router.put('/:id', protect, updateProfile);
router.post('/:id/toggle-status', protect, authorize('admin'), toggleUserStatus);

export default router;
