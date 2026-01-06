#!/usr/bin/env node

/**
 * NEWSLETTER COMPREHENSIVE TESTING & DEBUGGING SCRIPT
 * BioVision CRM Platform - Newsletter Functionality Validation
 *
 * This script will systematically test and debug the newsletter functionality:
 * 1. Test newsletter API endpoints (GET, POST)
 * 2. Test frontend page loading
 * 3. Test newsletter creation workflow
 * 4. Test newsletter data retrieval
 * 5. Identify and fix any issues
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
  issues: [],
  fixes: [],
  startTime: Date.now()
};

function logTest(testName, status, details = '', fix = null) {
  testResults.total++;

  const icons = {
    PASS: '✅',
    FAIL: '❌',
    WARN: '⚠️',
    INFO: 'ℹ️',
    FIX: '🔧'
  };

  const icon = icons[status] || '❓';
  console.log(`${icon} ${testName}${details ? ': ' + details : ''}`);

  if (status === 'PASS') {
    testResults.passed++;
  } else if (status === 'FAIL') {
    testResults.failed++;
    testResults.issues.push({
      test: testName,
      details,
      timestamp: new Date().toISOString()
    });
  }

  if (fix) {
    testResults.fixes.push({
      test: testName,
      fix: fix,
      timestamp: new Date().toISOString()
    });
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
 * STEP 1: TEST NEWSLETTER FRONTEND PAGES
 */
async function testNewsletterFrontend() {
  console.log('\n🔹 STEP 1: Testing Newsletter Frontend Pages');

  const pages = [
    { path: '/admin/newsletter', name: 'Newsletter Management Page' },
    { path: '/admin/newsletters', name: 'Newsletters Redirect Page' }
  ];

  for (const page of pages) {
    try {
      const response = await makeRequest(`${CONFIG.FRONTEND_URL}${page.path}`);

      if (response.statusCode === 200 && response.rawData && response.rawData.includes('<!DOCTYPE html>')) {
        logTest(`Frontend - ${page.name}`, 'PASS', 'Page loads with proper HTML structure');
      } else {
        logTest(`Frontend - ${page.name}`, 'FAIL', `HTTP ${response.statusCode} or invalid HTML`);
      }
    } catch (error) {
      logTest(`Frontend - ${page.name}`, 'FAIL', `Network error: ${error.message}`);
    }
  }
}

/**
 * STEP 2: TEST NEWSLETTER API ENDPOINTS
 */
async function testNewsletterAPIs() {
  console.log('\n🔹 STEP 2: Testing Newsletter API Endpoints');

  // Test GET /newsletters
  try {
    const headers = {
      'Content-Type': 'application/json'
    };

    if (authToken) {
      headers['Authorization'] = `Bearer ${authToken}`;
    }

    const getResponse = await makeRequest(`${CONFIG.BACKEND_URL}/newsletters`, {
      method: 'GET',
      headers: headers
    });

    if (getResponse.statusCode === 200) {
      const newsletters = Array.isArray(getResponse.data) ? getResponse.data : [];
      logTest('Newsletter API - GET /newsletters', 'PASS', `Returns ${newsletters.length} newsletters`);
    } else if (getResponse.statusCode === 403) {
      logTest('Newsletter API - GET /newsletters', 'FAIL', 'Access forbidden (403) - Role restriction issue',
        'Need to check if FARMER role should have newsletter access or if we need different test user');
    } else if (getResponse.statusCode === 404) {
      logTest('Newsletter API - GET /newsletters', 'FAIL', 'Endpoint not found (404) - API not implemented',
        'Need to implement /newsletters API endpoint on backend');
    } else {
      logTest('Newsletter API - GET /newsletters', 'FAIL', `HTTP ${getResponse.statusCode}`);
    }
  } catch (error) {
    logTest('Newsletter API - GET /newsletters', 'FAIL', `Network error: ${error.message}`);
  }

  // Test POST /newsletters (create newsletter)
  if (authToken) {
    try {
      const newsletterData = {
        subject: `Test Newsletter ${Date.now()}`,
        body: 'This is a test newsletter created during debugging',
        scheduledFor: new Date().toISOString()
      };

      const createResponse = await makeRequest(`${CONFIG.BACKEND_URL}/newsletters`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(newsletterData)
      });

      if (createResponse.statusCode === 200 || createResponse.statusCode === 201) {
        logTest('Newsletter API - POST /newsletters', 'PASS', 'Newsletter created successfully');
      } else if (createResponse.statusCode === 403) {
        logTest('Newsletter API - POST /newsletters', 'FAIL', 'Access forbidden (403) - Role restriction',
          'FARMER role may not have newsletter creation permissions');
      } else if (createResponse.statusCode === 404) {
        logTest('Newsletter API - POST /newsletters', 'FAIL', 'Endpoint not found (404) - API not implemented',
          'Need to implement POST /newsletters API endpoint on backend');
      } else if (createResponse.statusCode === 400) {
        logTest('Newsletter API - POST /newsletters', 'FAIL', `Bad request (400) - ${JSON.stringify(createResponse.data)}`,
          'Check required fields and data format');
      } else {
        logTest('Newsletter API - POST /newsletters', 'FAIL', `HTTP ${createResponse.statusCode} - ${JSON.stringify(createResponse.data)}`);
      }
    } catch (error) {
      logTest('Newsletter API - POST /newsletters', 'FAIL', `Network error: ${error.message}`);
    }
  }
}

