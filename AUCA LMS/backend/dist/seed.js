"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcrypt_1 = __importDefault(require("bcrypt"));
const prisma = new client_1.PrismaClient();
/**
 * DATABASE SEED SCRIPT
 * Initializes the system with essential data:
 * - Academic structure (Departments/Faculties)
 * - Default Admin, Librarian, and Test Students
 */
async function main() {
    const adminEmail = 'admin@auca.rw';
    // --- 1. ACADEMIC STRUCTURE ---
    // Create a default department for initial testing
    const itDept = await prisma.department.upsert({
        where: { name: 'Department of Information Technology' },
        update: {},
        create: { name: 'Department of Information Technology' }
    });
    // Create default faculties within that department
    const seFaculty = await prisma.faculty.upsert({
        where: { name_departmentId: { name: 'Software Engineering', departmentId: itDept.id } },
        update: {},
        create: { name: 'Software Engineering', departmentId: itDept.id }
    });
    const netFaculty = await prisma.faculty.upsert({
        where: { name_departmentId: { name: 'Networking', departmentId: itDept.id } },
        update: {},
        create: { name: 'Networking', departmentId: itDept.id }
    });
    console.log('✅ Academic Structure Initialized.');
    // --- 2. DEFAULT USERS ---
    // A. SYSTEM ADMIN
    const existingAdmin = await prisma.user.findUnique({
        where: { email: adminEmail }
    });
    if (!existingAdmin) {
        const hashedPassword = await bcrypt_1.default.hash('admin123', 10);
        await prisma.user.create({
            data: {
                name: 'System Admin',
                email: adminEmail,
                password: hashedPassword,
                role: 'ADMIN'
            }
        });
        console.log('👤 Admin created: admin@auca.rw / admin123');
    }
    // B. HEAD LIBRARIAN
    const libEmail = 'librarian@auca.rw';
    const existingLib = await prisma.user.findUnique({ where: { email: libEmail } });
    if (!existingLib) {
        const hashedLibPassword = await bcrypt_1.default.hash('librarian123', 10);
        await prisma.user.create({
            data: {
                name: 'Head Librarian',
                email: libEmail,
                password: hashedLibPassword,
                role: 'LIBRARIAN'
            }
        });
        console.log('👤 Librarian created: librarian@auca.rw / librarian123');
    }
    // C. TEST STUDENT
    const studentEmail = 'student@auca.rw';
    const existingStudent = await prisma.user.findUnique({ where: { email: studentEmail } });
    if (!existingStudent) {
        const hashedStudentPassword = await bcrypt_1.default.hash('password123', 10);
        await prisma.user.create({
            data: {
                name: 'Test Student',
                email: studentEmail,
                password: hashedStudentPassword,
                studentId: '11111', // Sample 5-digit ID
                departmentId: itDept.id,
                facultyId: seFaculty.id,
                role: 'STUDENT'
            }
        });
        console.log('👤 Student created: student@auca.rw / password123');
    }
    // D. YOUR PERSONAL ACCOUNT
    const myEmail = 'nzizaprince23140@gmail.com';
    const existingMe = await prisma.user.findUnique({ where: { email: myEmail } });
    if (!existingMe) {
        const hashedMyPassword = await bcrypt_1.default.hash('123456', 10);
        await prisma.user.create({
            data: {
                name: 'Nziza Prince',
                email: myEmail,
                password: hashedMyPassword,
                studentId: '22222',
                departmentId: itDept.id,
                facultyId: netFaculty.id,
                role: 'STUDENT'
            }
        });
        console.log('🎉 Your Account Ready: nzizaprince23140@gmail.com / 123456');
    }
}
main()
    .catch((e) => {
    console.error(e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
