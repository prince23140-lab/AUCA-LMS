"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.searchController = void 0;
const prisma_1 = require("../utils/prisma");
const sanitize_1 = require("../utils/sanitize");
/**
 * GLOBAL SEARCH CONTROLLER
 * ========================
 * Provides a unified search endpoint that returns role-appropriate results.
 *
 * ROLE-BASED ACCESS:
 * - STUDENT:   Can search BOOKS only (title, author, ISBN)
 * - LIBRARIAN: Can search BOOKS + STUDENTS (name, email, studentId)
 * - ADMIN:     Can search EVERYTHING (Books, Students, Librarians, Departments, Borrow Requests)
 */
exports.searchController = {
    /**
     * GLOBAL SEARCH ENDPOINT
     * Accepts a query string and returns categorized results based on the user's role.
     * All inputs are sanitized before being used in database queries.
     */
    async globalSearch(req, res) {
        try {
            const role = req.user.role.toUpperCase();
            // 1. INPUT SANITIZATION: Clean the search query to prevent injection attacks
            const rawQuery = req.query.q;
            const query = (0, sanitize_1.sanitizeSearchQuery)(rawQuery);
            // If the query is empty after sanitization, return empty results
            if (!query || query.trim().length === 0) {
                return res.json({ books: [], students: [], librarians: [], departments: [], borrowRequests: [] });
            }
            const results = {
                books: [],
                students: [],
                librarians: [],
                departments: [],
                borrowRequests: [],
            };
            // ─── BOOKS: Available to ALL roles (STUDENT, LIBRARIAN, ADMIN) ──────
            results.books = await prisma_1.prisma.book.findMany({
                where: {
                    OR: [
                        { title: { contains: query, mode: 'insensitive' } },
                        { author: { contains: query, mode: 'insensitive' } },
                        { isbn: { contains: query, mode: 'insensitive' } },
                    ],
                },
                orderBy: { createdAt: 'desc' },
                take: 20, // Limit results for performance
            });
            // ─── STUDENTS: Available to LIBRARIAN and ADMIN ─────────────────────
            if (role === 'LIBRARIAN' || role === 'ADMIN') {
                results.students = await prisma_1.prisma.user.findMany({
                    where: {
                        role: 'STUDENT',
                        OR: [
                            { name: { contains: query, mode: 'insensitive' } },
                            { email: { contains: query, mode: 'insensitive' } },
                            { studentId: { contains: query, mode: 'insensitive' } },
                        ],
                    },
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        studentId: true,
                        createdAt: true,
                        department: { select: { name: true } },
                        faculty: { select: { name: true } },
                    },
                    orderBy: { createdAt: 'desc' },
                    take: 20,
                });
            }
            // ─── LIBRARIANS: Available to ADMIN only ───────────────────────────
            if (role === 'ADMIN') {
                results.librarians = await prisma_1.prisma.user.findMany({
                    where: {
                        role: 'LIBRARIAN',
                        OR: [
                            { name: { contains: query, mode: 'insensitive' } },
                            { email: { contains: query, mode: 'insensitive' } },
                        ],
                    },
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        createdAt: true,
                    },
                    orderBy: { createdAt: 'desc' },
                    take: 20,
                });
                // ─── DEPARTMENTS: Available to ADMIN only ────────────────────────
                results.departments = await prisma_1.prisma.department.findMany({
                    where: {
                        OR: [
                            { name: { contains: query, mode: 'insensitive' } },
                            { faculties: { some: { name: { contains: query, mode: 'insensitive' } } } },
                        ],
                    },
                    include: { faculties: true },
                    orderBy: { name: 'asc' },
                    take: 10,
                });
                // ─── BORROW REQUESTS: Available to ADMIN only ────────────────────
                results.borrowRequests = await prisma_1.prisma.borrowRequest.findMany({
                    where: {
                        OR: [
                            { book: { title: { contains: query, mode: 'insensitive' } } },
                            { student: { name: { contains: query, mode: 'insensitive' } } },
                            { student: { studentId: { contains: query, mode: 'insensitive' } } },
                        ],
                    },
                    include: {
                        student: { select: { id: true, name: true, email: true, studentId: true } },
                        book: { select: { id: true, title: true, author: true } },
                    },
                    orderBy: { createdAt: 'desc' },
                    take: 20,
                });
            }
            return res.json(results);
        }
        catch (error) {
            console.error('Global search error:', error);
            return res.status(500).json({ message: 'Internal server error' });
        }
    },
};
