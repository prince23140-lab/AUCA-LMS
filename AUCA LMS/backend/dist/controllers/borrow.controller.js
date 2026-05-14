"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.borrowController = void 0;
const prisma_1 = require("../utils/prisma");
const sanitize_1 = require("../utils/sanitize");
/**
 * BORROW CONTROLLER
 * Handles the end-to-end lifecycle of a book borrowing transaction.
 * Includes: Requesting, Approving, Rejecting, and Returning books.
 * All inputs (IDs) are sanitized and validated.
 */
exports.borrowController = {
    /**
     * STUDENT: Submit a new request to borrow a book.
     * Logic: Checks inventory availability and ensures no duplicate requests.
     */
    async requestBorrow(req, res) {
        try {
            const studentId = req.user.userId;
            // SANITIZE the book ID from request body
            const { isValid, id: bookId } = (0, sanitize_1.sanitizeId)(req.body.bookId);
            if (!isValid) {
                return res.status(400).json({ message: 'Invalid book ID' });
            }
            // 1. EXISTENCE CHECK
            const book = await prisma_1.prisma.book.findUnique({ where: { id: bookId } });
            if (!book) {
                return res.status(404).json({ message: 'Book not found' });
            }
            // 2. STOCK LEVEL CHECK
            // "if they are out of quantity and all are borrowed you can't be able to borrow them"
            if (book.availableQuantity <= 0) {
                return res.status(400).json({ message: 'This book is currently out of stock or all copies are borrowed.' });
            }
            // 3. DUPLICATE CHECK: Prevent a student from having multiple active requests/borrows for the same book
            const existingRequest = await prisma_1.prisma.borrowRequest.findFirst({
                where: {
                    studentId,
                    bookId,
                    status: { in: ['PENDING', 'APPROVED'] },
                },
            });
            if (existingRequest) {
                return res.status(400).json({ message: 'You have already requested or currently have this book.' });
            }
            // 4. CREATION: Status starts as PENDING until staff approval
            const request = await prisma_1.prisma.borrowRequest.create({
                data: {
                    studentId,
                    bookId,
                    status: 'PENDING',
                },
            });
            return res.status(201).json({ message: 'Borrow request submitted successfully.', request });
        }
        catch (error) {
            console.error('Request borrow error:', error);
            return res.status(500).json({ message: 'Internal server error' });
        }
    },
    /**
     * LIBRARIAN/ADMIN: View all borrow transactions across the entire library.
     * Includes detailed student and book information.
     */
    async getAllRequests(req, res) {
        try {
            const requests = await prisma_1.prisma.borrowRequest.findMany({
                include: {
                    student: { select: { id: true, name: true, email: true } },
                    book: { select: { id: true, title: true, author: true } },
                },
                orderBy: { createdAt: 'desc' },
            });
            return res.json({ requests });
        }
        catch (error) {
            console.error('Get all requests error:', error);
            return res.status(500).json({ message: 'Internal server error' });
        }
    },
    /**
     * STUDENT: View personal borrow history and current status of requests.
     */
    async getMyRequests(req, res) {
        try {
            const studentId = req.user.userId;
            const requests = await prisma_1.prisma.borrowRequest.findMany({
                where: { studentId },
                include: {
                    book: { select: { id: true, title: true, author: true } },
                },
                orderBy: { createdAt: 'desc' },
            });
            return res.json({ requests });
        }
        catch (error) {
            console.error('Get my requests error:', error);
            return res.status(500).json({ message: 'Internal server error' });
        }
    },
    /**
     * LIBRARIAN/ADMIN: Approve a pending request.
     * Uses a TRANSACTION to atomically:
     * 1. Change status to APPROVED
     * 2. Decrement available book stock
     * 3. Notify the student
     */
    async approveRequest(req, res) {
        try {
            // SANITIZE the request ID
            const { isValid, id: requestId } = (0, sanitize_1.sanitizeId)(req.params.id);
            if (!isValid) {
                return res.status(400).json({ message: 'Invalid request ID format' });
            }
            const result = await prisma_1.prisma.$transaction(async (tx) => {
                // Find request
                const borrowReq = await tx.borrowRequest.findUnique({
                    where: { id: requestId },
                    include: { book: true }
                });
                if (!borrowReq)
                    throw new Error('Request not found');
                if (borrowReq.status !== 'PENDING')
                    throw new Error('Request is not in PENDING state');
                if (borrowReq.book.availableQuantity <= 0)
                    throw new Error('Book is no longer available');
                // Status Update
                const updatedRequest = await tx.borrowRequest.update({
                    where: { id: requestId },
                    data: { status: 'APPROVED' },
                });
                // Inventory Management
                await tx.book.update({
                    where: { id: borrowReq.bookId },
                    data: { availableQuantity: { decrement: 1 } },
                });
                // Notifications
                await tx.notification.create({
                    data: {
                        userId: borrowReq.studentId,
                        message: `Your request to borrow "${borrowReq.book.title}" has been approved. Please go pick it up.`,
                    },
                });
                return updatedRequest;
            });
            return res.json({ message: 'Request approved successfully', request: result });
        }
        catch (error) {
            console.error('Approve request error:', error);
            if (error.message === 'Request not found')
                return res.status(404).json({ message: error.message });
            if (error.message === 'Request is not in PENDING state' || error.message === 'Book is no longer available') {
                return res.status(400).json({ message: error.message });
            }
            return res.status(500).json({ message: 'Internal server error' });
        }
    },
    /**
     * LIBRARIAN/ADMIN: Confirm a book has been returned.
     * Uses a TRANSACTION to atomically:
     * 1. Change status to RETURNED and set return date
     * 2. Increment available book stock
     * 3. Notify the student
     */
    async returnBook(req, res) {
        try {
            // SANITIZE the request ID
            const { isValid, id: requestId } = (0, sanitize_1.sanitizeId)(req.params.id);
            if (!isValid) {
                return res.status(400).json({ message: 'Invalid request ID format' });
            }
            const result = await prisma_1.prisma.$transaction(async (tx) => {
                const borrowReq = await tx.borrowRequest.findUnique({
                    where: { id: requestId },
                    include: { book: true }
                });
                if (!borrowReq)
                    throw new Error('Request not found');
                if (borrowReq.status !== 'APPROVED')
                    throw new Error('Only approved (borrowed) books can be returned');
                // Status & Date Update
                const updatedRequest = await tx.borrowRequest.update({
                    where: { id: requestId },
                    data: {
                        status: 'RETURNED',
                        returnDate: new Date()
                    },
                });
                // Inventory Restoration
                await tx.book.update({
                    where: { id: borrowReq.bookId },
                    data: { availableQuantity: { increment: 1 } },
                });
                // Confirmation Notification
                await tx.notification.create({
                    data: {
                        userId: borrowReq.studentId,
                        message: `Your return of "${borrowReq.book.title}" has been confirmed by the librarian. Thank you!`,
                    },
                });
                return updatedRequest;
            });
            return res.json({ message: 'Book marked as returned successfully', request: result });
        }
        catch (error) {
            console.error('Return book error:', error);
            if (error.message === 'Request not found')
                return res.status(404).json({ message: error.message });
            if (error.message === 'Only approved (borrowed) books can be returned')
                return res.status(400).json({ message: error.message });
            return res.status(500).json({ message: 'Internal server error' });
        }
    },
    /**
     * LIBRARIAN/ADMIN: Reject a student's request.
     * Reverts the request status and notifies the user.
     */
    async rejectRequest(req, res) {
        try {
            // SANITIZE the request ID
            const { isValid, id: requestId } = (0, sanitize_1.sanitizeId)(req.params.id);
            if (!isValid) {
                return res.status(400).json({ message: 'Invalid request ID format' });
            }
            const result = await prisma_1.prisma.$transaction(async (tx) => {
                const borrowReq = await tx.borrowRequest.findUnique({
                    where: { id: requestId },
                    include: { book: true }
                });
                if (!borrowReq || borrowReq.status !== 'PENDING') {
                    throw new Error('Invalid request or not in PENDING state');
                }
                const updatedRequest = await tx.borrowRequest.update({
                    where: { id: requestId },
                    data: { status: 'REJECTED' },
                });
                await tx.notification.create({
                    data: {
                        userId: borrowReq.studentId,
                        message: `Your request to borrow "${borrowReq.book.title}" has been rejected.`,
                    },
                });
                return updatedRequest;
            });
            return res.json({ message: 'Request rejected', request: result });
        }
        catch (error) {
            console.error('Reject request error:', error);
            return res.status(400).json({ message: error.message || 'Internal server error' });
        }
    }
};
