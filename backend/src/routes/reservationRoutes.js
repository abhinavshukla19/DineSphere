import { Router } from 'express';
import {
  listReservations,
  bookReservation,
  updateReservationStatus,
} from '../controllers/reservationController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();

router.get('/', protect, listReservations);
router.post('/', protect, authorize('customer'), bookReservation);
// Merchants (and admins) respond to booking requests.
router.post('/:id/status', protect, authorize('merchant', 'admin'), updateReservationStatus);

export default router;
