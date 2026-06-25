import { Router } from 'express';
import {
  listMenu,
  createMenuItem,
  updateMenuItem,
  toggleAvailability,
} from '../controllers/menuController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();

router.get('/', listMenu);
router.post('/', protect, authorize('merchant', 'admin'), createMenuItem);
router.put('/:id', protect, authorize('merchant', 'admin'), updateMenuItem);
router.post('/:id/toggle-availability', protect, authorize('merchant', 'admin'), toggleAvailability);

export default router;