/**
 * STEP 3: TEST NEWSLETTER SUBSCRIBERS API
 */
async function testNewsletterSubscribers() {
  console.log('\n🔹 STEP 3: Testing Newsletter Subscribers API');

  try {
    const headers = {
      'Content-Type': 'application/json'
    };

    if (authToken) {
      headers['Authorization'] = `Bearer ${authToken}`;
    }

    const subscribersResponse = await makeRequest(`${CONFIG.BACKEND_URL}/newsletters/subscribers`, {
      method: 'GET',
      headers: headers
    });

    if (subscribersResponse.statusCode === 200) {
      const subscribers = Array.isArray(subscribersResponse.data) ? subscribersResponse.data : [];
      logTest('Newsletter Subscribers API', 'PASS', `Returns ${subscribers.length} subscribers`);
    } else if (subscribersResponse.statusCode === 403) {
      logTest('Newsletter Subscribers API', 'FAIL', 'Access forbidden (403)',
        'Role restriction - may need admin privileges');
    } else if (subscribersResponse.statusCode === 404) {
      logTest('Newsletter Subscribers API', 'FAIL', 'Endpoint not found (404)',
        'Need to implement /newsletters/subscribers API endpoint');
    } else {
      logTest('Newsletter Subscribers API', 'FAIL', `HTTP ${subscribersResponse.statusCode}`);
    }
  } catch (error) {
    logTest('Newsletter Subscribers API', 'FAIL', `Network error: ${error.message}`);
  }
}

/**
 * STEP 4: TEST NEWSLETTER SUBSCRIPTION ENDPOINTS
 */
async function testNewsletterSubscription() {
  console.log('\n🔹 STEP 4: Testing Newsletter Subscription Endpoints');

  // Test newsletter subscription
  try {
    const subscriptionData = {
      email: `test-${Date.now()}@example.com`,
      firstName: 'Test',
      lastName: 'User'
    };

    const subscribeResponse = await makeRequest(`${CONFIG.BACKEND_URL}/newsletters/subscribe`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(subscriptionData)
    });

    if (subscribeResponse.statusCode === 200 || subscribeResponse.statusCode === 201) {
      logTest('Newsletter Subscription', 'PASS', 'User subscribed successfully');
    } else if (subscribeResponse.statusCode === 404) {
      logTest('Newsletter Subscription', 'FAIL', 'Endpoint not found (404)',
        'Need to implement /newsletters/subscribe API endpoint');
    } else {
      logTest('Newsletter Subscription', 'FAIL', `HTTP ${subscribeResponse.statusCode} - ${JSON.stringify(subscribeResponse.data)}`);
    }
  } catch (error) {
    logTest('Newsletter Subscription', 'FAIL', `Network error: ${error.message}`);
  }
}

/**
 * STEP 5: CHECK BACKEND API IMPLEMENTATION
 */
async function checkBackendImplementation() {
  console.log('\n🔹 STEP 5: Checking Backend API Implementation');

  // Test if newsletter endpoints exist at all
  const endpoints = [
    '/newsletters',
    '/newsletters/subscribe',
    '/newsletters/unsubscribe',
    '/newsletters/subscribers'
  ];

  for (const endpoint of endpoints) {
    try {
      const response = await makeRequest(`${CONFIG.BACKEND_URL}${endpoint}`, {
        method: 'OPTIONS'
      });

      if (response.statusCode === 200 || response.statusCode === 204) {
        logTest(`Backend Check - ${endpoint}`, 'PASS', 'Endpoint exists (OPTIONS request successful)');
      } else if (response.statusCode === 404) {
        logTest(`Backend Check - ${endpoint}`, 'FAIL', 'Endpoint not implemented',
          `Need to implement ${endpoint} API endpoint on backend`);
      } else {
        logTest(`Backend Check - ${endpoint}`, 'INFO', `OPTIONS returned ${response.statusCode}`);
      }
    } catch (error) {
      logTest(`Backend Check - ${endpoint}`, 'FAIL', `Network error: ${error.message}`);
    }
  }
}

/**
 * STEP 6: TEST FRONTEND API INTEGRATION
 */
