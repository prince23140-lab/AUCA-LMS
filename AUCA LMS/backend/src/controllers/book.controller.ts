import { Request, Response } from 'express';
import { prisma } from '../utils/prisma';
import {
  sanitizeString,
  sanitizeSearchQuery,
  sanitizeId,
  sanitizeISBN,
  sanitizeQuantity,
} from '../utils/sanitize';

/**
 * BOOK CONTROLLER
 * Manages the library's physical inventory, including title, author, and stock levels.
 * All inputs are sanitized to prevent injection attacks and malformed data.
 */
export const bookController = {
  /**
   * SEARCH & LIST: Retrieves all books, with optional keyword filtering.
   * Supports searching by Title, Author, or ISBN.
   * Search queries are sanitized before being used in database operations.
   */
  async getBooks(req: Request, res: Response) {
    try {
      // SANITIZE the search query to prevent injection
      const search = sanitizeSearchQuery(req.query.search);
      let whereClause = {};

      // Build a dynamic filter if a search term is present
      if (search) {
        whereClause = {
          OR: [
            { title: { contains: search, mode: 'insensitive' } },
            { author: { contains: search, mode: 'insensitive' } },
            { isbn: { contains: search, mode: 'insensitive' } },
          ],
        };
      }

      // Query database with the filter and newest first sorting
      const books = await prisma.book.findMany({
        where: whereClause,
        orderBy: { createdAt: 'desc' },
      });

      return res.json({ books });
    } catch (error) {
      console.error('Get books error:', error);
      return res.status(500).json({ message: 'Internal server error' });
    }
  },

  /**
   * READ: Fetch specific book details by its database ID.
   * ID is validated to ensure it's a positive integer.
   */
  async getBookById(req: Request, res: Response) {
    try {
      // SANITIZE the ID parameter
      const { isValid, id: bookId } = sanitizeId(req.params.id);
      if (!isValid) {
        return res.status(400).json({ message: 'Invalid book ID format' });
      }

      const book = await prisma.book.findUnique({
        where: { id: bookId },
      });

      if (!book) {
        return res.status(404).json({ message: 'Book not found' });
      }

      return res.json({ book });
    } catch (error) {
      console.error('Get book error:', error);
      return res.status(500).json({ message: 'Internal server error' });
    }
  },

  /**
   * CREATE: Register a new book in the system (Staff only).
   * Initially, available quantity equals total quantity.
   * All fields are validated and sanitized.
   */
  async createBook(req: Request, res: Response) {
    try {
      // SANITIZE all inputs
      const title = sanitizeString(req.body.title, 255);
      const author = sanitizeString(req.body.author, 255);
      const { isValid: isbnValid, isbn } = sanitizeISBN(req.body.isbn);
      const { isValid: qtyValid, quantity: totalQuantity } = sanitizeQuantity(req.body.totalQuantity);

      // VALIDATION: All fields required
      if (!title || title.length < 1) {
        return res.status(400).json({ message: 'Book title is required' });
      }
      if (!author || author.length < 1) {
        return res.status(400).json({ message: 'Author name is required' });
      }
      if (!req.body.isbn) {
        return res.status(400).json({ message: 'ISBN is required' });
      }
      if (!isbnValid) {
        return res.status(400).json({ message: 'ISBN must be a valid ISBN-10 or ISBN-13 format' });
      }
      if (!qtyValid) {
        return res.status(400).json({ message: 'Quantity must be a positive number (1-99999)' });
      }

      // 1. UNIQUE CONSTRAINT CHECK: Prevent duplicate ISBNs
      const existingBook = await prisma.book.findUnique({ where: { isbn } });
      if (existingBook) {
        return res.status(400).json({ message: 'Book with this ISBN already exists' });
      }

      // 2. INITIALIZATION: Set both total and available copies to the same amount
      const newBook = await prisma.book.create({
        data: {
          title,
          author,
          isbn,
          totalQuantity,
          availableQuantity: totalQuantity,
        },
      });

      return res.status(201).json({ message: 'Book created successfully', book: newBook });
    } catch (error) {
      console.error('Create book error:', error);
      return res.status(500).json({ message: 'Internal server error' });
    }
  },

  /**
   * UPDATE: Modify book information or adjust stock levels (Staff only).
   * Intelligently recalculates available copies when total copies are changed.
   * All inputs are validated and sanitized.
   */
  async updateBook(req: Request, res: Response) {
    try {
      // SANITIZE ID and all inputs
      const { isValid: idValid, id: bookId } = sanitizeId(req.params.id);
      if (!idValid) {
        return res.status(400).json({ message: 'Invalid book ID format' });
      }

      const title = sanitizeString(req.body.title, 255);
      const author = sanitizeString(req.body.author, 255);
      const { isValid: isbnValid, isbn } = sanitizeISBN(req.body.isbn);
      const { isValid: qtyValid, quantity: totalQuantity } = sanitizeQuantity(req.body.totalQuantity);

      // VALIDATION
      if (!title || title.length < 1) {
        return res.status(400).json({ message: 'Book title is required' });
      }
      if (!author || author.length < 1) {
        return res.status(400).json({ message: 'Author name is required' });
      }
      if (!req.body.isbn) {
        return res.status(400).json({ message: 'ISBN is required' });
      }
      if (!isbnValid) {
        return res.status(400).json({ message: 'ISBN must be a valid ISBN-10 or ISBN-13 format' });
      }
      if (!qtyValid) {
        return res.status(400).json({ message: 'Quantity must be a positive number (1-99999)' });
      }

      // 1. EXISTENCE CHECK
      const currentBook = await prisma.book.findUnique({ where: { id: bookId } });
      if (!currentBook) {
        return res.status(404).json({ message: 'Book not found' });
      }

      // 2. ISBN UNIQUENESS CHECK (if ISBN changed)
      if (isbn !== currentBook.isbn) {
        const existingIsbn = await prisma.book.findUnique({ where: { isbn } });
        if (existingIsbn) {
          return res.status(400).json({ message: 'Another book with this ISBN already exists' });
        }
      }

      // 3. STOCK LEVEL CALCULATION
      // We calculate the net change in copies to update the available pool correctly
      const quantityDifference = totalQuantity - currentBook.totalQuantity;
      let newAvailableQuantity = currentBook.availableQuantity + quantityDifference;

      // SAFETY CHECK: Prevent lowering stock below the number of currently borrowed books
      if (newAvailableQuantity < 0) {
        return res.status(400).json({ message: 'Cannot reduce total quantity below currently borrowed amount.' });
      }

      // 4. DATABASE SYNC
      const updatedBook = await prisma.book.update({
        where: { id: bookId },
        data: {
          title,
          author,
          isbn,
          totalQuantity,
          availableQuantity: newAvailableQuantity,
        },
      });

      return res.json({ message: 'Book updated successfully', book: updatedBook });
    } catch (error) {
      console.error('Update book error:', error);
      return res.status(500).json({ message: 'Internal server error' });
    }
  },

  /**
   * DELETE: Permanently remove a book from the library (Staff only).
   * Blocked if any student currently has the book or a pending request.
   */
  async deleteBook(req: Request, res: Response) {
    try {
      // SANITIZE the ID parameter
      const { isValid, id: bookId } = sanitizeId(req.params.id);
      if (!isValid) {
        return res.status(400).json({ message: 'Invalid book ID format' });
      }

      // 1. EXISTENCE CHECK
      const book = await prisma.book.findUnique({ where: { id: bookId } });
      if (!book) {
        return res.status(404).json({ message: 'Book not found' });
      }

      // 2. ACTIVE TRANSACTION CHECK: Look for PENDING or APPROVED requests
      const activeRequests = await prisma.borrowRequest.findFirst({
        where: {
          bookId,
          status: { in: ['PENDING', 'APPROVED'] }
        }
      });

      if (activeRequests) {
        return res.status(400).json({ message: 'Cannot delete book with active or pending borrow requests.' });
      }

      // 3. REMOVAL
      await prisma.book.delete({
        where: { id: bookId },
      });

      return res.json({ message: 'Book deleted successfully' });
    } catch (error) {
      console.error('Delete book error:', error);
      return res.status(500).json({ message: 'Internal server error' });
    }
  },
};
