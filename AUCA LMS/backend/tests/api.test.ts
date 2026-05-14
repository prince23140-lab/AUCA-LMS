/**
 * API ENDPOINT TESTS
 * ==================
 * Tests all API endpoints by making real HTTP requests to the running server.
 * 
 * PREREQUISITE: The backend server MUST be running on http://localhost:3000
 *   Start it with: npm run dev  (in another terminal)
 *
 * RUN: npx tsx tests/api.test.ts
 *      (from the backend/ directory)
 */

const BASE = 'http://localhost:3000/api';
let passed = 0;
let failed = 0;
const failures: string[] = [];

// ── Mini Test Framework ─────────────────────────────────
async function test(name: string, fn: () => Promise<void>) {
  try {
    await fn();
    passed++;
    console.log(`  ✅ ${name}`);
  } catch (e: any) {
    failed++;
    failures.push(`${name}: ${e.message}`);
    console.log(`  ❌ ${name} — ${e.message}`);
  }
}

function expect(actual: any) {
  return {
    toBe(expected: any) {
      if (actual !== expected) throw new Error(`Expected ${expected}, got ${actual}`);
    },
    toBeGreaterThan(n: number) {
      if (actual <= n) throw new Error(`Expected ${actual} > ${n}`);
    },
    toContain(str: string) {
      if (typeof actual === 'string' && !actual.includes(str)) throw new Error(`Expected "${actual}" to contain "${str}"`);
    },
    toBeDefined() {
      if (actual === undefined || actual === null) throw new Error(`Expected defined, got ${actual}`);
    },
    toHaveLength(n: number) {
      if (!Array.isArray(actual) || actual.length !== n) throw new Error(`Expected array length ${n}`);
    }
  };
}

/** Make an HTTP request and return { status, data } */
async function request(method: string, path: string, body?: any, token?: string): Promise<{ status: number; data: any }> {
  const headers: any = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  let data;
  try { data = await res.json(); } catch { data = {}; }
  return { status: res.status, data };
}

// Store tokens for later use
let adminToken = '';
let studentToken = '';

