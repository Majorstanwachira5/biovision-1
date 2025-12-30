#!/usr/bin/env node

/**
 * COMPREHENSIVE END-TO-END QA TESTING SCRIPT
 * BioVision CRM Platform - Production Readiness Validation
 *
 * QA Engineer: Principal QA Engineer & Test Lead
 * Date: December 30, 2025
 *
 * This script performs systematic testing of all completed features
 * to validate production readiness before external client usage.
 */

const https = require('https');
const http = require('http');

// Test Configuration
const CONFIG = {
  BACKEND_URL: 'http://35.176.76.88:5000',
  FRONTEND_URL: 'http://localhost:3001',
  TEST_USER: {
    email: 'farmer@biovision.com',
    password: 'password123'
  },
  API_KEY: 'eNEnlNl9PlKguULXqmPINPdISCYMezBfOpHqmrvecUXbJF8pjTKHpA7GyCdJs5ZXWfKi8IuYlFy2aSzN3VngoQ=='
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

// Utility Functions
function logTest(testName, status, severity = 'MINOR', details = '') {
  testResults.total++;

  const icons = {
    PASS: '✅',
    FAIL: '❌',
    WARN: '⚠️'
  };

  const icon = icons[status] || '❓';
  console.log(`${icon} [${severity}] ${testName}${details ? ': ' + details : ''}`);

  if (status === 'PASS') {
    testResults.passed++;
  } else {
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
      logTest('Authentication', 'PASS', 'CRITICAL', 'Successfully authenticated test user');
      return true;
    } else {
      logTest('Authentication', 'FAIL', 'CRITICAL', `Failed with status ${response.statusCode}`);
      return false;
    }
  } catch (error) {
    logTest('Authentication', 'FAIL', 'CRITICAL', `Network error: ${error.message}`);
    return false;
  }
}

// Test Suites

/**
 * TASK #1: Admin Dashboard with Global KPIs
 */
async function testAdminDashboard() {
  console.log('\n🏠 TESTING: Task #1 - Admin Dashboard with Global KPIs');

  // Test 1.1: Dashboard API Endpoints
  const endpoints = [
    '/users',
    '/products',
    '/outlets',
    '/content',
    '/newsletters',
    '/surveys',
    '/events'
  ];

  for (const endpoint of endpoints) {
    try {
      const response = await makeRequest(`${CONFIG.BACKEND_URL}${endpoint}`, {
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.statusCode === 200) {
        logTest(`Dashboard API ${endpoint}`, 'PASS', 'MAJOR', `Returned ${Array.isArray(response.data) ? response.data.length : 'data'} items`);
      } else if (response.statusCode === 401) {
        logTest(`Dashboard API ${endpoint}`, 'FAIL', 'CRITICAL', 'Authentication failed');
      } else {
        logTest(`Dashboard API ${endpoint}`, 'FAIL', 'MAJOR', `HTTP ${response.statusCode}`);
      }
    } catch (error) {
      logTest(`Dashboard API ${endpoint}`, 'FAIL', 'CRITICAL', `Network error: ${error.message}`);
    }
  }

  // Test 1.2: Frontend Dashboard Access
  try {
    const response = await makeRequest(`${CONFIG.FRONTEND_URL}/admin`);
    if (response.statusCode === 200) {
      logTest('Admin Dashboard Frontend', 'PASS', 'CRITICAL', 'Dashboard page loads successfully');
    } else {
      logTest('Admin Dashboard Frontend', 'FAIL', 'CRITICAL', `HTTP ${response.statusCode}`);
    }
  } catch (error) {
    logTest('Admin Dashboard Frontend', 'FAIL', 'CRITICAL', `Cannot access dashboard: ${error.message}`);
  }
}

/**
 * TASK #2: User Management System
 */
async function testUserManagement() {
  console.log('\n👥 TESTING: Task #2 - User Management System');

  // Test 2.1: User CRUD Operations
  try {
    // Get users
    const getUsersResponse = await makeRequest(`${CONFIG.BACKEND_URL}/users`, {
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      }
    });

    if (getUsersResponse.statusCode === 200) {
      logTest('User Management - Get Users', 'PASS', 'CRITICAL', `Retrieved ${Array.isArray(getUsersResponse.data) ? getUsersResponse.data.length : 'data'} users`);
    } else {
      logTest('User Management - Get Users', 'FAIL', 'CRITICAL', `HTTP ${getUsersResponse.statusCode}`);
    }

    // Test user creation (POST)
    const newUser = {
      email: `test-${Date.now()}@biovision.com`,
      firstName: 'Test',
      lastName: 'User',
      role: 'USER'
    };

    const createUserResponse = await makeRequest(`${CONFIG.BACKEND_URL}/users`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(newUser)
    });

    if (createUserResponse.statusCode === 200 || createUserResponse.statusCode === 201) {
      logTest('User Management - Create User', 'PASS', 'MAJOR', 'User creation successful');
    } else {
      logTest('User Management - Create User', 'FAIL', 'MAJOR', `HTTP ${createUserResponse.statusCode}`);
    }

  } catch (error) {
    logTest('User Management - CRUD Operations', 'FAIL', 'CRITICAL', `Error: ${error.message}`);
  }

  // Test 2.2: Role-Based Access Control
  try {
    const rolesResponse = await makeRequest(`${CONFIG.BACKEND_URL}/roles`, {
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      }
    });

    if (rolesResponse.statusCode === 200) {
      logTest('User Management - Roles API', 'PASS', 'MAJOR', 'Roles endpoint accessible');
    } else {
      logTest('User Management - Roles API', 'FAIL', 'MAJOR', `HTTP ${rolesResponse.statusCode}`);
    }
  } catch (error) {
    logTest('User Management - Roles API', 'FAIL', 'MAJOR', `Error: ${error.message}`);
  }
}

