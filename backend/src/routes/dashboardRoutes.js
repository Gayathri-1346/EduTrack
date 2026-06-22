import { Router } from 'express';
import { getDashboard } from '../controllers/dashboardController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

// Get current student's dashboard details (using token)
router.get('/', protect, getDashboard);

// Get specific student's dashboard details (using roll_no)
router.get('/:roll_no', protect, getDashboard);

export default router;
