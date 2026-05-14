"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_controller_1 = require("../controllers/auth.controller");
/**
 * AUTHENTICATION ROUTES
 * Handles user onboarding and session management.
 */
const router = (0, express_1.Router)();
// Registration and Login endpoints
router.post('/register', auth_controller_1.authController.register);
router.post('/login', auth_controller_1.authController.login);
exports.default = router;
