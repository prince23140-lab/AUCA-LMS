"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.departmentController = void 0;
const prisma_1 = require("../utils/prisma");
const sanitize_1 = require("../utils/sanitize");
/**
 * DEPARTMENT CONTROLLER
 * Manages the academic structure of the University (Departments and Faculties).
 * All inputs are sanitized and validated before database operations.
 */
exports.departmentController = {
    // ─── DEPARTMENT MANAGEMENT ─────────────────────────────────────
    /**
     * FETCH ALL DEPARTMENTS
     * Returns a list of all departments including their nested faculties.
     * Used during student registration and in the admin portal.
     */
    async getAll(req, res) {
        try {
            const departments = await prisma_1.prisma.department.findMany({
                include: { faculties: true }, // Include the faculty list for each department
                orderBy: { name: 'asc' }, // Sort alphabetically by name
            });
            return res.json(departments);
        }
        catch (error) {
            console.error('getAll departments error:', error);
            return res.status(500).json({ message: 'Internal server error' });
        }
    },
    /**
     * CREATE NEW DEPARTMENT
     * Adds a new top-level department to the system.
     * Only accessible by Admins. Input is sanitized.
     */
    async create(req, res) {
        try {
            // SANITIZE the department name
            const name = (0, sanitize_1.sanitizeString)(req.body.name, 200);
            // Validation: Ensure name is not empty and meets minimum length
            if (!name || name.trim().length < 2) {
                return res.status(400).json({ message: 'Department name must be at least 2 characters long' });
            }
            // Check for duplicates to prevent errors
            const existing = await prisma_1.prisma.department.findUnique({ where: { name: name.trim() } });
            if (existing) {
                return res.status(400).json({ message: 'Department already exists' });
            }
            // Create the record
            const department = await prisma_1.prisma.department.create({ data: { name: name.trim() } });
            return res.status(201).json(department);
        }
        catch (error) {
            console.error('create department error:', error);
            return res.status(500).json({ message: 'Internal server error' });
        }
    },
    /**
     * UPDATE DEPARTMENT
     * Modifies the name of an existing department by ID.
     * Both ID and name are validated.
     */
    async update(req, res) {
        try {
            // SANITIZE the ID
            const { isValid: idValid, id } = (0, sanitize_1.sanitizeId)(req.params.id);
            if (!idValid) {
                return res.status(400).json({ message: 'Invalid department ID format' });
            }
            // SANITIZE the name
            const name = (0, sanitize_1.sanitizeString)(req.body.name, 200);
            if (!name || name.trim().length < 2) {
                return res.status(400).json({ message: 'Department name must be at least 2 characters long' });
            }
            // EXISTENCE CHECK
            const existing = await prisma_1.prisma.department.findUnique({ where: { id } });
            if (!existing) {
                return res.status(404).json({ message: 'Department not found' });
            }
            // UNIQUENESS CHECK (if name changed)
            if (name.trim() !== existing.name) {
                const nameTaken = await prisma_1.prisma.department.findUnique({ where: { name: name.trim() } });
                if (nameTaken) {
                    return res.status(400).json({ message: 'Another department with this name already exists' });
                }
            }
            const department = await prisma_1.prisma.department.update({
                where: { id },
                data: { name: name.trim() },
            });
            return res.json(department);
        }
        catch (error) {
            console.error('update department error:', error);
            return res.status(500).json({ message: 'Internal server error' });
        }
    },
    /**
     * REMOVE DEPARTMENT
     * Deletes a department and automatically removes its linked faculties (onDelete: Cascade).
     * ID is validated before deletion.
     */
    async remove(req, res) {
        try {
            // SANITIZE the ID
            const { isValid, id } = (0, sanitize_1.sanitizeId)(req.params.id);
            if (!isValid) {
                return res.status(400).json({ message: 'Invalid department ID format' });
            }
            // EXISTENCE CHECK
            const existing = await prisma_1.prisma.department.findUnique({ where: { id } });
            if (!existing) {
                return res.status(404).json({ message: 'Department not found' });
            }
            await prisma_1.prisma.department.delete({ where: { id } });
            return res.json({ message: 'Department deleted successfully' });
        }
        catch (error) {
            console.error('delete department error:', error);
            return res.status(500).json({ message: 'Internal server error' });
        }
    },
    // ─── FACULTY MANAGEMENT ────────────────────────────────────────
    /**
     * ADD FACULTY TO DEPARTMENT
     * Creates a new faculty record linked to a specific department.
     * Both IDs and name are validated.
     */
    async addFaculty(req, res) {
        try {
            // SANITIZE IDs
            const { isValid: idValid, id: departmentId } = (0, sanitize_1.sanitizeId)(req.params.id);
            if (!idValid) {
                return res.status(400).json({ message: 'Invalid department ID format' });
            }
            // SANITIZE the faculty name
            const name = (0, sanitize_1.sanitizeString)(req.body.name, 200);
            if (!name || name.trim().length < 2) {
                return res.status(400).json({ message: 'Faculty name must be at least 2 characters long' });
            }
            // Verify department exists
            const dept = await prisma_1.prisma.department.findUnique({ where: { id: departmentId } });
            if (!dept) {
                return res.status(404).json({ message: 'Department not found' });
            }
            // Check if this faculty already exists in this specific department
            const existing = await prisma_1.prisma.faculty.findUnique({
                where: { name_departmentId: { name: name.trim(), departmentId } },
            });
            if (existing) {
                return res.status(400).json({ message: 'Faculty already exists in this department' });
            }
            // Create the record linked to the department
            const faculty = await prisma_1.prisma.faculty.create({
                data: { name: name.trim(), departmentId },
            });
            return res.status(201).json(faculty);
        }
        catch (error) {
            console.error('addFaculty error:', error);
            return res.status(500).json({ message: 'Internal server error' });
        }
    },
    /**
     * REMOVE FACULTY
     * Deletes a single faculty record.
     * Faculty ID is validated before deletion.
     */
    async removeFaculty(req, res) {
        try {
            // SANITIZE the faculty ID
            const { isValid, id } = (0, sanitize_1.sanitizeId)(req.params.facId);
            if (!isValid) {
                return res.status(400).json({ message: 'Invalid faculty ID format' });
            }
            // EXISTENCE CHECK
            const existing = await prisma_1.prisma.faculty.findUnique({ where: { id } });
            if (!existing) {
                return res.status(404).json({ message: 'Faculty not found' });
            }
            await prisma_1.prisma.faculty.delete({ where: { id } });
            return res.json({ message: 'Faculty deleted successfully' });
        }
        catch (error) {
            console.error('removeFaculty error:', error);
            return res.status(500).json({ message: 'Internal server error' });
        }
    },
};
