"use strict";
/**
 * MAIN SERVER ENTRY POINT
 * Adventist University of Central Africa (AUCA)
 * Learning Management System (LMS) API
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
// Load environment variables from .env file
dotenv_1.default.config();
// --- Import Route Modules ---
const auth_routes_1 = __importDefault(require("./routes/auth.routes"));
const book_routes_1 = __importDefault(require("./routes/book.routes"));
const borrow_routes_1 = __importDefault(require("./routes/borrow.routes"));
const user_routes_1 = __importDefault(require("./routes/user.routes"));
const notification_routes_1 = __importDefault(require("./routes/notification.routes"));
const stats_routes_1 = __importDefault(require("./routes/stats.routes"));
const department_routes_1 = __importDefault(require("./routes/department.routes"));
const search_routes_1 = __importDefault(require("./routes/search.routes"));
const app = (0, express_1.default)();
const PORT = process.env.PORT || 3000;
// --- Global Middleware ---
app.use((0, cors_1.default)()); // Enable Cross-Origin Resource Sharing
app.use(express_1.default.json()); // Middleware to parse incoming JSON request bodies
// --- Route Registration ---
// All routes are prefixed with /api/
app.use('/api/auth', auth_routes_1.default); // Authentication (Login/Register)
app.use('/api/books', book_routes_1.default); // Book Catalog management
app.use('/api/borrow', borrow_routes_1.default); // Borrowing requests logic
app.use('/api/users', user_routes_1.default); // User management (Students/Librarians)
app.use('/api/notifications', notification_routes_1.default); // System notifications
app.use('/api/stats', stats_routes_1.default); // Dashboard analytics data
app.use('/api/departments', department_routes_1.default); // Academic structure management
app.use('/api/search', search_routes_1.default); // Global search (role-based)
// Health check route to verify server status
app.get('/', (req, res) => {
    res.send('AUCA LMS API is running.');
});
// --- Server Initialization ---
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    console.log('Ready to handle LMS requests.');
});
