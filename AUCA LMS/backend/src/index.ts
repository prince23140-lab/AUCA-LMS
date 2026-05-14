/**
 * MAIN SERVER ENTRY POINT
 * Adventist University of Central Africa (AUCA)
 * Learning Management System (LMS) API
 */

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

// Load environment variables from .env file
dotenv.config();

// --- Import Route Modules ---
import authRoutes from './routes/auth.routes';
import bookRoutes from './routes/book.routes';
import borrowRoutes from './routes/borrow.routes';
import userRoutes from './routes/user.routes';
import notificationRoutes from './routes/notification.routes';
import statsRoutes from './routes/stats.routes';
import departmentRoutes from './routes/department.routes';
import searchRoutes from './routes/search.routes';

const app = express();
const PORT = process.env.PORT || 3000;

// --- Global Middleware ---
app.use(cors()); // Enable Cross-Origin Resource Sharing
app.use(express.json()); // Middleware to parse incoming JSON request bodies

// --- Route Registration ---
// All routes are prefixed with /api/
app.use('/api/auth', authRoutes);         // Authentication (Login/Register)
app.use('/api/books', bookRoutes);        // Book Catalog management
app.use('/api/borrow', borrowRoutes);      // Borrowing requests logic
app.use('/api/users', userRoutes);         // User management (Students/Librarians)
app.use('/api/notifications', notificationRoutes); // System notifications
app.use('/api/stats', statsRoutes);        // Dashboard analytics data
app.use('/api/departments', departmentRoutes); // Academic structure management
app.use('/api/search', searchRoutes);            // Global search (role-based)

// Health check route to verify server status
app.get('/', (req, res) => {
  res.send('AUCA LMS API is running.');
});

// --- Server Initialization ---
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log('Ready to handle LMS requests.');
});
