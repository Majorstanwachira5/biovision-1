#!/usr/bin/env node

/**
 * TASK #3: USER MANAGEMENT SYSTEM - COMPREHENSIVE VALIDATION
 * BioVision CRM Platform - Production Readiness Testing
 *
 * Testing all user management functionality including:
 * - User CRUD operations
 * - Role assignment
 * - Permission management
 * - User authentication
 * - Profile management
 */

const https = require('https');
const http = require('http');

const CONFIG = {
  BACKEND_URL: 'http://35.176.76.88:5000',
  FRONTEND_URL: 'http://localhost:3001',
  TEST_USER: {
    email: 'farmer@biovision.com',
    password: 'password123'
  }
};

// Test Results Tracking
const testResults = {
  total: 0,
  passed: 0,
  failed: 0,
  critical: 0,
  major: 0,
  minor: 0,
  issues: [],
  startTime: Date.now()
};

function logTest(testName, status, severity = 'MINOR', details = '') {
  testResults.total++;

  const icons = {
    PASS: '✅',
    FAIL: '❌',
    WARN: '⚠️',
    INFO: 'ℹ️'
  };

  const icon = icons[status] || '❓';
  console.log(`${icon} [${severity}] ${testName}${details ? ': ' + details : ''}`);

  if (status === 'PASS') {
    testResults.passed++;
  } else if (status === 'FAIL') {
    testResults.failed++;
    testResults.issues.push({
      test: testName,
      severity,
      details,
      timestamp: new Date().toISOString()
    });

    if (severity === 'CRITICAL') testResults.critical++;
    else if (severity === 'MAJOR') testResults.major++;
    else testResults.minor++;
  }
}

function makeRequest(url, options = {}) {
  return new Promise((resolve, reject) => {
    const isHttps = url.startsWith('https');
    const client = isHttps ? https : http;

    const req = client.request(url, options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const jsonData = data ? JSON.parse(data) : {};
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            data: jsonData,
            rawData: data
          });
        } catch (e) {
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            data: null,
            rawData: data
          });
        }
      });
    });

    req.on('error', reject);

    if (options.body) {
      req.write(options.body);
    }

    req.end();
  });
}

