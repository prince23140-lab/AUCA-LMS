"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authController = void 0;
const bcrypt_1 = __importDefault(require("bcrypt"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const prisma_1 = require("../utils/prisma");
const sanitize_1 = require("../utils/sanitize");
exports.authController = {
    /**
     * HANDLES NEW USER REGISTRATION
     * Supports detailed Student registration with academic info.
     * All inputs are sanitized and validated before database operations.
     */
    async register(req, res) {
        try {
            // Destructure and SANITIZE all registration data from request body
            const name = (0, sanitize_1.sanitizeString)(req.body.name, 100);
            const { isValid: emailValid, email } = (0, sanitize_1.sanitizeEmail)(req.body.email);
            const { isValid: passwordValid, message: passwordMsg } = (0, sanitize_1.validatePassword)(req.body.password);
            const { isValid: studentIdValid, studentId } = (0, sanitize_1.sanitizeStudentId)(req.body.studentId);
            const { isValid: deptIdValid, id: departmentId } = (0, sanitize_1.sanitizeId)(req.body.departmentId);
            const { isValid: facIdValid, id: facultyId } = (0, sanitize_1.sanitizeId)(req.body.facultyId);
            // 1. Mandatory Field Validation: Ensure no data is missing
            if (!name || !req.body.email || !req.body.password || !req.body.studentId || !req.body.departmentId || !req.body.facultyId) {
                return res.status(400).json({ message: 'All fields are required' });
            }
            // 2. Name Validation: Must be 2-100 characters, letters and spaces only
            if (name.length < 2) {
                return res.status(400).json({ message: 'Name must be at least 2 characters long' });
            }
            // 3. Email Format Validation
            if (!emailValid) {
                return res.status(400).json({ message: 'Please provide a valid email address' });
            }
            // 4. Password Strength Validation
            if (!passwordValid) {
                return res.status(400).json({ message: passwordMsg });
            }
            // 5. Student ID Format Validation: Must be exactly 5 digits
            if (!studentIdValid) {
                return res.status(400).json({ message: 'Student ID must be exactly 5 digits' });
            }
            // 6. Department & Faculty ID Validation
            if (!deptIdValid) {
                return res.status(400).json({ message: 'Please select a valid department' });
            }
            if (!facIdValid) {
                return res.status(400).json({ message: 'Please select a valid faculty' });
            }
            // 7. Email Uniqueness Check: Prevent duplicate accounts
            const existingEmail = await prisma_1.prisma.user.findUnique({ where: { email } });
            if (existingEmail) {
                return res.status(400).json({ message: 'User already exists with this email' });
            }
            // 8. Student ID Uniqueness Check: Each student must have a unique ID
            const existingStudentId = await prisma_1.prisma.user.findUnique({ where: { studentId } });
            if (existingStudentId) {
                return res.status(400).json({ message: 'User already exists with this Student ID' });
            }
            // 9. Verify Department and Faculty exist in the database
            const department = await prisma_1.prisma.department.findUnique({ where: { id: departmentId } });
            if (!department) {
                return res.status(400).json({ message: 'Selected department does not exist' });
            }
            const faculty = await prisma_1.prisma.faculty.findUnique({ where: { id: facultyId } });
            if (!faculty || faculty.departmentId !== departmentId) {
                return res.status(400).json({ message: 'Selected faculty does not belong to the chosen department' });
            }
            // 10. Password Security: Hash the password using Bcrypt
            const saltRounds = 10;
            const hashedPassword = await bcrypt_1.default.hash(req.body.password, saltRounds);
            // 11. Database Creation: Save the new student record
            const newUser = await prisma_1.prisma.user.create({
                data: {
                    name,
                    email,
                    password: hashedPassword,
                    studentId,
                    departmentId,
                    facultyId,
                    role: 'STUDENT', // New registrations are Students by default
                },
            });
            // 12. Success Response: Send back user data (excluding password)
            return res.status(201).json({
                message: 'Registration successful',
                user: {
                    id: newUser.id,
                    name: newUser.name,
                    email: newUser.email,
                    studentId: newUser.studentId,
                    role: newUser.role,
                },
            });
        }
        catch (error) {
            console.error('Register error:', error);
            return res.status(500).json({ message: 'Internal server error' });
        }
    },
    /**
     * HANDLES USER LOGIN
     * Supports Student ID login for Students and Email login for staff.
     * All inputs are sanitized before database queries.
     */
    async login(req, res) {
        try {
            const rawPassword = req.body.password;
            // 1. Password must be provided
            if (!rawPassword) {
                return res.status(400).json({ message: 'Password is required' });
            }
            // 2. Identification: Find user by either Student ID or Email
            let user;
            if (req.body.studentId) {
                // Sanitize and validate student ID
                const { isValid, studentId } = (0, sanitize_1.sanitizeStudentId)(req.body.studentId);
                if (!isValid) {
                    return res.status(400).json({ message: 'Student ID must be exactly 5 digits' });
                }
                // Look up by 5-digit Student ID (Student Portal)
                user = await prisma_1.prisma.user.findUnique({ where: { studentId } });
            }
            else if (req.body.email) {
                // Sanitize and validate email
                const { isValid, email } = (0, sanitize_1.sanitizeEmail)(req.body.email);
                if (!isValid) {
                    return res.status(400).json({ message: 'Please provide a valid email address' });
                }
                // Look up by Email Address (Admin/Librarian Portals)
                user = await prisma_1.prisma.user.findUnique({ where: { email } });
            }
            else {
                return res.status(400).json({ message: 'Please provide either a Student ID or Email' });
            }
            if (!user) {
                return res.status(401).json({ message: 'Invalid credentials' });
            }
            // 3. Security: Verify password match
            const isPasswordValid = await bcrypt_1.default.compare(rawPassword, user.password);
            if (!isPasswordValid) {
                return res.status(401).json({ message: 'Invalid credentials' });
            }
            // 4. Authorization: Generate access token (JWT)
            const secret = process.env.JWT_SECRET || 'super-secret-key-for-auca-lms-jwt-token';
            const token = jsonwebtoken_1.default.sign({ userId: user.id, role: user.role }, secret, { expiresIn: '1d' });
            // 5. Response: Return session info
            return res.json({
                message: 'Login successful',
                token,
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    studentId: user.studentId,
                    role: user.role,
                },
            });
        }
        catch (error) {
            console.error('Login error:', error);
            return res.status(500).json({ message: 'Internal server error' });
        }
    },
};
