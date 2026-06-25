import { Router } from 'express';
import { listOrders, placeOrder, updateOrderStatus } from '../controllers/orderController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();

router.get('/', protect, listOrders);
router.post('/', protect, authorize('customer'), placeOrder);
// Merchants advance prep; couriers advance delivery — both authorized.
router.post('/:id/status', protect, authorize('merchant', 'delivery', 'admin'), updateOrderStatus);

export default router;
