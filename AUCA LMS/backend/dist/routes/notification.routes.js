"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const notification_controller_1 = require("../controllers/notification.controller");
const auth_1 = require("../middlewares/auth");
/**
 * NOTIFICATION ROUTES
 * Provides real-time alerts and updates for users.
 */
const router = (0, express_1.Router)();
// Secure all endpoints: Users can only see/edit their own notifications
router.use(auth_1.authenticate);
// Personal Inbox: Fetch and interact with alerts
router.get('/', notification_controller_1.notificationController.getMyNotifications);
router.put('/:id/read', notification_controller_1.notificationController.markAsRead);
exports.default = router;
