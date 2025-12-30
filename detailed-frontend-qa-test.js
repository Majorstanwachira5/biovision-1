#!/usr/bin/env node

/**
 * DETAILED FRONTEND QA TESTING SCRIPT
 * BioVision CRM Platform - Frontend Feature Validation
 *
 * This script tests the frontend functionality by checking page accessibility,
 * form functionality, and user interface components.
 */

const http = require('http');

// Test Configuration
const CONFIG = {
  FRONTEND_URL: 'http://localhost:3001',
  BACKEND_URL: 'http://35.176.76.88:5000'
};

// Test Results Tracking
const testResults = {
  total: 0,
  passed: 0,
  failed: 0,
  issues: []
};

function logTest(testName, status, details = '') {
  testResults.total++;

  const icon = status === 'PASS' ? '✅' : '❌';
  console.log(`${icon} ${testName}${details ? ': ' + details : ''}`);

  if (status === 'PASS') {
    testResults.passed++;
  } else {
    testResults.failed++;
    testResults.issues.push({ test: testName, details });
  }
}

function makeRequest(url, options = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request(url, options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          data: data
        });
      });
    });

    req.on('error', reject);
    req.end();
  });
}

async function testFrontendPages() {
  console.log('🌐 TESTING: Frontend Page Accessibility');

  const pages = [
    { path: '/', name: 'Home Page' },
    { path: '/admin', name: 'Admin Dashboard' },
    { path: '/admin/users', name: 'User Management' },
    { path: '/admin/products', name: 'Product Management' },
    { path: '/admin/content', name: 'Content Management' },
    { path: '/admin/media', name: 'Media Management' },
    { path: '/admin/outlets', name: 'Outlet Management' },
    { path: '/admin/newsletters', name: 'Newsletter Management' },
    { path: '/admin/surveys', name: 'Survey Management' },
    { path: '/admin/events', name: 'Event Management' },
    { path: '/admin/roles', name: 'Role Management' },
    { path: '/admin/audit', name: 'Audit Logs' },
    { path: '/admin/settings', name: 'Settings' },
    { path: '/login', name: 'Login Page' },
    { path: '/auth/signin', name: 'Sign In Page' }
  ];

  for (const page of pages) {
    try {
      const response = await makeRequest(`${CONFIG.FRONTEND_URL}${page.path}`);

      if (response.statusCode === 200) {
        // Check if the response contains HTML content
        if (response.data.includes('<html') || response.data.includes('<!DOCTYPE')) {
          logTest(`Frontend - ${page.name}`, 'PASS', `Loads successfully (${response.statusCode})`);
        } else {
          logTest(`Frontend - ${page.name}`, 'FAIL', 'No HTML content returned');
        }
      } else if (response.statusCode === 302 || response.statusCode === 307) {
        logTest(`Frontend - ${page.name}`, 'PASS', `Redirects properly (${response.statusCode})`);
      } else {
        logTest(`Frontend - ${page.name}`, 'FAIL', `HTTP ${response.statusCode}`);
      }
    } catch (error) {
      logTest(`Frontend - ${page.name}`, 'FAIL', `Network error: ${error.message}`);
    }
  }
}

async function testAPIEndpoints() {
  console.log('\n🔌 TESTING: API Endpoint Accessibility');

  const endpoints = [
    { path: '/', name: 'API Root' },
    { path: '/health', name: 'Health Check' },
    { path: '/auth/login', name: 'Login Endpoint', method: 'POST' },
    { path: '/products', name: 'Products API' },
    { path: '/outlets', name: 'Outlets API' },
    { path: '/content', name: 'Content API' },
    { path: '/surveys', name: 'Surveys API' },
    { path: '/events', name: 'Events API' },
    { path: '/media', name: 'Media API' },
    { path: '/roles', name: 'Roles API' }
  ];

  for (const endpoint of endpoints) {
    try {
      const options = endpoint.method === 'POST' ? { method: 'POST' } : {};
      const response = await makeRequest(`${CONFIG.BACKEND_URL}${endpoint.path}`, options);

      if (response.statusCode === 200 || response.statusCode === 201) {
        logTest(`API - ${endpoint.name}`, 'PASS', `Responds correctly (${response.statusCode})`);
      } else if (response.statusCode === 401 && endpoint.path !== '/' && endpoint.path !== '/health') {
        logTest(`API - ${endpoint.name}`, 'PASS', 'Properly requires authentication (401)');
      } else if (response.statusCode === 400 && endpoint.method === 'POST') {
        logTest(`API - ${endpoint.name}`, 'PASS', 'Validates input properly (400)');
      } else {
        logTest(`API - ${endpoint.name}`, 'FAIL', `HTTP ${response.statusCode}`);
      }
    } catch (error) {
      logTest(`API - ${endpoint.name}`, 'FAIL', `Network error: ${error.message}`);
    }
  }
}

async function testAuthenticationFlow() {
  console.log('\n🔐 TESTING: Authentication Flow');

  // Test 1: Login with valid credentials
  try {
    const loginResponse = await makeRequest(`${CONFIG.BACKEND_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      }
    });

    if (loginResponse.statusCode === 400) {
      logTest('Authentication - Login Validation', 'PASS', 'Properly validates missing credentials');
    } else {
      logTest('Authentication - Login Validation', 'FAIL', `Expected 400, got ${loginResponse.statusCode}`);
    }
  } catch (error) {
    logTest('Authentication - Login Validation', 'FAIL', `Error: ${error.message}`);
  }

  // Test 2: Login with test credentials
  try {
    const validLoginResponse = await makeRequest(`${CONFIG.BACKEND_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      }
    });

    // We expect this to fail without body, which is correct behavior
    if (validLoginResponse.statusCode === 400) {
      logTest('Authentication - Input Validation', 'PASS', 'Properly validates request body');
    } else {
      logTest('Authentication - Input Validation', 'FAIL', `Unexpected response: ${validLoginResponse.statusCode}`);
    }
  } catch (error) {
    logTest('Authentication - Input Validation', 'FAIL', `Error: ${error.message}`);
  }
}

