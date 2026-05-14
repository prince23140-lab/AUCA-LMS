# AUCA Library Management System — Test Plan Document

**Project:** AUCA LMS (Library Management System)  
**Version:** 1.0  
**Date:** May 13, 2026  
**Prepared by:** Development Team  

---

## Table of Contents

1. [Testing Goals & Objectives](#1-testing-goals--objectives)
2. [Features to Be Tested](#2-features-to-be-tested)
3. [Test Cases](#3-test-cases)
4. [Issue Tracking Methods & Tools](#4-issue-tracking-methods--tools)
5. [Test Environment](#5-test-environment)
6. [Appendix: Input Validation & Security Summary](#6-appendix-input-validation--security-summary)

---

## 1. Testing Goals & Objectives

### 1.1 Primary Goal

Verify that the AUCA Library Management System functions correctly, securely, and reliably for all three user roles (Student, Librarian, Admin) across all features including authentication, book management, borrowing lifecycle, and the global search system.

### 1.2 Specific Objectives

| # | Objective | Aligned System Requirement |
|---|-----------|---------------------------|
| O1 | Verify role-based authentication works for Student, Librarian, and Admin portals | REQ-AUTH: Multi-portal login system |
| O2 | Confirm global search returns role-appropriate results | REQ-SEARCH: Role-based global search |
| O3 | Validate all inputs are sanitized against SQL injection and XSS | REQ-SEC: Input security and validation |
| O4 | Verify the complete book borrowing lifecycle (Request → Approve → Return) | REQ-BORROW: Borrowing transaction management |
| O5 | Ensure CRUD operations work correctly for Books, Users, and Departments | REQ-CRUD: Data management operations |
| O6 | Confirm proper error handling and user feedback across all operations | REQ-UX: User experience and error messaging |
| O7 | Validate data integrity constraints (unique emails, ISBN, student IDs) | REQ-DATA: Database integrity rules |

### 1.3 Testing Scope

- **In Scope:** All API endpoints, frontend form validation, role-based access control, global search, input sanitization
- **Out of Scope:** Performance/load testing, mobile responsiveness testing, deployment infrastructure

---

## 2. Features to Be Tested

### 2.1 Feature Matrix by Role

| Feature | Student | Librarian | Admin |
|---------|---------|-----------|-------|
| Login (Student ID) | ✅ | — | — |
| Login (Email) | — | ✅ | ✅ |
| Register (Self) | ✅ | — | — |
| Global Search: Books | ✅ | ✅ | ✅ |
| Global Search: Students | — | ✅ | ✅ |
| Global Search: Librarians | — | — | ✅ |
| Global Search: Departments | — | — | ✅ |
| Global Search: Borrow Requests | — | — | ✅ |
| View Book Catalog | ✅ | ✅ | ✅ |
| Request Borrow | ✅ | — | — |
| View My Requests | ✅ | — | — |
| Approve/Reject Requests | — | ✅ | ✅ |
| Confirm Return | — | ✅ | ✅ |
| Add/Edit/Delete Books | — | ✅ | ✅ |
| Manage Students | — | ✅ | ✅ |
| Manage Librarians | — | — | ✅ |
| Manage Departments & Faculties | — | — | ✅ |
| View Notifications | ✅ | ✅ | ✅ |

### 2.2 Security Features

| Feature | Description |
|---------|-------------|
| Input Sanitization | All text inputs stripped of HTML tags, SQL patterns, and control characters |
| Parameterized Queries | Prisma ORM prevents SQL injection at the database layer |
| Password Hashing | Bcrypt with 10 salt rounds |
| JWT Authentication | Token-based session management with 1-day expiry |
| Role-Based Access Control | Middleware enforces allowed roles per endpoint |
| ID Validation | All numeric IDs validated as positive integers within PostgreSQL INT range |
| Email Validation | RFC 5322 compliant email format validation |
| ISBN Validation | ISBN-10 and ISBN-13 format validation |

---

## 3. Test Cases

### 3.1 Authentication Test Cases

| TC-ID | Test Case | Input | Expected Result | Type |
|-------|-----------|-------|-----------------|------|
| TC-A01 | Student login with valid 5-digit ID | studentId: "12345", password: "password123" | Login successful, redirect to /student | Normal |
| TC-A02 | Student login with invalid ID format | studentId: "123", password: "pass" | Error: "Student ID must be exactly 5 digits" | Validation |
| TC-A03 | Student login with wrong password | studentId: "12345", password: "wrong" | Error: "Invalid credentials" | Normal |
| TC-A04 | Admin login with valid email | email: "admin@auca.rw", password: "admin123" | Login successful, redirect to /admin | Normal |
| TC-A05 | Student trying to access admin portal | Student credentials on /admin/login | Error: "Access Denied. This is the Admin Portal" | Normal |
| TC-A06 | Login with empty fields | empty studentId, empty password | Error: "Please enter your Student ID" | Validation |
| TC-A07 | Login with SQL injection in ID | studentId: "' OR 1=1 --" | Error: validation rejects non-numeric input | Security |
| TC-A08 | Login with XSS in email | email: "\<script\>alert('xss')\</script\>" | Input sanitized, error: invalid email format | Security |

### 3.2 Registration Test Cases

| TC-ID | Test Case | Input | Expected Result | Type |
|-------|-----------|-------|-----------------|------|
| TC-R01 | Valid student registration | All fields valid | 201: "Registration successful" | Normal |
| TC-R02 | Registration with duplicate email | Existing email | 400: "User already exists with this email" | Normal |
| TC-R03 | Registration with duplicate Student ID | Existing ID | 400: "User already exists with this Student ID" | Normal |
| TC-R04 | Registration with short name | name: "A" | 400: "Name must be at least 2 characters" | Validation |
| TC-R05 | Registration with invalid email | email: "notanemail" | 400: "Please provide a valid email address" | Validation |
| TC-R06 | Registration with weak password | password: "12345" | 400: "Password must be at least 6 characters" | Validation |
| TC-R07 | Registration with mismatched passwords | password ≠ confirmPassword | Client-side error: "Passwords do not match" | Validation |
| TC-R08 | Registration with invalid department | departmentId: 99999 | 400: "Selected department does not exist" | Validation |
| TC-R09 | Registration with faculty from wrong dept | facultyId not matching departmentId | 400: "Faculty does not belong to chosen department" | Validation |
| TC-R10 | Registration with HTML in name | name: "\<b\>Test\</b\>" | Tags stripped, user created with "Test" | Security |

### 3.3 Global Search Test Cases

| TC-ID | Test Case | Role | Query | Expected Result | Type |
|-------|-----------|------|-------|-----------------|------|
| TC-S01 | Student searches for a book by title | STUDENT | "Introduction" | Returns matching books only | Normal |
| TC-S02 | Student search returns no students | STUDENT | "John" (student name) | Books only, students array empty | Normal |
| TC-S03 | Librarian searches for a student | LIBRARIAN | "12345" (student ID) | Returns students + books matching query | Normal |
| TC-S04 | Librarian cannot see librarians | LIBRARIAN | "admin" | Books + students only, librarians empty | Normal |
| TC-S05 | Admin searches everything | ADMIN | "Test" | Returns books, students, librarians, departments, requests | Normal |
| TC-S06 | Search with empty query | Any | "" | Returns empty results for all categories | Normal |
| TC-S07 | Search with SQL injection pattern | Any | "'; DROP TABLE books;--" | Query sanitized, no error | Security |
| TC-S08 | Search with XSS script | Any | "\<script\>alert(1)\</script\>" | Tags stripped, safe search executed | Security |
| TC-S09 | Search with special characters | Any | "O'Brien" | Returns matching results (no SQL error) | Normal |
| TC-S10 | Search result limit | ADMIN | Common word | Maximum 20 results per category | Normal |

### 3.4 Book Management Test Cases

| TC-ID | Test Case | Input | Expected Result | Type |
|-------|-----------|-------|-----------------|------|
| TC-B01 | Create book with valid data | title, author, isbn (13-digit), qty: 5 | 201: Book created with availableQuantity = 5 | Normal |
| TC-B02 | Create book with duplicate ISBN | Existing ISBN | 400: "Book with this ISBN already exists" | Normal |
| TC-B03 | Create book with invalid ISBN | isbn: "123" | 400: "ISBN must be valid ISBN-10 or ISBN-13" | Validation |
| TC-B04 | Create book with zero quantity | totalQuantity: 0 | 400: "Quantity must be positive (1-99999)" | Validation |
| TC-B05 | Update book title | New title for existing book | 200: Book updated successfully | Normal |
| TC-B06 | Update book with invalid ID | id: "abc" | 400: "Invalid book ID format" | Validation |
| TC-B07 | Delete book with no active borrows | Valid book ID | 200: "Book deleted successfully" | Normal |
| TC-B08 | Delete book with active borrows | Book with PENDING/APPROVED requests | 400: "Cannot delete book with active requests" | Normal |
| TC-B09 | Student cannot create books | Student token + POST /books | 403: Access denied | Normal |
| TC-B10 | Reduce quantity below borrowed amount | Reduce total below borrowed count | 400: "Cannot reduce below borrowed amount" | Normal |

### 3.5 Borrowing Lifecycle Test Cases

| TC-ID | Test Case | Input | Expected Result | Type |
|-------|-----------|-------|-----------------|------|
| TC-BR01 | Student requests available book | Valid bookId with stock > 0 | 201: "Borrow request submitted" | Normal |
| TC-BR02 | Student requests out-of-stock book | bookId where availableQuantity = 0 | 400: "Book is out of stock" | Normal |
| TC-BR03 | Student duplicate request | Same book already PENDING/APPROVED | 400: "You already requested this book" | Normal |
| TC-BR04 | Librarian approves request | PENDING request ID | 200: Status → APPROVED, stock decremented, notification sent | Normal |
| TC-BR05 | Librarian approves non-pending | APPROVED request ID | 400: "Request is not in PENDING state" | Normal |
| TC-BR06 | Librarian confirms return | APPROVED request ID | 200: Status → RETURNED, stock incremented, notification sent | Normal |
| TC-BR07 | Librarian rejects request | PENDING request ID | 200: Status → REJECTED, notification sent | Normal |
| TC-BR08 | Return non-approved book | PENDING or REJECTED request | 400: "Only approved books can be returned" | Normal |
| TC-BR09 | Invalid request ID format | id: "abc" | 400: "Invalid request ID format" | Validation |
| TC-BR10 | Request with invalid book ID | bookId: -1 | 400: "Invalid book ID" | Validation |

### 3.6 User Management Test Cases

| TC-ID | Test Case | Input | Expected Result | Type |
|-------|-----------|-------|-----------------|------|
| TC-U01 | Admin creates student | Valid name, email, password | 201: Student created | Normal |
| TC-U02 | Admin creates librarian | Valid name, email, password | 201: Librarian created | Normal |
| TC-U03 | Create user with duplicate email | Existing email | 400: "User already exists" | Normal |
| TC-U04 | Update user with invalid ID | id: 0 | 400: "Invalid student ID format" | Validation |
| TC-U05 | Update user email to taken email | Email used by another user | 400: "Email already used by another account" | Normal |
| TC-U06 | Delete non-existent user | id: 99999 | 404: "Student not found" | Normal |
| TC-U07 | Create user with short name | name: "A" | 400: "Name must be at least 2 characters" | Validation |
| TC-U08 | Create user with weak password | password: "123" | 400: "Password must be at least 6 characters" | Validation |

### 3.7 Department Management Test Cases

| TC-ID | Test Case | Input | Expected Result | Type |
|-------|-----------|-------|-----------------|------|
| TC-D01 | Create department | name: "Department of IT" | 201: Department created | Normal |
| TC-D02 | Create duplicate department | Existing department name | 400: "Department already exists" | Normal |
| TC-D03 | Add faculty to department | departmentId + faculty name | 201: Faculty created | Normal |
| TC-D04 | Add duplicate faculty | Same name in same department | 400: "Faculty already exists in this department" | Normal |
| TC-D05 | Delete department cascades | Department with faculties | 200: Department + all faculties deleted | Normal |
| TC-D06 | Update with invalid ID | id: "abc" | 400: "Invalid department ID format" | Validation |
| TC-D07 | Delete non-existent department | id: 99999 | 404: "Department not found" | Normal |

---

## 4. Issue Tracking Methods & Tools

### 4.1 Issue Tracking System

| Tool | Purpose | Usage |
|------|---------|-------|
| **SVN (Subversion)** | Version Control | Track all code changes with commit messages referencing issue IDs |
| **Console Error Logging** | Runtime Monitoring | All controllers log errors to `console.error()` with descriptive prefixes |
| **HTTP Status Codes** | API Error Classification | Standardized: 400 (validation), 401 (auth), 403 (forbidden), 404 (not found), 500 (server) |
| **Structured Error Responses** | Client Feedback | All errors return `{ message: "..." }` JSON format |

### 4.2 Issue Severity Classification

| Level | Description | Response Time | Example |
|-------|-------------|---------------|---------|
| **Critical** | System is unusable, data loss risk | Immediate | SQL injection vulnerability, authentication bypass |
| **High** | Major feature broken | Within 4 hours | Book borrowing fails, login not working |
| **Medium** | Feature partially broken | Within 24 hours | Search returns incorrect results, pagination error |
| **Low** | Cosmetic or minor issue | Next sprint | UI alignment issue, typo in error message |

### 4.3 Issue Lifecycle

```
REPORTED → CONFIRMED → IN PROGRESS → RESOLVED → VERIFIED → CLOSED
                ↓                        ↓
           REJECTED                  REOPENED
```

### 4.4 Bug Report Template

```
BUG-ID:        [e.g., BUG-042]
Title:         [Short description]
Severity:      [Critical / High / Medium / Low]
Feature:       [e.g., Authentication, Book Management]
Steps:         1. ...  2. ...  3. ...
Expected:      [What should happen]
Actual:        [What actually happened]
Environment:   [Browser, OS, API version]
Screenshots:   [If applicable]
Assigned To:   [Developer name]
Status:        [Open / In Progress / Resolved]
```

### 4.5 Defect Tracking Metrics

| Metric | Description |
|--------|-------------|
| Defect Density | Number of bugs per feature module |
| Fix Rate | Percentage of bugs resolved per sprint |
| Regression Rate | Bugs reintroduced after fixes |
| Mean Time to Resolve | Average time from report to fix |

---

## 5. Test Environment

### 5.1 Technology Stack

| Component | Technology | Version |
|-----------|-----------|---------|
| Backend | Node.js + Express + TypeScript | Node 18+ |
| Database | PostgreSQL | 15+ |
| ORM | Prisma Client | Latest |
| Frontend | React + TypeScript + Vite | React 18 |
| Authentication | JWT (jsonwebtoken) + Bcrypt | — |
| API Client | Axios | Latest |
| Containerization | Docker + Docker Compose | — |

### 5.2 Test Execution

| Type | Method |
|------|--------|
| Manual API Testing | Use Postman/Thunder Client to test all endpoints |
| Manual UI Testing | Browser-based testing of all form flows |
| Input Validation Testing | Attempt injection patterns in all text fields |
| Role Access Testing | Login as each role and verify access restrictions |

---

## 6. Appendix: Input Validation & Security Summary

### 6.1 Defense-in-Depth Architecture

```
┌─────────────────────────────────────────────────────┐
│  LAYER 1: CLIENT-SIDE (React Frontend)              │
│  • HTML tag stripping on all text inputs             │
│  • Email regex validation                            │
│  • Student ID format check (5 digits)                │
│  • Password strength enforcement (min 6 chars)       │
│  • ISBN format validation (10 or 13 digits)          │
│  • Quantity bounds checking (1–99,999)               │
│  • Search query URL encoding                         │
├─────────────────────────────────────────────────────┤
│  LAYER 2: SERVER-SIDE (Express Controllers)          │
│  • sanitizeString() — strips tags, SQL patterns      │
│  • sanitizeEmail() — RFC 5322 validation             │
│  • sanitizeId() — positive integer, max INT range    │
│  • sanitizeStudentId() — exactly 5 digits            │
│  • sanitizeSearchQuery() — injection pattern removal │
│  • sanitizeISBN() — ISBN-10/13 format                │
│  • sanitizeQuantity() — bounds checking              │
│  • validatePassword() — length enforcement           │
├─────────────────────────────────────────────────────┤
│  LAYER 3: DATABASE (Prisma ORM)                      │
│  • Parameterized queries (no raw SQL)                │
│  • Unique constraints (email, ISBN, studentId)       │
│  • Foreign key referential integrity                 │
│  • Type enforcement at schema level                  │
└─────────────────────────────────────────────────────┘
```

### 6.2 Sanitization Utility Functions

| Function | Location | Purpose |
|----------|----------|---------|
| `sanitizeString()` | `backend/src/utils/sanitize.ts` | Strip HTML, SQL patterns, enforce max length |
| `sanitizeEmail()` | `backend/src/utils/sanitize.ts` | Validate email format, lowercase, clean |
| `sanitizeId()` | `backend/src/utils/sanitize.ts` | Validate positive integer within DB range |
| `sanitizeStudentId()` | `backend/src/utils/sanitize.ts` | Validate exactly 5-digit numeric format |
| `sanitizeSearchQuery()` | `backend/src/utils/sanitize.ts` | Clean search terms, remove injection patterns |
| `sanitizeISBN()` | `backend/src/utils/sanitize.ts` | Validate ISBN-10 or ISBN-13 format |
| `sanitizeQuantity()` | `backend/src/utils/sanitize.ts` | Validate positive integer (1–99,999) |
| `validatePassword()` | `backend/src/utils/sanitize.ts` | Enforce min 6, max 128 character length |

### 6.3 Controllers Updated with Sanitization

| Controller | File | Sanitization Applied |
|-----------|------|---------------------|
| Auth | `auth.controller.ts` | Email, name, studentId, password, departmentId, facultyId |
| Book | `book.controller.ts` | Search query, book ID, title, author, ISBN, quantity |
| Borrow | `borrow.controller.ts` | Book ID, request ID |
| User | `user.controller.ts` | Name, email, password, user IDs |
| Department | `department.controller.ts` | Department name, department/faculty IDs |
| Notification | `notification.controller.ts` | Notification ID |
| Search | `search.controller.ts` | Search query |

---

## 7. How to Run the Tests

### 7.1 Test Files

| File | Type | What It Tests | Dependencies |
|------|------|---------------|-------------|
| `tests/sanitize.test.ts` | **Unit Tests** | All 8 sanitization functions (52 test cases) | None (runs standalone) |
| `tests/api.test.ts` | **API Integration Tests** | All endpoints including security attacks (35+ test cases) | Requires running server |

### 7.2 Running Unit Tests (Sanitization)

These tests verify input validation logic **without** needing a database or server.

```bash
# From the backend/ directory:
cd backend
npm run test:unit
```

**What you'll see:**
```
📋 sanitizeString()
  ✅ TC-SS01: trims whitespace
  ✅ TC-SS02: strips HTML/script tags
  ✅ TC-SS03: removes SQL injection pattern (DROP TABLE)
  ...

📊 RESULTS: 52 passed, 0 failed, 52 total
```

### 7.3 Running API Integration Tests

These tests make **real HTTP requests** to your running backend, testing authentication, CRUD operations, role-based access, and attack prevention.

**Step 1: Start the server** (in Terminal 1)
```bash
cd backend
npm run dev
```

**Step 2: Run the tests** (in Terminal 2)
```bash
cd backend
npm run test:api
```

**What you'll see:**
```
🔌 Testing against: http://localhost:3000/api

📋 Authentication
  ✅ TC-A01: Admin login with valid credentials
  ✅ TC-A05: Login with SQL injection in email
  ...

📋 Global Search
  ✅ TC-S01: Admin search returns all categories
  ✅ TC-S03: Search with SQL injection is safe
  ...

📊 API TEST RESULTS: 35 passed, 0 failed, 35 total
🟢 All tests passed!
```

### 7.4 Understanding Test Results

| Symbol | Meaning |
|--------|---------|
| ✅ | Test passed — the feature works as expected |
| ❌ | Test failed — followed by the error message showing expected vs actual |
| Exit code 0 | All tests passed |
| Exit code 1 | One or more tests failed |

### 7.5 Adding New Test Cases

To add a new test, use this pattern in either test file:

**Unit test (sanitize.test.ts):**
```typescript
test('TC-NEW01: your test description', () => {
  const result = sanitizeString('input');
  expect(result).toBe('expected output');
});
```

**API test (api.test.ts):**
```typescript
await test('TC-NEW01: your test description', async () => {
  const { status, data } = await request('POST', '/endpoint', { body }, token);
  expect(status).toBe(200);
  expect(data.message).toContain('expected text');
});
```

---

> **Document Status:** Complete  
> **Last Updated:** May 13, 2026  
> **Next Review:** Before production deployment
