import { Router } from 'express';
import {
  listRestaurants,
  getRestaurant,
  createRestaurant,
  verifyRestaurant,
} from '../controllers/restaurantController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();

// Discovery is public so the storefront can render before login.
router.get('/', listRestaurants);
router.get('/:id', getRestaurant);
router.post('/', protect, authorize('merchant', 'admin'), createRestaurant);
router.post('/:id/verify', protect, authorize('admin'), verifyRestaurant);

export default router;
