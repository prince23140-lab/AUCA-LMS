"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const stats_controller_1 = require("../controllers/stats.controller");
const auth_1 = require("../middlewares/auth");
/**
 * ANALYTICS ROUTES
 * Provides summary data for the dashboard UI.
 */
const router = (0, express_1.Router)();
// Secure metrics for dashboard widgets
router.get('/dashboard', auth_1.authenticate, stats_controller_1.statsController.getDashboardStats);
router.get('/catalog', auth_1.authenticate, stats_controller_1.statsController.getCatalogStats);
exports.default = router;
