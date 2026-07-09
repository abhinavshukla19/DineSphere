import { Router } from 'express';
import { listBookedTickets } from '../controllers/eventController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

// A customer's own booked event tickets.
router.get('/', protect, listBookedTickets);

export default router;