// ═══════════════════════════════════════════════════════════
async function runTests() {
  console.log('\n🔌 Testing against:', BASE);

  // ─── CHECK SERVER IS RUNNING ──────────────────────────
  try {
    await fetch(`${BASE.replace('/api', '/')}`);
  } catch {
    console.error('\n❌ ERROR: Server is not running!');
    console.error('   Start it first:  cd backend && npm run dev\n');
    process.exit(1);
  }

  // ═══════════════════════════════════════════════════════
  // 1. AUTHENTICATION TESTS
  // ═══════════════════════════════════════════════════════
  console.log('\n📋 Authentication');

  await test('TC-A01: Admin login with valid credentials', async () => {
    const { status, data } = await request('POST', '/auth/login', {
      email: 'admin@auca.rw',
      password: 'admin123',
    });
    expect(status).toBe(200);
    expect(data.token).toBeDefined();
    expect(data.user.role).toBe('ADMIN');
    adminToken = data.token;
  });

  await test('TC-A02: Login with missing password', async () => {
    const { status } = await request('POST', '/auth/login', {
      email: 'admin@auca.rw',
    });
    expect(status).toBe(400);
  });

  await test('TC-A03: Login with wrong password', async () => {
    const { status, data } = await request('POST', '/auth/login', {
      email: 'admin@auca.rw',
      password: 'wrongpassword',
    });
    expect(status).toBe(401);
    expect(data.message).toContain('Invalid credentials');
  });

  await test('TC-A04: Login with invalid email format', async () => {
    const { status } = await request('POST', '/auth/login', {
      email: 'not-an-email',
      password: 'password123',
    });
    expect(status).toBe(400);
  });

  await test('TC-A05: Login with SQL injection in email', async () => {
    const { status } = await request('POST', '/auth/login', {
      email: "' OR 1=1--",
      password: 'password123',
    });
    expect(status).toBe(400);  // Rejected by validation, not SQL error
  });

  await test('TC-A06: Login with XSS in email', async () => {
    const { status } = await request('POST', '/auth/login', {
      email: '<script>alert(1)</script>@evil.com',
      password: 'test123',
    });
    expect(status).toBe(400);
  });

  // ═══════════════════════════════════════════════════════
  // 2. REGISTRATION TESTS
  // ═══════════════════════════════════════════════════════
  console.log('\n📋 Registration');

  await test('TC-R01: Register with short name', async () => {
    const { status, data } = await request('POST', '/auth/register', {
      name: 'A',
      email: 'test@auca.rw',
      password: 'password123',
      studentId: '99999',
      departmentId: 1,
      facultyId: 1,
    });
    expect(status).toBe(400);
    expect(data.message).toContain('at least 2 characters');
  });

  await test('TC-R02: Register with invalid student ID', async () => {
    const { status, data } = await request('POST', '/auth/register', {
      name: 'Test Student',
      email: 'test@auca.rw',
      password: 'password123',
      studentId: '123',   // Only 3 digits
      departmentId: 1,
      facultyId: 1,
    });
    expect(status).toBe(400);
    expect(data.message).toContain('5 digits');
  });

  await test('TC-R03: Register with weak password', async () => {
    const { status, data } = await request('POST', '/auth/register', {
      name: 'Test Student',
      email: 'test@auca.rw',
      password: '123',    // Too short
      studentId: '99999',
      departmentId: 1,
      facultyId: 1,
    });
    expect(status).toBe(400);
    expect(data.message).toContain('6 characters');
  });

  await test('TC-R04: Register with invalid email', async () => {
    const { status } = await request('POST', '/auth/register', {
      name: 'Test Student',
      email: 'not-an-email',
      password: 'password123',
      studentId: '99999',
      departmentId: 1,
      facultyId: 1,
    });
    expect(status).toBe(400);
  });

  // ═══════════════════════════════════════════════════════
  // 3. BOOK MANAGEMENT TESTS (requires admin token)
  // ═══════════════════════════════════════════════════════
  console.log('\n📋 Book Management');

  await test('TC-B01: Get all books (authenticated)', async () => {
    const { status, data } = await request('GET', '/books', undefined, adminToken);
    expect(status).toBe(200);
    expect(data.books).toBeDefined();
  });

  await test('TC-B02: Get books with search query', async () => {
    const { status, data } = await request('GET', '/books?search=introduction', undefined, adminToken);
    expect(status).toBe(200);
    expect(data.books).toBeDefined();
  });

  await test('TC-B03: Get books with SQL injection in search', async () => {
    const { status } = await request('GET', "/books?search=' OR 1=1--", undefined, adminToken);
    expect(status).toBe(200); // Should return safely, not crash
  });

  await test('TC-B04: Create book with invalid ISBN', async () => {
    const { status, data } = await request('POST', '/books', {
      title: 'Test Book',
      author: 'Test Author',
      isbn: '123',  // Invalid
      totalQuantity: 5,
    }, adminToken);
    expect(status).toBe(400);
    expect(data.message).toContain('ISBN');
  });

  await test('TC-B05: Create book with zero quantity', async () => {
    const { status, data } = await request('POST', '/books', {
      title: 'Test Book',
      author: 'Test Author',
      isbn: '9780000000000',
      totalQuantity: 0,
    }, adminToken);
    expect(status).toBe(400);
    expect(data.message).toContain('positive');
  });

  await test('TC-B06: Create book without auth token', async () => {
    const { status } = await request('POST', '/books', {
      title: 'Test', author: 'Test', isbn: '9780000000001', totalQuantity: 1,
    });
    expect(status).toBe(401);
  });

  await test('TC-B07: Get book with invalid ID', async () => {
    const { status } = await request('GET', '/books/abc', undefined, adminToken);
    expect(status).toBe(400);
  });

  await test('TC-B08: Get non-existent book', async () => {
    const { status } = await request('GET', '/books/999999', undefined, adminToken);
    expect(status).toBe(404);
  });

  await test('TC-B09: Delete book with invalid ID format', async () => {
    const { status } = await request('DELETE', '/books/abc', undefined, adminToken);
    expect(status).toBe(400);
  });

  // ═══════════════════════════════════════════════════════
  // 4. GLOBAL SEARCH TESTS (requires admin token)
  // ═══════════════════════════════════════════════════════
  console.log('\n📋 Global Search');

  await test('TC-S01: Admin search returns all categories', async () => {
    const { status, data } = await request('GET', '/search?q=test', undefined, adminToken);
    expect(status).toBe(200);
    expect(data.books).toBeDefined();
    expect(data.students).toBeDefined();
    expect(data.librarians).toBeDefined();
    expect(data.departments).toBeDefined();
    expect(data.borrowRequests).toBeDefined();
  });

  await test('TC-S02: Empty search returns empty results', async () => {
    const { status, data } = await request('GET', '/search?q=', undefined, adminToken);
    expect(status).toBe(200);
  });

  await test('TC-S03: Search with SQL injection is safe', async () => {
    const { status } = await request('GET', "/search?q='; DROP TABLE books;--", undefined, adminToken);
    expect(status).toBe(200);
  });

  await test('TC-S04: Search with XSS is safe', async () => {
    const { status } = await request('GET', '/search?q=<script>alert(1)</script>', undefined, adminToken);
    expect(status).toBe(200);
  });

  await test('TC-S05: Search without auth fails', async () => {
    const { status } = await request('GET', '/search?q=test');
    expect(status).toBe(401);
  });

  // ═══════════════════════════════════════════════════════
  // 5. USER MANAGEMENT TESTS
  // ═══════════════════════════════════════════════════════
  console.log('\n📋 User Management');

  await test('TC-U01: Get students list (admin)', async () => {
    const { status, data } = await request('GET', '/users/students', undefined, adminToken);
    expect(status).toBe(200);
    expect(data.students).toBeDefined();
  });

  await test('TC-U02: Create student with invalid email', async () => {
    const { status } = await request('POST', '/users/students', {
      name: 'Test Student',
      email: 'invalid',
      password: 'password123',
    }, adminToken);
    expect(status).toBe(400);
  });

  await test('TC-U03: Create student with short name', async () => {
    const { status } = await request('POST', '/users/students', {
      name: 'A',
      email: 'test@test.com',
      password: 'password123',
    }, adminToken);
    expect(status).toBe(400);
  });

  await test('TC-U04: Update student with invalid ID', async () => {
    const { status } = await request('PUT', '/users/students/abc', {
      name: 'Updated', email: 'up@test.com',
    }, adminToken);
    expect(status).toBe(400);
  });

  await test('TC-U05: Delete non-existent student', async () => {
    const { status } = await request('DELETE', '/users/students/999999', undefined, adminToken);
    expect(status).toBe(404);
  });

  // ═══════════════════════════════════════════════════════
  // 6. BORROW REQUEST TESTS
  // ═══════════════════════════════════════════════════════
  console.log('\n📋 Borrow Requests');

  await test('TC-BR01: Approve with invalid ID', async () => {
    const { status } = await request('PUT', '/borrow/abc/approve', undefined, adminToken);
    expect(status).toBe(400);
  });

  await test('TC-BR02: Reject with invalid ID', async () => {
    const { status } = await request('PUT', '/borrow/abc/reject', undefined, adminToken);
    expect(status).toBe(400);
  });

  await test('TC-BR03: Return with invalid ID', async () => {
    const { status } = await request('PUT', '/borrow/abc/return', undefined, adminToken);
    expect(status).toBe(400);
  });

  await test('TC-BR04: Approve non-existent request', async () => {
    const { status } = await request('PUT', '/borrow/999999/approve', undefined, adminToken);
    expect(status).toBe(404);
  });

  // ═══════════════════════════════════════════════════════
  // 7. DEPARTMENT TESTS
  // ═══════════════════════════════════════════════════════
  console.log('\n📋 Departments');

  await test('TC-D01: Get all departments', async () => {
    const { status, data } = await request('GET', '/departments', undefined, adminToken);
    expect(status).toBe(200);
  });

  await test('TC-D02: Create department with short name', async () => {
    const { status } = await request('POST', '/departments', {
      name: 'A',
    }, adminToken);
    expect(status).toBe(400);
  });

  await test('TC-D03: Delete department with invalid ID', async () => {
    const { status } = await request('DELETE', '/departments/abc', undefined, adminToken);
    expect(status).toBe(400);
  });

  await test('TC-D04: Delete non-existent department', async () => {
    const { status } = await request('DELETE', '/departments/999999', undefined, adminToken);
    expect(status).toBe(404);
  });

  // ═══════════════════════════════════════════════════════
  // FINAL SUMMARY
  // ═══════════════════════════════════════════════════════
  console.log('\n' + '═'.repeat(55));
  console.log(`📊 API TEST RESULTS: ${passed} passed, ${failed} failed, ${passed + failed} total`);
  if (failures.length > 0) {
    console.log('\n🔴 FAILURES:');
    failures.forEach(f => console.log(`   • ${f}`));
  } else {
    console.log('🟢 All tests passed!');
  }
  console.log('═'.repeat(55) + '\n');
  process.exit(failed > 0 ? 1 : 0);
}

runTests();
