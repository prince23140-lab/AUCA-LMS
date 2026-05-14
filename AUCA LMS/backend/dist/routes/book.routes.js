"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const book_controller_1 = require("../controllers/book.controller");
const auth_1 = require("../middlewares/auth");
/**
 * BOOK ROUTES
 * Defines the endpoints for managing the library catalog.
 * Access: Public (Read) | Staff (Write/Update/Delete)
 */
const router = (0, express_1.Router)();
// Public routes (Students can also access)
router.get('/', auth_1.authenticate, book_controller_1.bookController.getBooks);
router.get('/:id', auth_1.authenticate, book_controller_1.bookController.getBookById);
// Admin and Librarian routes
router.post('/', auth_1.authenticate, (0, auth_1.authorizeRoles)('ADMIN', 'LIBRARIAN'), book_controller_1.bookController.createBook);
router.put('/:id', auth_1.authenticate, (0, auth_1.authorizeRoles)('ADMIN', 'LIBRARIAN'), book_controller_1.bookController.updateBook);
router.delete('/:id', auth_1.authenticate, (0, auth_1.authorizeRoles)('ADMIN', 'LIBRARIAN'), book_controller_1.bookController.deleteBook);
exports.default = router;