async function testFrontendAPIIntegration() {
  console.log('\n🔹 STEP 6: Testing Frontend API Integration');

  // Test if frontend can make API calls
  try {
    // Simulate what the frontend does
    const frontendApiCall = await makeRequest(`${CONFIG.BACKEND_URL}/newsletters`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Origin': CONFIG.FRONTEND_URL,
        'Referer': `${CONFIG.FRONTEND_URL}/admin/newsletter`
      }
    });

    if (frontendApiCall.statusCode === 200) {
      logTest('Frontend API Integration', 'PASS', 'Frontend can successfully call newsletter API');
    } else if (frontendApiCall.statusCode === 403) {
      logTest('Frontend API Integration', 'FAIL', 'CORS or authentication issue',
        'Check CORS configuration and authentication flow');
    } else {
      logTest('Frontend API Integration', 'FAIL', `API call failed with ${frontendApiCall.statusCode}`);
    }
  } catch (error) {
    logTest('Frontend API Integration', 'FAIL', `Network error: ${error.message}`);
  }
}

/**
 * MAIN TEST RUNNER
 */
async function runNewsletterTests() {
  console.log('🚀 NEWSLETTER COMPREHENSIVE TESTING & DEBUGGING');
  console.log('=' .repeat(80));
  console.log(`📅 Date: ${new Date().toLocaleString()}`);
  console.log(`🌐 Backend: ${CONFIG.BACKEND_URL}`);
  console.log(`💻 Frontend: ${CONFIG.FRONTEND_URL}`);
  console.log('=' .repeat(80));

  // Authentication
  console.log('\n🔐 AUTHENTICATION SETUP');
  const authSuccess = await authenticate();
  if (!authSuccess) {
    console.log('❌ CRITICAL: Authentication failed - some tests may not work');
  } else {
    logTest('Authentication Setup', 'PASS', 'Test user authenticated successfully');
  }

  // Run all test steps
  await testNewsletterFrontend();
  await testNewsletterAPIs();
  await testNewsletterSubscribers();
  await testNewsletterSubscription();
  await checkBackendImplementation();
  await testFrontendAPIIntegration();

  // Generate Report
  generateNewsletterTestReport();
}

function generateNewsletterTestReport() {
  const duration = Date.now() - testResults.startTime;

  console.log('\n' + '='.repeat(80));
  console.log('📊 NEWSLETTER TESTING RESULTS & DIAGNOSIS');
  console.log('='.repeat(80));

  console.log(`⏱️  Total Duration: ${Math.round(duration / 1000)}s`);
  console.log(`📋 Total Tests: ${testResults.total}`);
  console.log(`✅ Passed: ${testResults.passed}`);
  console.log(`❌ Failed: ${testResults.failed}`);

  const successRate = testResults.total > 0 ? Math.round((testResults.passed / testResults.total) * 100) : 0;
  console.log(`📈 Success Rate: ${successRate}%`);

  // Issues Analysis
  console.log('\n🔍 ISSUES ANALYSIS:');
  if (testResults.issues.length > 0) {
    testResults.issues.forEach((issue, index) => {
      console.log(`${index + 1}. ${issue.test}: ${issue.details}`);
    });
  } else {
    console.log('✅ No issues found - Newsletter functionality is working correctly!');
  }

  // Fixes Needed
  console.log('\n🔧 FIXES NEEDED:');
  if (testResults.fixes.length > 0) {
    testResults.fixes.forEach((fix, index) => {
      console.log(`${index + 1}. ${fix.test}`);
      console.log(`   Fix: ${fix.fix}`);
    });
  } else {
    console.log('✅ No fixes needed - System is working correctly!');
  }

  // Recommendations
  console.log('\n💡 RECOMMENDATIONS:');

  if (testResults.failed === 0) {
    console.log('✅ Newsletter functionality is working perfectly!');
    console.log('   - All API endpoints are accessible');
    console.log('   - Frontend pages load correctly');
    console.log('   - Newsletter creation and management should work');
  } else {
    console.log('🔧 Newsletter functionality needs attention:');

    if (testResults.issues.some(i => i.details.includes('403'))) {
      console.log('   - Role-based access restrictions detected');
      console.log('   - Consider testing with ADMIN or CONTENT_MANAGER role');
      console.log('   - Or adjust FARMER role permissions for newsletter access');
    }

    if (testResults.issues.some(i => i.details.includes('404'))) {
      console.log('   - Some API endpoints are not implemented on backend');
      console.log('   - Need to implement missing newsletter API routes');
    }

    if (testResults.issues.some(i => i.details.includes('Network error'))) {
      console.log('   - Network connectivity issues detected');
      console.log('   - Check backend server status and connectivity');
    }
  }

  console.log('\n' + '='.repeat(80));
  console.log('End of Newsletter Testing Report');
  console.log('='.repeat(80));
}

// Execute the newsletter tests
runNewsletterTests().catch(error => {
  console.error('\n💥 Newsletter Testing failed:', error);
  process.exit(1);
});