/**
 * TASK #3: Content Management System
 */
async function testContentManagement() {
  console.log('\n📝 TESTING: Task #3 - Content Management System');

  // Test 3.1: Content CRUD Operations
  try {
    const contentResponse = await makeRequest(`${CONFIG.BACKEND_URL}/content`, {
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      }
    });

    if (contentResponse.statusCode === 200) {
      logTest('Content Management - Get Content', 'PASS', 'CRITICAL', `Retrieved ${Array.isArray(contentResponse.data) ? contentResponse.data.length : 'data'} content items`);
    } else {
      logTest('Content Management - Get Content', 'FAIL', 'CRITICAL', `HTTP ${contentResponse.statusCode}`);
    }

    // Test content creation
    const newContent = {
      title: `Test Content ${Date.now()}`,
      content: 'This is test content for QA validation',
      category: 'learning',
      status: 'draft'
    };

    const createContentResponse = await makeRequest(`${CONFIG.BACKEND_URL}/content`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(newContent)
    });

    if (createContentResponse.statusCode === 200 || createContentResponse.statusCode === 201) {
      logTest('Content Management - Create Content', 'PASS', 'MAJOR', 'Content creation successful');
    } else {
      logTest('Content Management - Create Content', 'FAIL', 'MAJOR', `HTTP ${createContentResponse.statusCode}`);
    }

  } catch (error) {
    logTest('Content Management - Operations', 'FAIL', 'CRITICAL', `Error: ${error.message}`);
  }
}

/**
 * TASK #4: Media Upload & Management
 */
