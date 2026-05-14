"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.statsController = void 0;
const prisma_1 = require("../utils/prisma");
/**
 * STATS CONTROLLER
 * Aggregates data from multiple tables to provide high-level metrics for the UI.
 * Used to populate cards and charts in the Dashboard Overview and Catalog pages.
 */
exports.statsController = {
    /**
     * DASHBOARD OVERVIEW: Calculate top-level metrics.
     * Logic: Sums up inventory and counts active users/borrowers.
     */
    async getDashboardStats(req, res) {
        try {
            // 1. INVENTORY AGGREGATION: Calculate total copies and total titles
            const bookData = await prisma_1.prisma.book.aggregate({
                _sum: {
                    totalQuantity: true,
                    availableQuantity: true
                },
                _count: {
                    id: true
                }
            });
            const totalBooks = bookData._sum.totalQuantity || 0;
            const availableBooks = bookData._sum.availableQuantity || 0;
            // 2. ACTIVE BORROWS: Count students currently holding a book
            const activeBorrows = await prisma_1.prisma.borrowRequest.count({
                where: { status: 'APPROVED' }
            });
            // 3. STUDENT DIRECTORY: Count of all registered students
            const totalStudents = await prisma_1.prisma.user.count({
                where: { role: 'STUDENT' }
            });
            return res.json({
                totalBooks,
                activeBorrows,
                totalStudents,
                availableBooks,
                totalTitles: bookData._count.id
            });
        }
        catch (error) {
            console.error('Get dashboard stats error:', error);
            return res.status(500).json({ message: 'Internal server error' });
        }
    },
    /**
     * CATALOG METRICS: Specific stats for the Book List page.
     * Logic: Tracks physical circulation status (Borrowed vs Returned).
     */
    async getCatalogStats(req, res) {
        try {
            // 1. TOTAL COPIES
            const bookData = await prisma_1.prisma.book.aggregate({
                _sum: {
                    totalQuantity: true
                }
            });
            // 2. CIRCULATION: Currently checked out
            const borrowedBooks = await prisma_1.prisma.borrowRequest.count({
                where: { status: 'APPROVED' }
            });
            // 3. HISTORY: Lifetime returns
            const returnedBooks = await prisma_1.prisma.borrowRequest.count({
                where: { status: 'RETURNED' }
            });
            return res.json({
                totalBooks: bookData._sum.totalQuantity || 0,
                borrowedBooks,
                returnedBooks
            });
        }
        catch (error) {
            console.error('Get catalog stats error:', error);
            return res.status(500).json({ message: 'Internal server error' });
        }
    }
};
