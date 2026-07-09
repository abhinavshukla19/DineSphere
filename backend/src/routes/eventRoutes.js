import { Router } from 'express';
import { listEvents, bookEventTicket } from '../controllers/eventController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();

// Events are public so the storefront can advertise them before login.
router.get('/', listEvents);
router.post('/:id/book', protect, authorize('customer'), bookEventTicket);

export default router;