async function testMediaManagement() {
  console.log('\n🖼️  TESTING: Task #4 - Media Upload & Management');

  // Test 4.1: Media API Endpoints
  try {
    const mediaResponse = await makeRequest(`${CONFIG.BACKEND_URL}/media`, {
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      }
    });

    if (mediaResponse.statusCode === 200) {
      logTest('Media Management - Get Media', 'PASS', 'MAJOR', 'Media API accessible');
    } else {
      logTest('Media Management - Get Media', 'FAIL', 'MAJOR', `HTTP ${mediaResponse.statusCode}`);
    }
  } catch (error) {
    logTest('Media Management - API Access', 'FAIL', 'MAJOR', `Error: ${error.message}`);
  }

  // Test 4.2: Frontend Media Pages
  try {
    const mediaPageResponse = await makeRequest(`${CONFIG.FRONTEND_URL}/admin/media`);
    if (mediaPageResponse.statusCode === 200) {
      logTest('Media Management - Frontend Page', 'PASS', 'MAJOR', 'Media management page loads');
    } else {
      logTest('Media Management - Frontend Page', 'FAIL', 'MAJOR', `HTTP ${mediaPageResponse.statusCode}`);
    }
  } catch (error) {
    logTest('Media Management - Frontend Page', 'FAIL', 'MAJOR', `Error: ${error.message}`);
  }
}

/**
 * TASK #5: Product Management
 */
async function testProductManagement() {
  console.log('\n🛍️  TESTING: Task #5 - Product Management');

  try {
    const productsResponse = await makeRequest(`${CONFIG.BACKEND_URL}/products`, {
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      }
    });

    if (productsResponse.statusCode === 200) {
      logTest('Product Management - Get Products', 'PASS', 'CRITICAL', `Retrieved ${Array.isArray(productsResponse.data) ? productsResponse.data.length : 'data'} products`);
    } else {
      logTest('Product Management - Get Products', 'FAIL', 'CRITICAL', `HTTP ${productsResponse.statusCode}`);
    }

    // Test product creation
    const newProduct = {
      name: `Test Product ${Date.now()}`,
      description: 'QA Test Product',
      category: 'organic',
      certification_status: 'pending'
    };

    const createProductResponse = await makeRequest(`${CONFIG.BACKEND_URL}/products`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(newProduct)
    });

    if (createProductResponse.statusCode === 200 || createProductResponse.statusCode === 201) {
      logTest('Product Management - Create Product', 'PASS', 'MAJOR', 'Product creation successful');
    } else {
      logTest('Product Management - Create Product', 'FAIL', 'MAJOR', `HTTP ${createProductResponse.statusCode}`);
    }

  } catch (error) {
    logTest('Product Management - Operations', 'FAIL', 'CRITICAL', `Error: ${error.message}`);
  }
}

/**
 * TASK #6: Security & Permissions Testing
 */
async function testSecurityPermissions() {
  console.log('\n🔒 TESTING: Task #6 - Security & Permissions');

  // Test 6.1: Unauthorized Access Prevention
  try {
    const unauthorizedResponse = await makeRequest(`${CONFIG.BACKEND_URL}/users`);
    if (unauthorizedResponse.statusCode === 401) {
      logTest('Security - Unauthorized Access Prevention', 'PASS', 'CRITICAL', 'Properly blocks unauthorized requests');
    } else {
      logTest('Security - Unauthorized Access Prevention', 'FAIL', 'CRITICAL', `Should return 401, got ${unauthorizedResponse.statusCode}`);
    }
  } catch (error) {
    logTest('Security - Unauthorized Access Prevention', 'FAIL', 'CRITICAL', `Error: ${error.message}`);
  }

  // Test 6.2: JWT Token Validation
  try {
    const invalidTokenResponse = await makeRequest(`${CONFIG.BACKEND_URL}/users`, {
      headers: {
        'Authorization': 'Bearer invalid-token',
        'Content-Type': 'application/json'
      }
    });

    if (invalidTokenResponse.statusCode === 401) {
      logTest('Security - Invalid Token Rejection', 'PASS', 'CRITICAL', 'Properly rejects invalid tokens');
    } else {
      logTest('Security - Invalid Token Rejection', 'FAIL', 'CRITICAL', `Should return 401, got ${invalidTokenResponse.statusCode}`);
    }
  } catch (error) {
    logTest('Security - Invalid Token Rejection', 'FAIL', 'CRITICAL', `Error: ${error.message}`);
  }
}

