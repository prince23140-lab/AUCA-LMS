import { Response } from 'express';
import { prisma } from '../utils/prisma';
import { AuthRequest } from '../middlewares/auth';
import { sanitizeId } from '../utils/sanitize';

/**
 * NOTIFICATION CONTROLLER
 * Manages user-specific alerts and updates (e.g., borrow approvals, return confirmations).
 * All inputs are sanitized and validated.
 */
export const notificationController = {
  /**
   * READ: Fetch all notifications for the currently logged-in user.
   * Sorted by newest first.
   */
  async getMyNotifications(req: AuthRequest, res: Response) {
    try {
      const userId = req.user!.userId;

      const notifications = await prisma.notification.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
      });

      return res.json({ notifications });
    } catch (error) {
      console.error('Get notifications error:', error);
      return res.status(500).json({ message: 'Internal server error' });
    }
  },

  /**
   * UPDATE: Mark a specific notification as "read" to clear it from the UI badge.
   * Logic: Ensures the notification actually belongs to the requesting user.
   * Notification ID is sanitized and validated.
   */
  async markAsRead(req: AuthRequest, res: Response) {
    try {
      const userId = req.user!.userId;

      // SANITIZE the notification ID
      const { isValid, id: notificationId } = sanitizeId(req.params.id);
      if (!isValid) {
        return res.status(400).json({ message: 'Invalid notification ID format' });
      }

      // 1. OWNERSHIP CHECK: Prevent users from marking others' notifications as read
      const notification = await prisma.notification.findUnique({
        where: { id: notificationId },
      });

      if (!notification || notification.userId !== userId) {
        return res.status(404).json({ message: 'Notification not found' });
      }

      // 2. STATUS UPDATE
      await prisma.notification.update({
        where: { id: notificationId },
        data: { isRead: true },
      });

      return res.json({ message: 'Notification marked as read' });
    } catch (error) {
      console.error('Mark notification read error:', error);
      return res.status(500).json({ message: 'Internal server error' });
    }
  }
};
