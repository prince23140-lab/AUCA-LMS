import { Router } from 'express';
import { statsController } from '../controllers/stats.controller';
import { authenticate } from '../middlewares/auth';

/**
 * ANALYTICS ROUTES
 * Provides summary data for the dashboard UI.
 */
const router = Router();

// Secure metrics for dashboard widgets
router.get('/dashboard', authenticate, statsController.getDashboardStats);
router.get('/catalog', authenticate, statsController.getCatalogStats);

export default router;