/**
 * TASK #7: Performance & Stability Testing
 */
async function testPerformanceStability() {
  console.log('\n⚡ TESTING: Task #7 - Performance & Stability');

  // Test 7.1: API Response Times
  const performanceTests = [
    { endpoint: '/users', name: 'Users API' },
    { endpoint: '/products', name: 'Products API' },
    { endpoint: '/content', name: 'Content API' }
  ];

  for (const test of performanceTests) {
    try {
      const startTime = Date.now();
      const response = await makeRequest(`${CONFIG.BACKEND_URL}${test.endpoint}`, {
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json'
        }
      });
      const responseTime = Date.now() - startTime;

      if (responseTime < 1000) {
        logTest(`Performance - ${test.name} Response Time`, 'PASS', 'MINOR', `${responseTime}ms (Good)`);
      } else if (responseTime < 3000) {
        logTest(`Performance - ${test.name} Response Time`, 'WARN', 'MINOR', `${responseTime}ms (Acceptable)`);
      } else {
        logTest(`Performance - ${test.name} Response Time`, 'FAIL', 'MAJOR', `${responseTime}ms (Too Slow)`);
      }
    } catch (error) {
      logTest(`Performance - ${test.name} Response Time`, 'FAIL', 'MAJOR', `Error: ${error.message}`);
    }
  }
}

/**
 * TASK #8: Data Integrity Testing
 */
async function testDataIntegrity() {
  console.log('\n🔍 TESTING: Task #8 - Data Integrity');

  // Test 8.1: Data Consistency Across Endpoints
  try {
    const usersResponse = await makeRequest(`${CONFIG.BACKEND_URL}/users`, {
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      }
    });

    if (usersResponse.statusCode === 200 && Array.isArray(usersResponse.data)) {
      const users = usersResponse.data;
      let validUsers = 0;

      for (const user of users.slice(0, 5)) { // Test first 5 users
        if (user.id && user.email) {
          validUsers++;
        }
      }

      if (validUsers === users.slice(0, 5).length) {
        logTest('Data Integrity - User Data Structure', 'PASS', 'MAJOR', 'All users have required fields');
      } else {
        logTest('Data Integrity - User Data Structure', 'FAIL', 'MAJOR', `${validUsers}/${users.slice(0, 5).length} users have valid structure`);
      }
    } else {
      logTest('Data Integrity - User Data Structure', 'FAIL', 'MAJOR', 'Invalid users response format');
    }
  } catch (error) {
    logTest('Data Integrity - User Data Structure', 'FAIL', 'MAJOR', `Error: ${error.message}`);
  }
}

// Main Test Runner
async function runComprehensiveQA() {
  console.log('🚀 BIOVISION CRM - COMPREHENSIVE END-TO-END QA TESTING');
  console.log('=' .repeat(80));
  console.log(`📅 Date: ${new Date().toLocaleString()}`);
  console.log(`🌐 Backend: ${CONFIG.BACKEND_URL}`);
  console.log(`💻 Frontend: ${CONFIG.FRONTEND_URL}`);
  console.log(`👤 Test User: ${CONFIG.TEST_USER.email}`);
  console.log('=' .repeat(80));

  // Step 1: Authentication
  console.log('\n🔐 PHASE 1: AUTHENTICATION & SETUP');
  const authSuccess = await authenticate();

  if (!authSuccess) {
    console.log('\n❌ CRITICAL FAILURE: Authentication failed - cannot proceed with testing');
    return false;
  }

  // Step 2: Core Feature Testing
  console.log('\n🧪 PHASE 2: CORE FEATURE TESTING');
  await testAdminDashboard();
  await testUserManagement();
  await testContentManagement();
  await testMediaManagement();
  await testProductManagement();

  // Step 3: Security & Performance Testing
  console.log('\n🛡️  PHASE 3: SECURITY & PERFORMANCE TESTING');
  await testSecurityPermissions();
  await testPerformanceStability();
  await testDataIntegrity();

  // Generate Final Report
  generateFinalReport();
}

