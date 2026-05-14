"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const borrow_controller_1 = require("../controllers/borrow.controller");
const auth_1 = require("../middlewares/auth");
/**
 * BORROW ROUTES
 * Manages the circulation of library materials.
 * Handles requests, approvals, rejections, and returns.
 */
const router = (0, express_1.Router)();
// All circulation endpoints require a valid session
router.use(auth_1.authenticate);
// Student actions
router.post('/request', (0, auth_1.authorizeRoles)('STUDENT'), borrow_controller_1.borrowController.requestBorrow);
router.get('/my-requests', (0, auth_1.authorizeRoles)('STUDENT'), borrow_controller_1.borrowController.getMyRequests);
// Staff actions
router.get('/', (0, auth_1.authorizeRoles)('ADMIN', 'LIBRARIAN'), borrow_controller_1.borrowController.getAllRequests);
router.put('/:id/approve', (0, auth_1.authorizeRoles)('ADMIN', 'LIBRARIAN'), borrow_controller_1.borrowController.approveRequest);
router.put('/:id/reject', (0, auth_1.authorizeRoles)('ADMIN', 'LIBRARIAN'), borrow_controller_1.borrowController.rejectRequest);
router.put('/:id/return', (0, auth_1.authorizeRoles)('ADMIN', 'LIBRARIAN'), borrow_controller_1.borrowController.returnBook);
exports.default = router;
