import { Router } from 'express';
import { searchController } from '../controllers/search.controller';
import { authenticate } from '../middlewares/auth';

/**
 * GLOBAL SEARCH ROUTES
 * Provides a single unified search endpoint accessible to all authenticated users.
 * Results are automatically filtered based on the user's role (Student/Librarian/Admin).
 */
const router = Router();

// All search endpoints require authentication
router.use(authenticate);

// GET /api/search?q=<query> — Returns role-appropriate search results
router.get('/', searchController.globalSearch);

export default router;