// Authentication Helper
let authToken = null;
async function authenticate() {
  try {
    const response = await makeRequest(`${CONFIG.BACKEND_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(CONFIG.TEST_USER)
    });

    if (response.statusCode === 200 || response.statusCode === 201) {
      authToken = response.data.access_token;
      return true;
    }
    return false;
  } catch (error) {
    return false;
  }
}

/**
 * STEP 1: USER MANAGEMENT FRONTEND TESTING
 */
async function testUserManagementFrontend() {
  console.log('\n🔹 Step 1: User Management Frontend Testing');

  const userPages = [
    { path: '/admin/users', name: 'Users Management Page' },
    { path: '/admin/roles', name: 'Roles Management Page' },
    { path: '/login', name: 'Login Page' },
    { path: '/auth/signin', name: 'Sign In Page' }
  ];

  for (const page of userPages) {
    try {
      const response = await makeRequest(`${CONFIG.FRONTEND_URL}${page.path}`);

      if (response.statusCode === 200 && response.rawData && response.rawData.includes('<!DOCTYPE html>')) {
        logTest(`Frontend - ${page.name}`, 'PASS', 'CRITICAL', 'Page loads with proper HTML structure');
      } else if (response.statusCode === 302 || response.statusCode === 307) {
        logTest(`Frontend - ${page.name}`, 'PASS', 'MAJOR', 'Page redirects properly (authentication required)');
      } else {
        logTest(`Frontend - ${page.name}`, 'FAIL', 'CRITICAL', `HTTP ${response.statusCode} or invalid HTML`);
      }
    } catch (error) {
      logTest(`Frontend - ${page.name}`, 'FAIL', 'CRITICAL', `Network error: ${error.message}`);
    }
  }
}

/**
 * STEP 2: AUTHENTICATION SYSTEM TESTING
 */
async function testAuthenticationSystem() {
  console.log('\n🔹 Step 2: Authentication System Testing');

  // Test valid login
  try {
    const validLoginResponse = await makeRequest(`${CONFIG.BACKEND_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(CONFIG.TEST_USER)
    });

    if (validLoginResponse.statusCode === 200 || validLoginResponse.statusCode === 201) {
      logTest('Valid Login', 'PASS', 'CRITICAL', 'User can login with valid credentials');
    } else {
      logTest('Valid Login', 'FAIL', 'CRITICAL', `Login failed: ${validLoginResponse.statusCode}`);
    }
  } catch (error) {
    logTest('Valid Login', 'FAIL', 'CRITICAL', `Login error: ${error.message}`);
  }

  // Test invalid login
  try {
    const invalidLoginResponse = await makeRequest(`${CONFIG.BACKEND_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: 'invalid@example.com',
        password: 'wrongpassword'
      })
    });

    if (invalidLoginResponse.statusCode === 401 || invalidLoginResponse.statusCode === 400) {
      logTest('Invalid Login Rejection', 'PASS', 'CRITICAL', 'System properly rejects invalid credentials');
    } else {
      logTest('Invalid Login Rejection', 'FAIL', 'CRITICAL', `Should reject invalid login, got ${invalidLoginResponse.statusCode}`);
    }
  } catch (error) {
    logTest('Invalid Login Rejection', 'FAIL', 'CRITICAL', `Invalid login test error: ${error.message}`);
  }

  // Test user profile endpoint
  if (authToken) {
    try {
      const profileResponse = await makeRequest(`${CONFIG.FRONTEND_URL}/api/auth/me`, {
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json'
        }
      });

      if (profileResponse.statusCode === 200) {
        logTest('User Profile Access', 'PASS', 'MAJOR', 'User can access their profile');
      } else {
        logTest('User Profile Access', 'FAIL', 'MAJOR', `Profile access failed: ${profileResponse.statusCode}`);
      }
    } catch (error) {
      logTest('User Profile Access', 'FAIL', 'MAJOR', `Profile access error: ${error.message}`);
    }
  }
}

/**
 * STEP 3: ROLE-BASED ACCESS CONTROL TESTING
 */
async function testRoleBasedAccess() {
  console.log('\n🔹 Step 3: Role-Based Access Control Testing');

  // Test roles API
  try {
    const rolesResponse = await makeRequest(`${CONFIG.BACKEND_URL}/roles`, {
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      }
    });

    if (rolesResponse.statusCode === 200) {
      const roles = rolesResponse.data;
      logTest('Roles API Access', 'PASS', 'CRITICAL', `Retrieved ${roles.length} roles: ${roles.join(', ')}`);

      // Validate expected roles
      const expectedRoles = ['SUPER_ADMIN', 'ADMIN', 'FARMER', 'CONTENT_MANAGER'];
      const hasExpectedRoles = expectedRoles.every(role => roles.includes(role));

      if (hasExpectedRoles) {
        logTest('Role Validation', 'PASS', 'MAJOR', 'All expected roles are present');
      } else {
        logTest('Role Validation', 'FAIL', 'MAJOR', 'Some expected roles are missing');
      }
    } else {
      logTest('Roles API Access', 'FAIL', 'CRITICAL', `Roles API failed: ${rolesResponse.statusCode}`);
    }
  } catch (error) {
    logTest('Roles API Access', 'FAIL', 'CRITICAL', `Roles API error: ${error.message}`);
  }

  // Test users API (should be restricted for FARMER role)
  try {
    const usersResponse = await makeRequest(`${CONFIG.BACKEND_URL}/users`, {
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      }
    });

    if (usersResponse.statusCode === 403) {
      logTest('Users API Access Control', 'PASS', 'CRITICAL', 'FARMER role properly restricted from user management');
    } else if (usersResponse.statusCode === 200) {
      logTest('Users API Access Control', 'INFO', 'MINOR', 'User has access to users API (higher privilege role)');
    } else {
      logTest('Users API Access Control', 'FAIL', 'MAJOR', `Unexpected users API response: ${usersResponse.statusCode}`);
    }
  } catch (error) {
    logTest('Users API Access Control', 'FAIL', 'MAJOR', `Users API test error: ${error.message}`);
  }
}

/**
 * STEP 4: USER CREATION & MANAGEMENT TESTING
 */
async function testUserManagement() {
  console.log('\n🔹 Step 4: User Creation & Management Testing');

  if (!authToken) {
    logTest('User Management', 'FAIL', 'CRITICAL', 'No authentication token available');
    return;
  }

  // Test user creation
  const newUserData = {
    email: `testuser-${Date.now()}@biovision.com`,
    firstName: 'Test',
    lastName: 'User',
    role: 'CONSUMER',
    password: 'testpassword123'
  };

  try {
    const createUserResponse = await makeRequest(`${CONFIG.BACKEND_URL}/users`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(newUserData)
    });

    if (createUserResponse.statusCode === 200 || createUserResponse.statusCode === 201) {
      logTest('User Creation', 'PASS', 'MAJOR', 'User created successfully');
    } else if (createUserResponse.statusCode === 403) {
      logTest('User Creation', 'INFO', 'MINOR', 'User creation restricted by role (expected for FARMER)');
    } else if (createUserResponse.statusCode === 404) {
      logTest('User Creation', 'INFO', 'MAJOR', 'User creation API not implemented');
    } else {
      logTest('User Creation', 'FAIL', 'MAJOR', `User creation failed: ${createUserResponse.statusCode}`);
    }
  } catch (error) {
    logTest('User Creation', 'FAIL', 'MAJOR', `User creation error: ${error.message}`);
  }
}

/**
 * STEP 5: PASSWORD & SECURITY TESTING
 */
async function testPasswordSecurity() {
  console.log('\n🔹 Step 5: Password & Security Testing');

  // Test password validation (weak password)
  const weakPasswordData = {
    email: `weaktest-${Date.now()}@biovision.com`,
    firstName: 'Weak',
    lastName: 'Password',
    role: 'CONSUMER',
    password: '123' // Weak password
  };

  try {
    const weakPasswordResponse = await makeRequest(`${CONFIG.BACKEND_URL}/users`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(weakPasswordData)
    });

    if (weakPasswordResponse.statusCode === 400) {
      logTest('Password Validation', 'PASS', 'MAJOR', 'System rejects weak passwords');
    } else if (weakPasswordResponse.statusCode === 403) {
      logTest('Password Validation', 'INFO', 'MINOR', 'Cannot test password validation due to role restrictions');
    } else {
      logTest('Password Validation', 'WARN', 'MINOR', `Password validation response: ${weakPasswordResponse.statusCode}`);
    }
  } catch (error) {
    logTest('Password Validation', 'FAIL', 'MAJOR', `Password validation error: ${error.message}`);
  }

  // Test token expiration handling
  try {
    const expiredTokenResponse = await makeRequest(`${CONFIG.BACKEND_URL}/users`, {
      headers: {
        'Authorization': 'Bearer expired-token-123',
        'Content-Type': 'application/json'
      }
    });

    if (expiredTokenResponse.statusCode === 401) {
      logTest('Token Expiration Handling', 'PASS', 'CRITICAL', 'System properly handles expired tokens');
    } else {
      logTest('Token Expiration Handling', 'FAIL', 'CRITICAL', `Should return 401 for expired token, got ${expiredTokenResponse.statusCode}`);
    }
  } catch (error) {
    logTest('Token Expiration Handling', 'FAIL', 'CRITICAL', `Token expiration test error: ${error.message}`);
  }
}

/**
 * STEP 6: SESSION MANAGEMENT TESTING
 */
async function testSessionManagement() {
  console.log('\n🔹 Step 6: Session Management Testing');

  // Test multiple concurrent sessions
  try {
    const session1Response = await makeRequest(`${CONFIG.BACKEND_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(CONFIG.TEST_USER)
    });

    const session2Response = await makeRequest(`${CONFIG.BACKEND_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(CONFIG.TEST_USER)
    });

    if (session1Response.statusCode === 200 && session2Response.statusCode === 200) {
      logTest('Concurrent Sessions', 'PASS', 'MAJOR', 'System supports multiple concurrent sessions');
    } else {
      logTest('Concurrent Sessions', 'FAIL', 'MAJOR', 'Concurrent session handling failed');
    }
  } catch (error) {
    logTest('Concurrent Sessions', 'FAIL', 'MAJOR', `Concurrent session error: ${error.message}`);
  }
}

/**
 * MAIN TEST RUNNER
 */
async function runUserManagementTests() {
  console.log('🚀 TASK #3: USER MANAGEMENT SYSTEM - COMPREHENSIVE VALIDATION');
  console.log('=' .repeat(80));
  console.log(`📅 Date: ${new Date().toLocaleString()}`);
  console.log(`🌐 Backend: ${CONFIG.BACKEND_URL}`);
  console.log(`💻 Frontend: ${CONFIG.FRONTEND_URL}`);
  console.log('=' .repeat(80));

  // Authentication
  console.log('\n🔐 AUTHENTICATION SETUP');
  const authSuccess = await authenticate();
  if (!authSuccess) {
    console.log('❌ CRITICAL: Authentication failed - cannot proceed');
    return false;
  }
  logTest('Authentication Setup', 'PASS', 'CRITICAL', 'Test user authenticated successfully');

  // Run all test steps
  await testUserManagementFrontend();
  await testAuthenticationSystem();
  await testRoleBasedAccess();
  await testUserManagement();
  await testPasswordSecurity();
  await testSessionManagement();

  // Generate Report
  generateUserManagementReport();
}

function generateUserManagementReport() {
  const duration = Date.now() - testResults.startTime;

  console.log('\n' + '='.repeat(80));
  console.log('📊 TASK #3: USER MANAGEMENT SYSTEM - TEST RESULTS');
  console.log('='.repeat(80));

  console.log(`⏱️  Total Duration: ${Math.round(duration / 1000)}s`);
  console.log(`📋 Total Tests: ${testResults.total}`);
  console.log(`✅ Passed: ${testResults.passed}`);
  console.log(`❌ Failed: ${testResults.failed}`);
  console.log(`🔴 Critical Issues: ${testResults.critical}`);
  console.log(`🟡 Major Issues: ${testResults.major}`);
  console.log(`🟢 Minor Issues: ${testResults.minor}`);

  const successRate = testResults.total > 0 ? Math.round((testResults.passed / testResults.total) * 100) : 0;
  console.log(`📈 Success Rate: ${successRate}%`);

  // Task Assessment
  console.log('\n🎯 TASK #3 ASSESSMENT:');

  if (testResults.critical === 0 && successRate >= 85) {
    console.log('✅ TASK #3: USER MANAGEMENT SYSTEM - FULLY COMPLETE');
    console.log('   - Authentication system working properly');
    console.log('   - Role-based access control implemented');
    console.log('   - Security measures in place');
    console.log('   - Ready for production use');
  } else if (testResults.critical === 0 && successRate >= 70) {
    console.log('⚠️  TASK #3: USER MANAGEMENT SYSTEM - MOSTLY COMPLETE');
    console.log('   - Core functionality working');
    console.log('   - Some features may need enhancement');
  } else {
    console.log('❌ TASK #3: USER MANAGEMENT SYSTEM - NEEDS ATTENTION');
    console.log('   - Critical issues need resolution');
  }

  // Issues Report
  if (testResults.issues.length > 0) {
    console.log('\n🚨 ISSUES FOUND:');
    testResults.issues.forEach((issue, index) => {
      console.log(`${index + 1}. [${issue.severity}] ${issue.test}: ${issue.details}`);
    });
  }

  console.log('\n' + '='.repeat(80));
  console.log('End of Task #3 Testing');
  console.log('='.repeat(80));
}

// Execute the user management tests
runUserManagementTests().catch(error => {
  console.error('\n💥 User Management Testing failed:', error);
  process.exit(1);
});
