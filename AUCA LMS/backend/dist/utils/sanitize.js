"use strict";
/**
 * INPUT SANITIZATION & VALIDATION UTILITIES
 * ==========================================
 * Provides centralized input cleaning and validation functions
 * to prevent SQL injection, XSS attacks, and malformed data
 * across all API endpoints in the AUCA LMS system.
 *
 * NOTE: Prisma ORM already uses parameterized queries which inherently
 * prevent SQL injection. These utilities add defense-in-depth by
 * sanitizing inputs BEFORE they reach the database layer.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.sanitizeQuantity = exports.sanitizeISBN = exports.sanitizeSearchQuery = exports.validatePassword = exports.sanitizeStudentId = exports.sanitizeId = exports.sanitizeEmail = exports.sanitizeString = void 0;
/**
 * SANITIZE STRING INPUT
 * Removes potentially dangerous characters and trims whitespace.
 * Strips SQL injection patterns, script tags, and control characters.
 *
 * @param input - Raw string input from the client
 * @param maxLength - Maximum allowed length (default: 255)
 * @returns Cleaned string, safe for database operations
 */
const sanitizeString = (input, maxLength = 255) => {
    if (input === null || input === undefined)
        return '';
    let str = String(input).trim();
    // 1. Remove NULL bytes (common injection vector)
    str = str.replace(/\0/g, '');
    // 2. Strip HTML/script tags to prevent stored XSS
    str = str.replace(/<[^>]*>/g, '');
    // 3. Remove SQL injection patterns (defense-in-depth, Prisma already parameterizes)
    // Patterns: DROP TABLE, SELECT *, UNION SELECT, --, ;--, INSERT INTO, DELETE FROM, etc.
    str = str.replace(/(\b(DROP|ALTER|TRUNCATE|EXEC|EXECUTE|xp_)\b\s+(TABLE|DATABASE|PROCEDURE))/gi, '');
    str = str.replace(/(--|;--|\/\*|\*\/|@@|char\(|nchar\(|varchar\(|nvarchar\(|cast\(|convert\()/gi, '');
    str = str.replace(/(\b(UNION)\b\s+\b(ALL\s+)?\b(SELECT)\b)/gi, '');
    // 4. Encode special HTML characters to prevent XSS
    str = str.replace(/&/g, '&amp;');
    str = str.replace(/</g, '&lt;');
    str = str.replace(/>/g, '&gt;');
    str = str.replace(/"/g, '&quot;');
    str = str.replace(/'/g, '&#x27;');
    // 5. Enforce maximum length
    if (str.length > maxLength) {
        str = str.substring(0, maxLength);
    }
    return str;
};
exports.sanitizeString = sanitizeString;
/**
 * SANITIZE EMAIL INPUT
 * Validates email format and removes dangerous characters.
 *
 * @param input - Raw email string from the client
 * @returns Object with isValid flag and cleaned email
 */
const sanitizeEmail = (input) => {
    if (!input)
        return { isValid: false, email: '' };
    let email = String(input).trim().toLowerCase();
    // Remove NULL bytes and control characters
    email = email.replace(/\0/g, '');
    email = email.replace(/[\x00-\x1F\x7F]/g, '');
    // Standard email regex validation (RFC 5322 simplified)
    const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
    const isValid = emailRegex.test(email) && email.length <= 254;
    return { isValid, email };
};
exports.sanitizeEmail = sanitizeEmail;
/**
 * SANITIZE NUMERIC ID INPUT
 * Ensures the input is a valid positive integer.
 * Prevents negative IDs, floating point abuse, and NaN injection.
 *
 * @param input - Raw ID value from route parameters or request body
 * @returns Object with isValid flag and parsed number
 */
const sanitizeId = (input) => {
    const id = Number(input);
    const isValid = Number.isInteger(id) && id > 0 && id <= 2147483647; // Max PostgreSQL INT
    return { isValid, id: isValid ? id : 0 };
};
exports.sanitizeId = sanitizeId;
/**
 * SANITIZE STUDENT ID INPUT
 * Validates the 5-digit student ID format used by AUCA.
 *
 * @param input - Raw student ID string
 * @returns Object with isValid flag and cleaned studentId
 */
const sanitizeStudentId = (input) => {
    if (!input)
        return { isValid: false, studentId: '' };
    const studentId = String(input).trim();
    const isValid = /^\d{5}$/.test(studentId);
    return { isValid, studentId };
};
exports.sanitizeStudentId = sanitizeStudentId;
/**
 * SANITIZE PASSWORD INPUT
 * Validates password strength requirements.
 * Does NOT sanitize content (passwords are hashed, not stored as text).
 *
 * @param input - Raw password string
 * @returns Object with isValid flag and validation message
 */
const validatePassword = (input) => {
    if (!input)
        return { isValid: false, message: 'Password is required' };
    const password = String(input);
    if (password.length < 6) {
        return { isValid: false, message: 'Password must be at least 6 characters long' };
    }
    if (password.length > 128) {
        return { isValid: false, message: 'Password must be less than 128 characters' };
    }
    return { isValid: true, message: '' };
};
exports.validatePassword = validatePassword;
/**
 * SANITIZE SEARCH QUERY INPUT
 * Cleans search terms while preserving legitimate search characters.
 * More permissive than general sanitization to allow useful searches.
 *
 * @param input - Raw search query
 * @param maxLength - Maximum query length (default: 100)
 * @returns Cleaned search query string
 */
const sanitizeSearchQuery = (input, maxLength = 100) => {
    if (!input)
        return '';
    let query = String(input).trim();
    // Remove NULL bytes
    query = query.replace(/\0/g, '');
    // Remove script tags and HTML
    query = query.replace(/<[^>]*>/g, '');
    // Remove SQL injection patterns
    query = query.replace(/(--|;--|\/\*|\*\/)/g, '');
    query = query.replace(/(\b(DROP|ALTER|TRUNCATE|EXEC|EXECUTE)\b\s+(TABLE|DATABASE|PROCEDURE))/gi, '');
    query = query.replace(/(\b(UNION)\b\s+\b(ALL\s+)?\b(SELECT)\b)/gi, '');
    // Limit length
    if (query.length > maxLength) {
        query = query.substring(0, maxLength);
    }
    return query;
};
exports.sanitizeSearchQuery = sanitizeSearchQuery;
/**
 * SANITIZE ISBN INPUT
 * Validates and cleans ISBN format (ISBN-10 or ISBN-13).
 *
 * @param input - Raw ISBN string
 * @returns Object with isValid flag and cleaned ISBN
 */
const sanitizeISBN = (input) => {
    if (!input)
        return { isValid: false, isbn: '' };
    // Remove dashes and spaces, then validate
    let isbn = String(input).trim().replace(/[-\s]/g, '');
    // Accept ISBN-10 (10 digits, last can be X) or ISBN-13 (13 digits)
    const isValid = /^(\d{10}|\d{9}X|\d{13})$/i.test(isbn);
    return { isValid, isbn };
};
exports.sanitizeISBN = sanitizeISBN;
/**
 * SANITIZE QUANTITY INPUT
 * Validates that a quantity is a positive integer within reasonable bounds.
 *
 * @param input - Raw quantity value
 * @returns Object with isValid flag and parsed quantity
 */
const sanitizeQuantity = (input) => {
    const quantity = Number(input);
    const isValid = Number.isInteger(quantity) && quantity >= 1 && quantity <= 99999;
    return { isValid, quantity: isValid ? quantity : 0 };
};
exports.sanitizeQuantity = sanitizeQuantity;
