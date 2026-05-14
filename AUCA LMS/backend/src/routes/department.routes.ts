import { Router } from 'express';
import { departmentController } from '../controllers/department.controller';
import { authenticate, authorizeRoles } from '../middlewares/auth';

/**
 * DEPARTMENT & FACULTY ROUTES
 * Manages the academic organizational structure of the university.
 */
const router = Router();

// Registration Helper: Students fetch this list when creating an account
router.get('/', departmentController.getAll);

// Administrative CRUD: Restricted to system administrators
router.post('/', authenticate, authorizeRoles('ADMIN'), departmentController.create);
router.put('/:id', authenticate, authorizeRoles('ADMIN'), departmentController.update);
router.delete('/:id', authenticate, authorizeRoles('ADMIN'), departmentController.remove);

// Nested Resources: Manage faculties under a specific department
router.post('/:id/faculties', authenticate, authorizeRoles('ADMIN'), departmentController.addFaculty);
router.delete('/:deptId/faculties/:facId', authenticate, authorizeRoles('ADMIN'), departmentController.removeFaculty);

export default router;
