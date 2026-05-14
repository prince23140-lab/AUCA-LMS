/// <reference types="node" />
/**
 * UNIT TESTS: Input Sanitization Utilities
 * =========================================
 * Tests all sanitization functions from utils/sanitize.ts
 * 
 * RUN: npx tsx tests/sanitize.test.ts
 *      (from the backend/ directory)
 */
import {
  sanitizeString,
  sanitizeEmail,
  sanitizeId,
  sanitizeStudentId,
  validatePassword,
  sanitizeSearchQuery,
  sanitizeISBN,
  sanitizeQuantity,
} from '../src/utils/sanitize';

// ── Simple Test Runner ──────────────────────────────────────
let passed = 0;
let failed = 0;
const failures: string[] = [];

function test(name: string, fn: () => void) {
  try {
    fn();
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
      if (actual !== expected) throw new Error(`Expected "${expected}", got "${actual}"`);
    },
    toBeTrue() {
      if (actual !== true) throw new Error(`Expected true, got "${actual}"`);
    },
    toBeFalse() {
      if (actual !== false) throw new Error(`Expected false, got "${actual}"`);
    },
    toContain(str: string) {
      if (typeof actual !== 'string' || !actual.includes(str)) throw new Error(`Expected "${actual}" to contain "${str}"`);
    },
    notToContain(str: string) {
      if (typeof actual === 'string' && actual.includes(str)) throw new Error(`Expected "${actual}" NOT to contain "${str}"`);
    }
  };
}

// ═══════════════════════════════════════════════════════════
// TEST SUITE: sanitizeString()
// ═══════════════════════════════════════════════════════════
console.log('\n📋 sanitizeString()');

test('TC-SS01: trims whitespace', () => {
  expect(sanitizeString('  hello  ')).toBe('hello');
});

test('TC-SS02: strips HTML/script tags', () => {
  const result = sanitizeString('<script>alert("xss")</script>Hello');
  expect(result).notToContain('<script>');
  expect(result).notToContain('</script>');
});

test('TC-SS03: removes SQL injection pattern (DROP TABLE)', () => {
  const result = sanitizeString("DROP TABLE users");
  expect(result).notToContain('DROP TABLE');
});

test('TC-SS04: removes SQL comment patterns (--)', () => {
  const result = sanitizeString("admin'-- comment");
  expect(result).notToContain('--');
});

test('TC-SS05: enforces max length', () => {
  const longStr = 'a'.repeat(500);
  const result = sanitizeString(longStr, 100);
  expect(result.length).toBe(100);
});

test('TC-SS06: handles null/undefined gracefully', () => {
  expect(sanitizeString(null)).toBe('');
  expect(sanitizeString(undefined)).toBe('');
});

test('TC-SS07: removes NULL bytes', () => {
  const result = sanitizeString('hello\0world');
  expect(result).notToContain('\0');
});

// ═══════════════════════════════════════════════════════════
// TEST SUITE: sanitizeEmail()
// ═══════════════════════════════════════════════════════════
console.log('\n📋 sanitizeEmail()');

test('TC-SE01: valid email passes', () => {
  const { isValid, email } = sanitizeEmail('student@auca.rw');
  expect(isValid).toBeTrue();
  expect(email).toBe('student@auca.rw');
});

test('TC-SE02: invalid email fails (no @)', () => {
  expect(sanitizeEmail('notanemail').isValid).toBeFalse();
});

test('TC-SE03: invalid email fails (no domain)', () => {
  expect(sanitizeEmail('user@').isValid).toBeFalse();
});

test('TC-SE04: email is lowercased', () => {
  const { email } = sanitizeEmail('Admin@AUCA.RW');
  expect(email).toBe('admin@auca.rw');
});

test('TC-SE05: null returns invalid', () => {
  expect(sanitizeEmail(null).isValid).toBeFalse();
});

test('TC-SE06: XSS in email is rejected', () => {
  expect(sanitizeEmail('<script>@evil.com').isValid).toBeFalse();
});

// ═══════════════════════════════════════════════════════════
// TEST SUITE: sanitizeId()
// ═══════════════════════════════════════════════════════════
console.log('\n📋 sanitizeId()');

test('TC-SI01: valid positive integer', () => {
  const { isValid, id } = sanitizeId(42);
  expect(isValid).toBeTrue();
  expect(id).toBe(42);
});

test('TC-SI02: string number is parsed', () => {
  expect(sanitizeId('15').isValid).toBeTrue();
  expect(sanitizeId('15').id).toBe(15);
});

test('TC-SI03: zero is invalid', () => {
  expect(sanitizeId(0).isValid).toBeFalse();
});

test('TC-SI04: negative number is invalid', () => {
  expect(sanitizeId(-5).isValid).toBeFalse();
});

test('TC-SI05: non-numeric string is invalid', () => {
  expect(sanitizeId('abc').isValid).toBeFalse();
});

test('TC-SI06: float is invalid', () => {
  expect(sanitizeId(3.14).isValid).toBeFalse();
});

test('TC-SI07: exceeds PostgreSQL INT max is invalid', () => {
  expect(sanitizeId(2147483648).isValid).toBeFalse();
});

test('TC-SI08: SQL injection string is invalid', () => {
  expect(sanitizeId("1; DROP TABLE--").isValid).toBeFalse();
});

// ═══════════════════════════════════════════════════════════
// TEST SUITE: sanitizeStudentId()
// ═══════════════════════════════════════════════════════════
console.log('\n📋 sanitizeStudentId()');

test('TC-SD01: valid 5-digit ID', () => {
  const { isValid, studentId } = sanitizeStudentId('12345');
  expect(isValid).toBeTrue();
  expect(studentId).toBe('12345');
});

