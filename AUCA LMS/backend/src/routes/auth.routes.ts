import { Router } from 'express';
import { authController } from '../controllers/auth.controller';

/*
 * Handles user onboarding and session management.
 */
const router = Router();

// Registration and Login endpoints
router.post('/register', authController.register);
router.post('/login', authController.login);

export default router;
