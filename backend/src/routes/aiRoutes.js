import { Router } from 'express';
import { suggestReview } from '../controllers/aiController.js';

const router = Router();

// Suggested-review generator for the customer review composer.
router.get('/suggest-review', suggestReview);

export default router;
