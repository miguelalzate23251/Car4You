#!/usr/bin/env node

/**
 * 🧪 Car4You - Backend Endpoint Testing Script
 *
 * Usage: node test-endpoints.js
 *
 * This script tests all critical endpoints to ensure the system is working
 */

const http = require('http');

const BACKEND_URL = 'http://localhost:3001';
const tests = [];

// Color codes for console output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[36m',
  white: '\x1b[37m',
};

function log(color, ...args) {
  console.log(`${color}${args.join(' ')}${colors.reset}`);
}

function makeRequest(method, path, body = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(BACKEND_URL + path);
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method: method,
      headers: {
        'Content-Type': 'application/json',
      },
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          resolve({ status: res.statusCode, body: parsed });
        } catch (e) {
          resolve({ status: res.statusCode, body: data });
        }
      });
    });

    req.on('error', (err) => {
      reject(err);
    });

    if (body) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
}

async function test(name, fn) {
  tests.push({ name, fn });
}

// ============================================================================
// TEST CASES
// ============================================================================

test('1. Health Check', async () => {
  try {
    const res = await makeRequest('GET', '/api/health');
    if (res.status === 200) {
      log(colors.green, '✅ Backend is running');
      return true;
    } else {
      log(colors.red, '❌ Unexpected status:', res.status);
      return false;
    }
  } catch (err) {
    log(colors.red, '❌ Cannot connect to backend:', err.message);
    log(colors.yellow, '   Make sure backend is running: npm run dev (in /backend)');
    return false;
  }
});

test('2. Get Ciudades (Reference Data)', async () => {
  try {
    const res = await makeRequest('GET', '/api/data/ciudades');
    if (res.status === 200 && res.body.success && Array.isArray(res.body.data)) {
      log(colors.green, `✅ Got ${res.body.data.length} cities from database`);
      return true;
    } else {
      log(colors.red, '❌ Failed to get ciudades');
      return false;
    }
  } catch (err) {
    log(colors.red, '❌ Error:', err.message);
    return false;
  }
});

test('3. Get Roles (Reference Data)', async () => {
  try {
    const res = await makeRequest('GET', '/api/data/tipos-roles');
    if (res.status === 200 && res.body.success && Array.isArray(res.body.data)) {
      log(colors.green, `✅ Got ${res.body.data.length} roles from database`);
      return true;
    } else {
      log(colors.red, '❌ Failed to get roles');
      return false;
    }
  } catch (err) {
    log(colors.red, '❌ Error:', err.message);
    return false;
  }
});

test('4. Register New User', async () => {
  try {
    const testEmail = `test${Date.now()}@example.com`;
    const res = await makeRequest('POST', '/api/auth/register', {
      nombre: 'Test User',
      correo: testEmail,
      password: 'password123',
      confirmPassword: 'password123',
    });

    if (res.status === 201 && res.body.success) {
      log(colors.green, '✅ User registered successfully');
      log(colors.blue, `   Email: ${testEmail}`);
      log(colors.blue, `   User ID: ${res.body.user.id}`);
      return { passed: true, email: testEmail, userId: res.body.user.id };
    } else {
      log(colors.red, '❌ Registration failed:', res.body.message);
      return { passed: false, email: testEmail };
    }
  } catch (err) {
    log(colors.red, '❌ Error:', err.message);
    return { passed: false };
  }
});

test('5. Login with Registered User', async (prevResult) => {
  if (!prevResult || !prevResult.email || !prevResult.passed) {
    log(colors.yellow, '⏭️  Skipped (registration failed)');
    return false;
  }

  try {
    const res = await makeRequest('POST', '/api/auth/login', {
      correo: prevResult.email,
      contrasena: 'password123',
    });

    if (res.status === 200 && res.body.success) {
      log(colors.green, '✅ Login successful');
      log(colors.blue, `   User: ${res.body.user.nombre}`);
      log(colors.blue, `   Role: ${res.body.user.rol}`);
      return true;
    } else {
      log(colors.red, '❌ Login failed:', res.body.message);
      return false;
    }
  } catch (err) {
    log(colors.red, '❌ Error:', err.message);
    return false;
  }
});