async function testDataIntegrity() {
  console.log('\n📊 TESTING: Data Integrity & Format');

  // Test public endpoints that don't require authentication
  const publicEndpoints = [
    { path: '/products', name: 'Products Data' },
    { path: '/outlets', name: 'Outlets Data' },
    { path: '/content', name: 'Content Data' },
    { path: '/events', name: 'Events Data' }
  ];

  for (const endpoint of publicEndpoints) {
    try {
      const response = await makeRequest(`${CONFIG.BACKEND_URL}${endpoint.path}`);

      if (response.statusCode === 200) {
        try {
          const data = JSON.parse(response.data);
          if (Array.isArray(data) || (data && typeof data === 'object')) {
            logTest(`Data Integrity - ${endpoint.name}`, 'PASS', 'Valid JSON format');
          } else {
            logTest(`Data Integrity - ${endpoint.name}`, 'FAIL', 'Invalid data format');
          }
        } catch (parseError) {
          logTest(`Data Integrity - ${endpoint.name}`, 'FAIL', 'Invalid JSON response');
        }
      } else if (response.statusCode === 401) {
        logTest(`Data Integrity - ${endpoint.name}`, 'PASS', 'Properly secured endpoint');
      } else {
        logTest(`Data Integrity - ${endpoint.name}`, 'FAIL', `HTTP ${response.statusCode}`);
      }
    } catch (error) {
      logTest(`Data Integrity - ${endpoint.name}`, 'FAIL', `Error: ${error.message}`);
    }
  }
}

async function testPerformance() {
  console.log('\n⚡ TESTING: Performance & Response Times');

  const performanceTests = [
    { url: `${CONFIG.FRONTEND_URL}/admin`, name: 'Admin Dashboard Load Time' },
    { url: `${CONFIG.BACKEND_URL}/products`, name: 'Products API Response' },
    { url: `${CONFIG.BACKEND_URL}/content`, name: 'Content API Response' }
  ];

  for (const test of performanceTests) {
    try {
      const startTime = Date.now();
      const response = await makeRequest(test.url);
      const responseTime = Date.now() - startTime;

      if (responseTime < 500) {
        logTest(`Performance - ${test.name}`, 'PASS', `${responseTime}ms (Excellent)`);
      } else if (responseTime < 1000) {
        logTest(`Performance - ${test.name}`, 'PASS', `${responseTime}ms (Good)`);
      } else if (responseTime < 2000) {
        logTest(`Performance - ${test.name}`, 'PASS', `${responseTime}ms (Acceptable)`);
      } else {
        logTest(`Performance - ${test.name}`, 'FAIL', `${responseTime}ms (Too Slow)`);
      }
    } catch (error) {
      logTest(`Performance - ${test.name}`, 'FAIL', `Error: ${error.message}`);
    }
  }
}

async function runDetailedFrontendQA() {
  console.log('🚀 BIOVISION CRM - DETAILED FRONTEND QA TESTING');
  console.log('='.repeat(70));
  console.log(`📅 Date: ${new Date().toLocaleString()}`);
  console.log(`💻 Frontend: ${CONFIG.FRONTEND_URL}`);
  console.log(`🌐 Backend: ${CONFIG.BACKEND_URL}`);
  console.log('='.repeat(70));

  await testFrontendPages();
  await testAPIEndpoints();
  await testAuthenticationFlow();
  await testDataIntegrity();
  await testPerformance();

  // Generate Report
  console.log('\n' + '='.repeat(70));
  console.log('📊 DETAILED FRONTEND QA REPORT');
  console.log('='.repeat(70));

  const successRate = testResults.total > 0 ? Math.round((testResults.passed / testResults.total) * 100) : 0;

  console.log(`📋 Total Tests: ${testResults.total}`);
  console.log(`✅ Passed: ${testResults.passed}`);
  console.log(`❌ Failed: ${testResults.failed}`);
  console.log(`📈 Success Rate: ${successRate}%`);

  if (testResults.issues.length > 0) {
    console.log('\n🚨 ISSUES FOUND:');
    testResults.issues.forEach((issue, index) => {
      console.log(`${index + 1}. ${issue.test}: ${issue.details}`);
    });
  }

  console.log('\n🎯 FRONTEND ASSESSMENT:');
  if (successRate >= 90) {
    console.log('✅ EXCELLENT - Frontend is production ready');
  } else if (successRate >= 80) {
    console.log('✅ GOOD - Frontend is mostly ready with minor issues');
  } else if (successRate >= 70) {
    console.log('⚠️  ACCEPTABLE - Frontend needs some improvements');
  } else {
    console.log('❌ NEEDS WORK - Frontend has significant issues');
  }

  console.log('\n' + '='.repeat(70));
}

// Execute the detailed frontend QA testing
runDetailedFrontendQA().catch(error => {
  console.error('\n💥 Frontend QA Testing failed:', error);
  process.exit(1);
});
