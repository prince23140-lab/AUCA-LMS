"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.userController = void 0;
const bcrypt_1 = __importDefault(require("bcrypt"));
const prisma_1 = require("../utils/prisma");
const sanitize_1 = require("../utils/sanitize");
/**
 * USER CONTROLLER
 * Handles the administrative management of user accounts (Students and Librarians).
 * Enforces role-based permissions for account creation, modification, and deletion.
 * All inputs are sanitized to prevent SQL injection and XSS attacks.
 */
exports.userController = {
    /**
     * DIRECTORY: Fetch all registered students.
     * Typically used by staff to manage the student body.
     */
    async getStudents(req, res) {
        try {
            const students = await prisma_1.prisma.user.findMany({
                where: { role: 'STUDENT' },
                select: { id: true, name: true, email: true, studentId: true, createdAt: true },
            });
            return res.json({ students });
        }
        catch (error) {
            console.error('Get students error:', error);
            return res.status(500).json({ message: 'Internal server error' });
        }
    },
    /**
     * REGISTRATION (ADMIN): Manually add a new student to the system.
     * Includes password hashing for security.
     * All inputs are sanitized and validated.
     */
    async createStudent(req, res) {
        try {
            // SANITIZE all inputs
            const name = (0, sanitize_1.sanitizeString)(req.body.name, 100);
            const { isValid: emailValid, email } = (0, sanitize_1.sanitizeEmail)(req.body.email);
            const { isValid: passwordValid, message: passwordMsg } = (0, sanitize_1.validatePassword)(req.body.password);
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
            const existingUser = await prisma_1.prisma.user.findUnique({ where: { email } });
            if (existingUser) {
                return res.status(400).json({ message: 'User already exists with this email' });
            }
            // 2. SECURITY: Hash the password before storage
            const hashedPassword = await bcrypt_1.default.hash(req.body.password, 10);
            // 3. PERSISTENCE
            const newStudent = await prisma_1.prisma.user.create({
                data: { name, email, password: hashedPassword, role: 'STUDENT' },
                select: { id: true, name: true, email: true },
            });
            return res.status(201).json({ message: 'Student created', student: newStudent });
        }
        catch (error) {
            console.error('Create student error:', error);
            return res.status(500).json({ message: 'Internal server error' });
        }
    },
    /**
     * UPDATE: Modify student profile details (Name/Email).
     * Inputs are sanitized and existence is verified.
     */
    async updateStudent(req, res) {
        try {
            // SANITIZE ID
            const { isValid: idValid, id: studentId } = (0, sanitize_1.sanitizeId)(req.params.id);
            if (!idValid) {
                return res.status(400).json({ message: 'Invalid student ID format' });
            }
            // SANITIZE inputs
            const name = (0, sanitize_1.sanitizeString)(req.body.name, 100);
            const { isValid: emailValid, email } = (0, sanitize_1.sanitizeEmail)(req.body.email);
            // VALIDATION
            if (!name || name.length < 2) {
                return res.status(400).json({ message: 'Name must be at least 2 characters long' });
            }
            if (!emailValid) {
                return res.status(400).json({ message: 'Please provide a valid email address' });
            }
            // EXISTENCE CHECK
            const existingUser = await prisma_1.prisma.user.findUnique({ where: { id: studentId } });
            if (!existingUser) {
                return res.status(404).json({ message: 'Student not found' });
            }
            // EMAIL UNIQUENESS CHECK (if email changed)
            if (email !== existingUser.email) {
                const emailTaken = await prisma_1.prisma.user.findUnique({ where: { email } });
                if (emailTaken) {
                    return res.status(400).json({ message: 'This email is already used by another account' });
                }
            }
            const updatedStudent = await prisma_1.prisma.user.update({
                where: { id: studentId },
                data: { name, email },
                select: { id: true, name: true, email: true },
            });
            return res.json({ message: 'Student updated', student: updatedStudent });
        }
        catch (error) {
            console.error('Update student error:', error);
            return res.status(500).json({ message: 'Internal server error' });
        }
    },
    /**
     * DELETE: Remove a student account from the system.
     * Validates the ID and checks existence before deletion.
     */
    async deleteStudent(req, res) {
        try {
            // SANITIZE ID
            const { isValid, id: studentId } = (0, sanitize_1.sanitizeId)(req.params.id);
            if (!isValid) {
                return res.status(400).json({ message: 'Invalid student ID format' });
            }
            // EXISTENCE CHECK
            const existingUser = await prisma_1.prisma.user.findUnique({ where: { id: studentId } });
            if (!existingUser) {
                return res.status(404).json({ message: 'Student not found' });
            }
            await prisma_1.prisma.user.delete({
                where: { id: studentId },
            });
            return res.json({ message: 'Student deleted' });
        }
        catch (error) {
            console.error('Delete student error:', error);
            return res.status(500).json({ message: 'Internal server error' });
        }
    },
    /**
     * DIRECTORY (ADMIN): List all staff members with librarian privileges.
     */
    async getLibrarians(req, res) {
        try {
            const librarians = await prisma_1.prisma.user.findMany({
                where: { role: 'LIBRARIAN' },
                select: { id: true, name: true, email: true, createdAt: true },
            });
            return res.json({ librarians });
        }
        catch (error) {
            console.error('Get librarians error:', error);
            return res.status(500).json({ message: 'Internal server error' });
        }
    },
    /**
     * REGISTRATION (ADMIN): Grant librarian access to a new staff member.
     * All inputs are sanitized and validated.
     */
    async createLibrarian(req, res) {
        try {
            // SANITIZE all inputs
            const name = (0, sanitize_1.sanitizeString)(req.body.name, 100);
            const { isValid: emailValid, email } = (0, sanitize_1.sanitizeEmail)(req.body.email);
            const { isValid: passwordValid, message: passwordMsg } = (0, sanitize_1.validatePassword)(req.body.password);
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
            const existingUser = await prisma_1.prisma.user.findUnique({ where: { email } });
            if (existingUser) {
                return res.status(400).json({ message: 'User already exists with this email' });
            }
            const hashedPassword = await bcrypt_1.default.hash(req.body.password, 10);
            const newLibrarian = await prisma_1.prisma.user.create({
                data: { name, email, password: hashedPassword, role: 'LIBRARIAN' },
                select: { id: true, name: true, email: true },
            });
            return res.status(201).json({ message: 'Librarian created', librarian: newLibrarian });
        }
        catch (error) {
            console.error('Create librarian error:', error);
            return res.status(500).json({ message: 'Internal server error' });
        }
    },
    /**
     * UPDATE (ADMIN): Modify librarian account details.
     * Inputs are sanitized and validated.
     */
    async updateLibrarian(req, res) {
        try {
            // SANITIZE ID
            const { isValid: idValid, id: librarianId } = (0, sanitize_1.sanitizeId)(req.params.id);
            if (!idValid) {
                return res.status(400).json({ message: 'Invalid librarian ID format' });
            }
            // SANITIZE inputs
            const name = (0, sanitize_1.sanitizeString)(req.body.name, 100);
            const { isValid: emailValid, email } = (0, sanitize_1.sanitizeEmail)(req.body.email);
            // VALIDATION
            if (!name || name.length < 2) {
                return res.status(400).json({ message: 'Name must be at least 2 characters long' });
            }
            if (!emailValid) {
                return res.status(400).json({ message: 'Please provide a valid email address' });
            }
            // EXISTENCE CHECK
            const existingUser = await prisma_1.prisma.user.findUnique({ where: { id: librarianId } });
            if (!existingUser) {
                return res.status(404).json({ message: 'Librarian not found' });
            }
            // EMAIL UNIQUENESS CHECK (if email changed)
            if (email !== existingUser.email) {
                const emailTaken = await prisma_1.prisma.user.findUnique({ where: { email } });
                if (emailTaken) {
                    return res.status(400).json({ message: 'This email is already used by another account' });
                }
            }
            const updatedLibrarian = await prisma_1.prisma.user.update({
                where: { id: librarianId },
                data: { name, email },
                select: { id: true, name: true, email: true },
            });
            return res.json({ message: 'Librarian updated', librarian: updatedLibrarian });
        }
        catch (error) {
            console.error('Update librarian error:', error);
            return res.status(500).json({ message: 'Internal server error' });
        }
    },
    /**
     * DELETE (ADMIN): Revoke librarian access and remove account.
     * Validates the ID and checks existence before deletion.
     */
    async deleteLibrarian(req, res) {
        try {
            // SANITIZE ID
            const { isValid, id: librarianId } = (0, sanitize_1.sanitizeId)(req.params.id);
            if (!isValid) {
                return res.status(400).json({ message: 'Invalid librarian ID format' });
            }
            // EXISTENCE CHECK
            const existingUser = await prisma_1.prisma.user.findUnique({ where: { id: librarianId } });
            if (!existingUser) {
                return res.status(404).json({ message: 'Librarian not found' });
            }
            await prisma_1.prisma.user.delete({
                where: { id: librarianId },
            });
            return res.json({ message: 'Librarian deleted' });
        }
        catch (error) {
            console.error('Delete librarian error:', error);
            return res.status(500).json({ message: 'Internal server error' });
        }
    }
};
