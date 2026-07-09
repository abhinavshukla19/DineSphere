import { Router } from 'express';
import { listReviews, createReview } from '../controllers/reviewController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

// Reviews are public so the storefront can render ratings before login.
router.get('/', listReviews);
router.post('/', protect, createReview);

export default router;