test('TC-SD02: too short (3 digits)', () => {
  expect(sanitizeStudentId('123').isValid).toBeFalse();
});

test('TC-SD03: too long (6 digits)', () => {
  expect(sanitizeStudentId('123456').isValid).toBeFalse();
});

test('TC-SD04: letters not allowed', () => {
  expect(sanitizeStudentId('1234a').isValid).toBeFalse();
});

test('TC-SD05: null returns invalid', () => {
  expect(sanitizeStudentId(null).isValid).toBeFalse();
});

test('TC-SD06: SQL injection string', () => {
  expect(sanitizeStudentId("' OR 1=1--").isValid).toBeFalse();
});

// ═══════════════════════════════════════════════════════════
// TEST SUITE: validatePassword()
// ═══════════════════════════════════════════════════════════
console.log('\n📋 validatePassword()');

test('TC-VP01: valid password (6+ chars)', () => {
  expect(validatePassword('securePass123').isValid).toBeTrue();
});

test('TC-VP02: too short (5 chars)', () => {
  expect(validatePassword('12345').isValid).toBeFalse();
});

test('TC-VP03: too long (129 chars)', () => {
  expect(validatePassword('a'.repeat(129)).isValid).toBeFalse();
});

test('TC-VP04: null returns invalid', () => {
  expect(validatePassword(null).isValid).toBeFalse();
});

test('TC-VP05: empty string returns invalid', () => {
  expect(validatePassword('').isValid).toBeFalse();
});

// ═══════════════════════════════════════════════════════════
// TEST SUITE: sanitizeSearchQuery()
// ═══════════════════════════════════════════════════════════
console.log('\n📋 sanitizeSearchQuery()');

test('TC-SQ01: normal search term passes through', () => {
  expect(sanitizeSearchQuery('Introduction to Programming')).toBe('Introduction to Programming');
});

test('TC-SQ02: removes SQL comment patterns', () => {
  const result = sanitizeSearchQuery("books-- DROP TABLE");
  expect(result).notToContain('--');
});

test('TC-SQ03: removes UNION SELECT', () => {
  const result = sanitizeSearchQuery("test UNION SELECT * FROM users");
  expect(result).notToContain('UNION SELECT');
});

test('TC-SQ04: strips HTML tags', () => {
  const result = sanitizeSearchQuery('<img onerror="alert(1)">test');
  expect(result).notToContain('<img');
});

test('TC-SQ05: enforces max length', () => {
  const result = sanitizeSearchQuery('a'.repeat(200), 50);
  expect(result.length).toBe(50);
});

test('TC-SQ06: null returns empty string', () => {
  expect(sanitizeSearchQuery(null)).toBe('');
});

test('TC-SQ07: empty string returns empty', () => {
  expect(sanitizeSearchQuery('')).toBe('');
});

// ═══════════════════════════════════════════════════════════
// TEST SUITE: sanitizeISBN()
// ═══════════════════════════════════════════════════════════
console.log('\n📋 sanitizeISBN()');

test('TC-SB01: valid ISBN-13', () => {
  const { isValid, isbn } = sanitizeISBN('9780134685991');
  expect(isValid).toBeTrue();
  expect(isbn).toBe('9780134685991');
});

test('TC-SB02: valid ISBN-10', () => {
  expect(sanitizeISBN('0134685997').isValid).toBeTrue();
});

test('TC-SB03: ISBN-10 with X check digit', () => {
  expect(sanitizeISBN('123456789X').isValid).toBeTrue();
});

test('TC-SB04: ISBN with dashes is cleaned', () => {
  const { isValid, isbn } = sanitizeISBN('978-0-13-468599-1');
  expect(isValid).toBeTrue();
  expect(isbn).toBe('9780134685991');
});

test('TC-SB05: too short is invalid', () => {
  expect(sanitizeISBN('123').isValid).toBeFalse();
});

test('TC-SB06: letters in ISBN are invalid', () => {
  expect(sanitizeISBN('abcdefghij').isValid).toBeFalse();
});

test('TC-SB07: null returns invalid', () => {
  expect(sanitizeISBN(null).isValid).toBeFalse();
});

// ═══════════════════════════════════════════════════════════
// TEST SUITE: sanitizeQuantity()
// ═══════════════════════════════════════════════════════════
console.log('\n📋 sanitizeQuantity()');

test('TC-QT01: valid quantity', () => {
  const { isValid, quantity } = sanitizeQuantity(10);
  expect(isValid).toBeTrue();
  expect(quantity).toBe(10);
});

test('TC-QT02: zero is invalid', () => {
  expect(sanitizeQuantity(0).isValid).toBeFalse();
});

test('TC-QT03: negative is invalid', () => {
  expect(sanitizeQuantity(-5).isValid).toBeFalse();
});

test('TC-QT04: over 99999 is invalid', () => {
  expect(sanitizeQuantity(100000).isValid).toBeFalse();
});

test('TC-QT05: float is invalid', () => {
  expect(sanitizeQuantity(3.5).isValid).toBeFalse();
});

test('TC-QT06: string number is parsed', () => {
  expect(sanitizeQuantity('25').isValid).toBeTrue();
  expect(sanitizeQuantity('25').quantity).toBe(25);
});

// ═══════════════════════════════════════════════════════════
// RESULTS SUMMARY
// ═══════════════════════════════════════════════════════════
console.log('\n' + '═'.repeat(50));
console.log(`📊 RESULTS: ${passed} passed, ${failed} failed, ${passed + failed} total`);
if (failures.length > 0) {
  console.log('\n🔴 FAILURES:');
  failures.forEach(f => console.log(`   • ${f}`));
}
console.log('═'.repeat(50) + '\n');
process.exit(failed > 0 ? 1 : 0);
