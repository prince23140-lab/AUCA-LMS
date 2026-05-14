import { Router } from 'express';
import { bookController } from '../controllers/book.controller';
import { authenticate, authorizeRoles } from '../middlewares/auth';

/**
 * BOOK ROUTES
 * Defines the endpoints for managing the library catalog.
 * Access: Public (Read) | Staff (Write/Update/Delete)
 */
const router = Router();

// Public routes (Students can also access)
router.get('/', authenticate, bookController.getBooks);
router.get('/:id', authenticate, bookController.getBookById);

// Admin and Librarian routes
router.post('/', authenticate, authorizeRoles('ADMIN', 'LIBRARIAN'), bookController.createBook);
router.put('/:id', authenticate, authorizeRoles('ADMIN', 'LIBRARIAN'), bookController.updateBook);
router.delete('/:id', authenticate, authorizeRoles('ADMIN', 'LIBRARIAN'), bookController.deleteBook);

export default router;
