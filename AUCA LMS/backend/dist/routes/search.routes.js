"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const search_controller_1 = require("../controllers/search.controller");
const auth_1 = require("../middlewares/auth");
/**
 * GLOBAL SEARCH ROUTES
 * Provides a single unified search endpoint accessible to all authenticated users.
 * Results are automatically filtered based on the user's role (Student/Librarian/Admin).
 */
const router = (0, express_1.Router)();
// All search endpoints require authentication
router.use(auth_1.authenticate);
// GET /api/search?q=<query> — Returns role-appropriate search results
router.get('/', search_controller_1.searchController.globalSearch);
exports.default = router;
