"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.notificationController = void 0;
const prisma_1 = require("../utils/prisma");
const sanitize_1 = require("../utils/sanitize");
/**
 * NOTIFICATION CONTROLLER
 * Manages user-specific alerts and updates (e.g., borrow approvals, return confirmations).
 * All inputs are sanitized and validated.
 */
exports.notificationController = {
    /**
     * READ: Fetch all notifications for the currently logged-in user.
     * Sorted by newest first.
     */
    async getMyNotifications(req, res) {
        try {
            const userId = req.user.userId;
            const notifications = await prisma_1.prisma.notification.findMany({
                where: { userId },
                orderBy: { createdAt: 'desc' },
            });
            return res.json({ notifications });
        }
        catch (error) {
            console.error('Get notifications error:', error);
            return res.status(500).json({ message: 'Internal server error' });
        }
    },
    /**
     * UPDATE: Mark a specific notification as "read" to clear it from the UI badge.
     * Logic: Ensures the notification actually belongs to the requesting user.
     * Notification ID is sanitized and validated.
     */
    async markAsRead(req, res) {
        try {
            const userId = req.user.userId;
            // SANITIZE the notification ID
            const { isValid, id: notificationId } = (0, sanitize_1.sanitizeId)(req.params.id);
            if (!isValid) {
                return res.status(400).json({ message: 'Invalid notification ID format' });
            }
            // 1. OWNERSHIP CHECK: Prevent users from marking others' notifications as read
            const notification = await prisma_1.prisma.notification.findUnique({
                where: { id: notificationId },
            });
            if (!notification || notification.userId !== userId) {
                return res.status(404).json({ message: 'Notification not found' });
            }
            // 2. STATUS UPDATE
            await prisma_1.prisma.notification.update({
                where: { id: notificationId },
                data: { isRead: true },
            });
            return res.json({ message: 'Notification marked as read' });
        }
        catch (error) {
            console.error('Mark notification read error:', error);
            return res.status(500).json({ message: 'Internal server error' });
        }
    }
};
