import { Router } from 'express';
import { userController } from '../controllers/user.controller';
import { authenticate, authorizeRoles } from '../middlewares/auth';

/**
 * USER MANAGEMENT ROUTES
 * Handles administrative actions for managing students and staff.
 */
const router = Router();

// Secure all endpoints: Requires authentication
router.use(authenticate);

// Student Directory: Manage the student population (Librarians & Admins)
router.get('/students', authorizeRoles('ADMIN', 'LIBRARIAN'), userController.getStudents);
router.post('/students', authorizeRoles('ADMIN', 'LIBRARIAN'), userController.createStudent);
router.put('/students/:id', authorizeRoles('ADMIN', 'LIBRARIAN'), userController.updateStudent);
router.delete('/students/:id', authorizeRoles('ADMIN', 'LIBRARIAN'), userController.deleteStudent);

// Staff Directory: Manage librarian accounts (System Administrators only)
router.get('/librarians', authorizeRoles('ADMIN'), userController.getLibrarians);
router.post('/librarians', authorizeRoles('ADMIN'), userController.createLibrarian);
router.put('/librarians/:id', authorizeRoles('ADMIN'), userController.updateLibrarian);
router.delete('/librarians/:id', authorizeRoles('ADMIN'), userController.deleteLibrarian);

export default router;
