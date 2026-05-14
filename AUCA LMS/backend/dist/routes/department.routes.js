"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const department_controller_1 = require("../controllers/department.controller");
const auth_1 = require("../middlewares/auth");
/**
 * DEPARTMENT & FACULTY ROUTES
 * Manages the academic organizational structure of the university.
 */
const router = (0, express_1.Router)();
// Registration Helper: Students fetch this list when creating an account
router.get('/', department_controller_1.departmentController.getAll);
// Administrative CRUD: Restricted to system administrators
router.post('/', auth_1.authenticate, (0, auth_1.authorizeRoles)('ADMIN'), department_controller_1.departmentController.create);
router.put('/:id', auth_1.authenticate, (0, auth_1.authorizeRoles)('ADMIN'), department_controller_1.departmentController.update);
router.delete('/:id', auth_1.authenticate, (0, auth_1.authorizeRoles)('ADMIN'), department_controller_1.departmentController.remove);
// Nested Resources: Manage faculties under a specific department
router.post('/:id/faculties', auth_1.authenticate, (0, auth_1.authorizeRoles)('ADMIN'), department_controller_1.departmentController.addFaculty);
router.delete('/:deptId/faculties/:facId', auth_1.authenticate, (0, auth_1.authorizeRoles)('ADMIN'), department_controller_1.departmentController.removeFaculty);
exports.default = router;