test('6. Login with Wrong Password', async (prevResult) => {
  if (!prevResult || !prevResult.email) {
    log(colors.yellow, '⏭️  Skipped');
    return false;
  }

  try {
    const res = await makeRequest('POST', '/api/auth/login', {
      correo: prevResult.email,
      contrasena: 'wrongpassword',
    });

    if (res.status === 401 && !res.body.success) {
      log(colors.green, '✅ Correctly rejected wrong password');
      return true;
    } else {
      log(colors.red, '❌ Should have rejected wrong password');
      return false;
    }
  } catch (err) {
    log(colors.red, '❌ Error:', err.message);
    return false;
  }
});

test('7. Get Admin Tables (Ciudades)', async () => {
  try {
    const res = await makeRequest('GET', '/api/admin/tablas/ciudades?sort=ASC');
    if (res.status === 200 && res.body.success && Array.isArray(res.body.data)) {
      log(colors.green, `✅ Got ${res.body.data.length} cities from admin endpoint`);
      return true;
    } else {
      log(colors.red, '❌ Failed to get ciudades from admin endpoint');
      return false;
    }
  } catch (err) {
    log(colors.red, '❌ Error:', err.message);
    return false;
  }
});

test('8. Create New Table Record', async () => {
  try {
    const testName = `Test City ${Date.now()}`;
    const res = await makeRequest('POST', '/api/admin/tablas/ciudades', {
      nombre: testName,
      departamento: 'Test Department',
    });

    if (res.status === 201 && res.body.success) {
      log(colors.green, '✅ Record created successfully');
      log(colors.blue, `   City ID: ${res.body.user.id}`);
      return { passed: true, cityId: res.body.user.id };
    } else {
      log(colors.red, '❌ Create failed:', res.body.message);
      return { passed: false };
    }
  } catch (err) {
    log(colors.red, '❌ Error:', err.message);
    return { passed: false };
  }
});

// ============================================================================
// RUN ALL TESTS
// ============================================================================

async function runTests() {
  log(colors.blue, '\n╔════════════════════════════════════════╗');
  log(colors.blue, '║  🧪 CAR4YOU BACKEND TEST SUITE');
  log(colors.blue, '╚════════════════════════════════════════╝\n');

  let passed = 0;
  let failed = 0;
  let skipped = 0;
  let prevResult = null;

  for (const { name, fn } of tests) {
    log(colors.white, `\nRunning: ${name}`);
    try {
      const result = await fn(prevResult);
      if (result === undefined || result === true) {
        passed++;
      } else if (result === false) {
        failed++;
      } else {
        passed++;
        prevResult = result;
      }
    } catch (err) {
      log(colors.red, '❌ Test error:', err.message);
      failed++;
    }
  }

  // Summary
  log(colors.blue, '\n╔════════════════════════════════════════╗');
  log(colors.blue, '║  📊 TEST SUMMARY');
  log(colors.blue, '╚════════════════════════════════════════╝\n');
  log(colors.green, `✅ Passed: ${passed}`);
  if (failed > 0) log(colors.red, `❌ Failed: ${failed}`);
  if (skipped > 0) log(colors.yellow, `⏭️  Skipped: ${skipped}`);

  if (failed === 0 && passed > 0) {
    log(colors.green, '\n🎉 ALL TESTS PASSED! System is 100% funcional\n');
    process.exit(0);
  } else {
    log(colors.red, '\n❌ Some tests failed. Check configuration.\n');
    process.exit(1);
  }
}

// Run tests if this is executed directly
if (require.main === module) {
  runTests().catch((err) => {
    log(colors.red, 'Fatal error:', err.message);
    process.exit(1);
  });
}

module.exports = { makeRequest, test, runTests };
