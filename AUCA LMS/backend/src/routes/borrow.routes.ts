import { Router } from 'express';
import { borrowController } from '../controllers/borrow.controller';
import { authenticate, authorizeRoles } from '../middlewares/auth';

/**
 * BORROW ROUTES
 * Manages the circulation of library materials.
 * Handles requests, approvals, rejections, and returns.
 */
const router = Router();

// All circulation endpoints require a valid session
router.use(authenticate);

// Student actions
router.post('/request', authorizeRoles('STUDENT'), borrowController.requestBorrow);
router.get('/my-requests', authorizeRoles('STUDENT'), borrowController.getMyRequests);

// Staff actions
router.get('/', authorizeRoles('ADMIN', 'LIBRARIAN'), borrowController.getAllRequests);
router.put('/:id/approve', authorizeRoles('ADMIN', 'LIBRARIAN'), borrowController.approveRequest);
router.put('/:id/reject', authorizeRoles('ADMIN', 'LIBRARIAN'), borrowController.rejectRequest);
router.put('/:id/return', authorizeRoles('ADMIN', 'LIBRARIAN'), borrowController.returnBook);

export default router;
