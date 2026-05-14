import { Router } from 'express';
import { notificationController } from '../controllers/notification.controller';
import { authenticate } from '../middlewares/auth';

/**
 * NOTIFICATION ROUTES
 * Provides real-time alerts and updates for users.
 */
const router = Router();

// Secure all endpoints: Users can only see/edit their own notifications
router.use(authenticate);

// Personal Inbox: Fetch and interact with alerts
router.get('/', notificationController.getMyNotifications);
router.put('/:id/read', notificationController.markAsRead);

export default router;
