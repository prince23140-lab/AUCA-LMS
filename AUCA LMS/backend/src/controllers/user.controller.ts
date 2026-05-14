import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import { prisma } from '../utils/prisma';
import {
  sanitizeString,
  sanitizeEmail,
  sanitizeId,
  validatePassword,
} from '../utils/sanitize';

/**
 * USER CONTROLLER
 * Handles the administrative management of user accounts (Students and Librarians).
 * Enforces role-based permissions for account creation, modification, and deletion.
 * All inputs are sanitized to prevent SQL injection and XSS attacks.
 */
export const userController = {
  /**
   * DIRECTORY: Fetch all registered students.
   * Typically used by staff to manage the student body.
   */
  async getStudents(req: Request, res: Response) {
    try {
      const students = await prisma.user.findMany({
        where: { role: 'STUDENT' },
        select: { id: true, name: true, email: true, studentId: true, createdAt: true },
      });
      return res.json({ students });
    } catch (error) {
      console.error('Get students error:', error);
      return res.status(500).json({ message: 'Internal server error' });
    }
  },

  /**
   * REGISTRATION (ADMIN): Manually add a new student to the system.
   * Includes password hashing for security.
   * All inputs are sanitized and validated.
   */
  async createStudent(req: Request, res: Response) {
    try {
      // SANITIZE all inputs
      const name = sanitizeString(req.body.name, 100);
      const { isValid: emailValid, email } = sanitizeEmail(req.body.email);
      const { isValid: passwordValid, message: passwordMsg } = validatePassword(req.body.password);

      // VALIDATION
      if (!name || name.length < 2) {
        return res.status(400).json({ message: 'Name must be at least 2 characters long' });
      }
      if (!emailValid) {
        return res.status(400).json({ message: 'Please provide a valid email address' });
      }
      if (!passwordValid) {
        return res.status(400).json({ message: passwordMsg });
      }

      // 1. DUPLICATE CHECK
      const existingUser = await prisma.user.findUnique({ where: { email } });
      if (existingUser) {
        return res.status(400).json({ message: 'User already exists with this email' });
      }

      // 2. SECURITY: Hash the password before storage
      const hashedPassword = await bcrypt.hash(req.body.password, 10);

      // 3. PERSISTENCE
      const newStudent = await prisma.user.create({
        data: { name, email, password: hashedPassword, role: 'STUDENT' },
        select: { id: true, name: true, email: true },
      });

      return res.status(201).json({ message: 'Student created', student: newStudent });
    } catch (error) {
      console.error('Create student error:', error);
      return res.status(500).json({ message: 'Internal server error' });
    }
  },

  /**
   * UPDATE: Modify student profile details (Name/Email).
   * Inputs are sanitized and existence is verified.
   */
  async updateStudent(req: Request, res: Response) {
    try {
      // SANITIZE ID
      const { isValid: idValid, id: studentId } = sanitizeId(req.params.id);
      if (!idValid) {
        return res.status(400).json({ message: 'Invalid student ID format' });
      }

      // SANITIZE inputs
      const name = sanitizeString(req.body.name, 100);
      const { isValid: emailValid, email } = sanitizeEmail(req.body.email);

      // VALIDATION
      if (!name || name.length < 2) {
        return res.status(400).json({ message: 'Name must be at least 2 characters long' });
      }
      if (!emailValid) {
        return res.status(400).json({ message: 'Please provide a valid email address' });
      }

      // EXISTENCE CHECK
      const existingUser = await prisma.user.findUnique({ where: { id: studentId } });
      if (!existingUser) {
        return res.status(404).json({ message: 'Student not found' });
      }

      // EMAIL UNIQUENESS CHECK (if email changed)
      if (email !== existingUser.email) {
        const emailTaken = await prisma.user.findUnique({ where: { email } });
        if (emailTaken) {
          return res.status(400).json({ message: 'This email is already used by another account' });
        }
      }

      const updatedStudent = await prisma.user.update({
        where: { id: studentId },
        data: { name, email },
        select: { id: true, name: true, email: true },
      });

      return res.json({ message: 'Student updated', student: updatedStudent });
    } catch (error) {
      console.error('Update student error:', error);
      return res.status(500).json({ message: 'Internal server error' });
    }
  },

  /**
   * DELETE: Remove a student account from the system.
   * Validates the ID and checks existence before deletion.
   */
  async deleteStudent(req: Request, res: Response) {
    try {
      // SANITIZE ID
      const { isValid, id: studentId } = sanitizeId(req.params.id);
      if (!isValid) {
        return res.status(400).json({ message: 'Invalid student ID format' });
      }

      // EXISTENCE CHECK
      const existingUser = await prisma.user.findUnique({ where: { id: studentId } });
      if (!existingUser) {
        return res.status(404).json({ message: 'Student not found' });
      }

      await prisma.user.delete({
        where: { id: studentId },
      });

      return res.json({ message: 'Student deleted' });
    } catch (error) {
      console.error('Delete student error:', error);
      return res.status(500).json({ message: 'Internal server error' });
    }
  },

  /**
   * DIRECTORY (ADMIN): List all staff members with librarian privileges.
   */
  async getLibrarians(req: Request, res: Response) {
    try {
      const librarians = await prisma.user.findMany({
        where: { role: 'LIBRARIAN' },
        select: { id: true, name: true, email: true, createdAt: true },
      });
      return res.json({ librarians });
    } catch (error) {
      console.error('Get librarians error:', error);
      return res.status(500).json({ message: 'Internal server error' });
    }
  },

  /**
   * REGISTRATION (ADMIN): Grant librarian access to a new staff member.
   * All inputs are sanitized and validated.
   */
  async createLibrarian(req: Request, res: Response) {
    try {
      // SANITIZE all inputs
      const name = sanitizeString(req.body.name, 100);
      const { isValid: emailValid, email } = sanitizeEmail(req.body.email);
      const { isValid: passwordValid, message: passwordMsg } = validatePassword(req.body.password);

      // VALIDATION
      if (!name || name.length < 2) {
        return res.status(400).json({ message: 'Name must be at least 2 characters long' });
      }
      if (!emailValid) {
        return res.status(400).json({ message: 'Please provide a valid email address' });
      }
      if (!passwordValid) {
        return res.status(400).json({ message: passwordMsg });
      }

      const existingUser = await prisma.user.findUnique({ where: { email } });
      if (existingUser) {
        return res.status(400).json({ message: 'User already exists with this email' });
      }

      const hashedPassword = await bcrypt.hash(req.body.password, 10);

      const newLibrarian = await prisma.user.create({
        data: { name, email, password: hashedPassword, role: 'LIBRARIAN' },
        select: { id: true, name: true, email: true },
      });

      return res.status(201).json({ message: 'Librarian created', librarian: newLibrarian });
    } catch (error) {
      console.error('Create librarian error:', error);
      return res.status(500).json({ message: 'Internal server error' });
    }
  },

  /**
   * UPDATE (ADMIN): Modify librarian account details.
   * Inputs are sanitized and validated.
   */
  async updateLibrarian(req: Request, res: Response) {
    try {
      // SANITIZE ID
      const { isValid: idValid, id: librarianId } = sanitizeId(req.params.id);
      if (!idValid) {
        return res.status(400).json({ message: 'Invalid librarian ID format' });
      }

      // SANITIZE inputs
      const name = sanitizeString(req.body.name, 100);
      const { isValid: emailValid, email } = sanitizeEmail(req.body.email);

      // VALIDATION
      if (!name || name.length < 2) {
        return res.status(400).json({ message: 'Name must be at least 2 characters long' });
      }
      if (!emailValid) {
        return res.status(400).json({ message: 'Please provide a valid email address' });
      }

      // EXISTENCE CHECK
      const existingUser = await prisma.user.findUnique({ where: { id: librarianId } });
      if (!existingUser) {
        return res.status(404).json({ message: 'Librarian not found' });
      }

      // EMAIL UNIQUENESS CHECK (if email changed)
      if (email !== existingUser.email) {
        const emailTaken = await prisma.user.findUnique({ where: { email } });
        if (emailTaken) {
          return res.status(400).json({ message: 'This email is already used by another account' });
        }
      }

      const updatedLibrarian = await prisma.user.update({
        where: { id: librarianId },
        data: { name, email },
        select: { id: true, name: true, email: true },
      });

      return res.json({ message: 'Librarian updated', librarian: updatedLibrarian });
    } catch (error) {
      console.error('Update librarian error:', error);
      return res.status(500).json({ message: 'Internal server error' });
    }
  },

  /**
   * DELETE (ADMIN): Revoke librarian access and remove account.
   * Validates the ID and checks existence before deletion.
   */
  async deleteLibrarian(req: Request, res: Response) {
    try {
      // SANITIZE ID
      const { isValid, id: librarianId } = sanitizeId(req.params.id);
      if (!isValid) {
        return res.status(400).json({ message: 'Invalid librarian ID format' });
      }

      // EXISTENCE CHECK
      const existingUser = await prisma.user.findUnique({ where: { id: librarianId } });
      if (!existingUser) {
        return res.status(404).json({ message: 'Librarian not found' });
      }

      await prisma.user.delete({
        where: { id: librarianId },
      });

      return res.json({ message: 'Librarian deleted' });
    } catch (error) {
      console.error('Delete librarian error:', error);
      return res.status(500).json({ message: 'Internal server error' });
    }
  }
};
