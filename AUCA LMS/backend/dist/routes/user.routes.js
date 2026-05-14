"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const user_controller_1 = require("../controllers/user.controller");
const auth_1 = require("../middlewares/auth");
/**
 * USER MANAGEMENT ROUTES
 * Handles administrative actions for managing students and staff.
 */
const router = (0, express_1.Router)();
// Secure all endpoints: Requires authentication
router.use(auth_1.authenticate);
// Student Directory: Manage the student population (Librarians & Admins)
router.get('/students', (0, auth_1.authorizeRoles)('ADMIN', 'LIBRARIAN'), user_controller_1.userController.getStudents);
router.post('/students', (0, auth_1.authorizeRoles)('ADMIN', 'LIBRARIAN'), user_controller_1.userController.createStudent);
router.put('/students/:id', (0, auth_1.authorizeRoles)('ADMIN', 'LIBRARIAN'), user_controller_1.userController.updateStudent);
router.delete('/students/:id', (0, auth_1.authorizeRoles)('ADMIN', 'LIBRARIAN'), user_controller_1.userController.deleteStudent);
// Staff Directory: Manage librarian accounts (System Administrators only)
router.get('/librarians', (0, auth_1.authorizeRoles)('ADMIN'), user_controller_1.userController.getLibrarians);
router.post('/librarians', (0, auth_1.authorizeRoles)('ADMIN'), user_controller_1.userController.createLibrarian);
router.put('/librarians/:id', (0, auth_1.authorizeRoles)('ADMIN'), user_controller_1.userController.updateLibrarian);
router.delete('/librarians/:id', (0, auth_1.authorizeRoles)('ADMIN'), user_controller_1.userController.deleteLibrarian);
exports.default = router;