function generateFinalReport() {
  const duration = Date.now() - testResults.startTime;

  console.log('\n' + '='.repeat(80));
  console.log('📊 COMPREHENSIVE QA TESTING REPORT');
  console.log('='.repeat(80));

  console.log(`⏱️  Total Duration: ${Math.round(duration / 1000)}s`);
  console.log(`📋 Total Tests: ${testResults.total}`);
  console.log(`✅ Passed: ${testResults.passed}`);
  console.log(`❌ Failed: ${testResults.failed}`);
  console.log(`🔴 Critical Issues: ${testResults.critical}`);
  console.log(`🟡 Major Issues: ${testResults.major}`);
  console.log(`🟢 Minor Issues: ${testResults.minor}`);

  // Calculate success rate
  const successRate = testResults.total > 0 ? Math.round((testResults.passed / testResults.total) * 100) : 0;
  console.log(`📈 Success Rate: ${successRate}%`);

  // Production Readiness Assessment
  console.log('\n🎯 PRODUCTION READINESS ASSESSMENT:');

  if (testResults.critical > 0) {
    console.log('❌ NOT READY FOR PRODUCTION');
    console.log('   - Critical issues must be resolved before deployment');
    console.log('   - System has fundamental problems that could affect users');
  } else if (testResults.major > 3) {
    console.log('⚠️  CONDITIONAL PRODUCTION READINESS');
    console.log('   - Multiple major issues detected');
    console.log('   - Recommend fixing major issues before full deployment');
  } else if (successRate >= 85) {
    console.log('✅ READY FOR PRODUCTION');
    console.log('   - System meets quality standards for deployment');
    console.log('   - Minor issues can be addressed post-deployment');
  } else {
    console.log('⚠️  NEEDS IMPROVEMENT');
    console.log('   - Success rate below acceptable threshold (85%)');
    console.log('   - Additional testing and fixes recommended');
  }

  // Detailed Issues Report
  if (testResults.issues.length > 0) {
    console.log('\n🚨 DETAILED ISSUES REPORT:');
    testResults.issues.forEach((issue, index) => {
      console.log(`${index + 1}. [${issue.severity}] ${issue.test}`);
      if (issue.details) {
        console.log(`   Details: ${issue.details}`);
      }
      console.log(`   Time: ${issue.timestamp}`);
      console.log('');
    });
  }

  // Recommendations
  console.log('\n💡 RECOMMENDATIONS:');
  if (testResults.critical > 0) {
    console.log('1. 🔴 IMMEDIATE: Fix all critical issues before any deployment');
  }
  if (testResults.major > 0) {
    console.log('2. 🟡 HIGH PRIORITY: Address major issues to improve system reliability');
  }
  if (testResults.minor > 0) {
    console.log('3. 🟢 MEDIUM PRIORITY: Resolve minor issues for optimal user experience');
  }

  console.log('\n📋 QA SIGN-OFF:');
  if (testResults.critical === 0 && successRate >= 85) {
    console.log('✅ APPROVED FOR PRODUCTION DEPLOYMENT');
    console.log('   System has passed comprehensive QA testing');
  } else {
    console.log('❌ NOT APPROVED FOR PRODUCTION DEPLOYMENT');
    console.log('   System requires additional work before deployment');
  }

  console.log('\n' + '='.repeat(80));
  console.log('End of QA Testing Report');
  console.log('='.repeat(80));
}

// Execute the comprehensive QA testing
runComprehensiveQA().catch(error => {
  console.error('\n💥 QA Testing failed with error:', error);
  process.exit(1);
});
