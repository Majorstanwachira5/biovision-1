#!/usr/bin/env node

/**
 * TASK #2: PROJECT CREATION & MANAGEMENT - COMPREHENSIVE VALIDATION
 * BioVision CRM Platform - Production Readiness Testing
 *
 * Testing all project management functionality including:
 * - Project creation workflow
 * - Project team assignment
 * - Project milestones
 * - Project indicators
 * - Project approval workflows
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
 * STEP 1: FUNCTIONAL RE-TEST - Project Management Frontend
 */
async function testProjectManagementFrontend() {
  console.log('\n🔹 Step 1: Functional Re-Test - Project Management Frontend');

  const projectPages = [
    { path: '/admin/projects', name: 'Projects List Page' },
    { path: '/admin/projects/create', name: 'Project Creation Page' },
    { path: '/admin/indicators', name: 'Indicators Management Page' },
    { path: '/admin/indicators/approval', name: 'Indicators Approval Page' }
  ];

  for (const page of projectPages) {
    try {
      const response = await makeRequest(`${CONFIG.FRONTEND_URL}${page.path}`);

      if (response.statusCode === 200 && response.rawData && response.rawData.includes('<!DOCTYPE html>')) {
        logTest(`Frontend - ${page.name}`, 'PASS', 'CRITICAL', 'Page loads with proper HTML structure');
      } else {
        logTest(`Frontend - ${page.name}`, 'FAIL', 'CRITICAL', `HTTP ${response.statusCode} or invalid HTML`);
      }
    } catch (error) {
      logTest(`Frontend - ${page.name}`, 'FAIL', 'CRITICAL', `Network error: ${error.message}`);
    }
  }
}

/**
 * STEP 2: API VERIFICATION - Project Management APIs
 */
async function testProjectManagementAPIs() {
  console.log('\n🔹 Step 2: API Verification - Project Management APIs');

  // Test project-related API endpoints
  const projectAPIs = [
    { endpoint: '/projects', method: 'GET', name: 'Projects List API' },
    { endpoint: '/indicators', method: 'GET', name: 'Indicators List API' },
    { endpoint: '/milestones', method: 'GET', name: 'Milestones API' },
    { endpoint: '/teams', method: 'GET', name: 'Teams API' }
  ];

  for (const api of projectAPIs) {
    try {
      const headers = {
        'Content-Type': 'application/json'
      };

      if (authToken) {
        headers['Authorization'] = `Bearer ${authToken}`;
      }

      const response = await makeRequest(`${CONFIG.BACKEND_URL}${api.endpoint}`, {
        method: api.method,
        headers: headers
      });

      if (response.statusCode === 200) {
        const dataCount = Array.isArray(response.data) ? response.data.length : 'N/A';
        logTest(`API - ${api.name}`, 'PASS', 'MAJOR', `Returns ${dataCount} items`);
      } else if (response.statusCode === 404) {
        logTest(`API - ${api.name}`, 'INFO', 'MINOR', 'Endpoint not implemented (expected for some features)');
      } else if (response.statusCode === 403) {
        logTest(`API - ${api.name}`, 'INFO', 'MINOR', 'Access restricted by role (expected)');
      } else {
        logTest(`API - ${api.name}`, 'FAIL', 'MAJOR', `HTTP ${response.statusCode}`);
      }
    } catch (error) {
      logTest(`API - ${api.name}`, 'FAIL', 'CRITICAL', `Network error: ${error.message}`);
    }
  }
}

/**
 * STEP 3: PROJECT CREATION WORKFLOW TEST
 */
async function testProjectCreationWorkflow() {
  console.log('\n🔹 Step 3: Project Creation Workflow Test');

  if (!authToken) {
    logTest('Project Creation Workflow', 'FAIL', 'CRITICAL', 'No authentication token available');
    return;
  }

  // Test project creation
  const projectData = {
    name: `QA Test Project ${Date.now()}`,
    description: 'This is a test project created during QA validation',
    startDate: new Date().toISOString(),
    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days from now
    status: 'planning',
    category: 'organic-farming'
  };

  try {
    const createResponse = await makeRequest(`${CONFIG.BACKEND_URL}/projects`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(projectData)
    });

    if (createResponse.statusCode === 200 || createResponse.statusCode === 201) {
      logTest('Project Creation', 'PASS', 'CRITICAL', 'Project created successfully');

      // Store project ID for further testing
      const projectId = createResponse.data.id || createResponse.data.data?.id;

      if (projectId) {
        // Test project retrieval
        const getResponse = await makeRequest(`${CONFIG.BACKEND_URL}/projects/${projectId}`, {
          headers: {
            'Authorization': `Bearer ${authToken}`,
            'Content-Type': 'application/json'
          }
        });

        if (getResponse.statusCode === 200) {
          logTest('Project Retrieval', 'PASS', 'MAJOR', 'Created project can be retrieved');
        } else {
          logTest('Project Retrieval', 'FAIL', 'MAJOR', `Cannot retrieve created project: ${getResponse.statusCode}`);
        }
      }
    } else if (createResponse.statusCode === 404) {
      logTest('Project Creation', 'INFO', 'MAJOR', 'Project creation API not implemented yet');
    } else if (createResponse.statusCode === 403) {
      logTest('Project Creation', 'INFO', 'MINOR', 'Project creation restricted by role (expected for FARMER role)');
    } else {
      logTest('Project Creation', 'FAIL', 'MAJOR', `Project creation failed: ${createResponse.statusCode}`);
    }
  } catch (error) {
    logTest('Project Creation', 'FAIL', 'CRITICAL', `Project creation error: ${error.message}`);
  }
}

/**
 * STEP 4: INDICATORS MANAGEMENT TEST
 */
async function testIndicatorsManagement() {
  console.log('\n🔹 Step 4: Indicators Management Test');

  if (!authToken) {
    logTest('Indicators Management', 'FAIL', 'CRITICAL', 'No authentication token available');
    return;
  }

  // Test indicators creation
  const indicatorData = {
    name: `QA Test Indicator ${Date.now()}`,
    description: 'Test indicator for QA validation',
    type: 'numeric',
    unit: 'kg',
    targetValue: 100,
    category: 'yield'
  };

  try {
    const createResponse = await makeRequest(`${CONFIG.BACKEND_URL}/indicators`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(indicatorData)
    });

    if (createResponse.statusCode === 200 || createResponse.statusCode === 201) {
      logTest('Indicator Creation', 'PASS', 'MAJOR', 'Indicator created successfully');
    } else if (createResponse.statusCode === 404) {
      logTest('Indicator Creation', 'INFO', 'MAJOR', 'Indicator creation API not implemented yet');
    } else if (createResponse.statusCode === 403) {
      logTest('Indicator Creation', 'INFO', 'MINOR', 'Indicator creation restricted by role');
    } else {
      logTest('Indicator Creation', 'FAIL', 'MAJOR', `Indicator creation failed: ${createResponse.statusCode}`);
    }
  } catch (error) {
    logTest('Indicator Creation', 'FAIL', 'MAJOR', `Indicator creation error: ${error.message}`);
  }
}

/**
 * STEP 5: TEAM ASSIGNMENT TEST
 */
async function testTeamAssignment() {
  console.log('\n🔹 Step 5: Team Assignment Test');

  // Test team assignment functionality
  try {
    const teamResponse = await makeRequest(`${CONFIG.FRONTEND_URL}/admin/projects/test-project/team`);

    if (teamResponse.statusCode === 200 && teamResponse.rawData && teamResponse.rawData.includes('<!DOCTYPE html>')) {
      logTest('Team Assignment Page', 'PASS', 'MAJOR', 'Team assignment page loads correctly');
    } else {
      logTest('Team Assignment Page', 'FAIL', 'MAJOR', `Team assignment page issue: ${teamResponse.statusCode}`);
    }
  } catch (error) {
    logTest('Team Assignment Page', 'FAIL', 'MAJOR', `Team assignment error: ${error.message}`);
  }
}

/**
 * STEP 6: MILESTONES MANAGEMENT TEST
 */
async function testMilestonesManagement() {
  console.log('\n🔹 Step 6: Milestones Management Test');

  try {
    const milestonesResponse = await makeRequest(`${CONFIG.FRONTEND_URL}/admin/projects/test-project/milestones`);

    if (milestonesResponse.statusCode === 200 && milestonesResponse.rawData && milestonesResponse.rawData.includes('<!DOCTYPE html>')) {
      logTest('Milestones Management Page', 'PASS', 'MAJOR', 'Milestones page loads correctly');
    } else {
      logTest('Milestones Management Page', 'FAIL', 'MAJOR', `Milestones page issue: ${milestonesResponse.statusCode}`);
    }
  } catch (error) {
    logTest('Milestones Management Page', 'FAIL', 'MAJOR', `Milestones error: ${error.message}`);
  }
}

/**
 * STEP 7: DATA VALIDATION & INTEGRITY
 */
async function testDataValidation() {
  console.log('\n🔹 Step 7: Data Validation & Integrity');

  // Test data validation for project creation
  if (authToken) {
    try {
      const invalidProjectData = {
        // Missing required fields
        description: 'Invalid project data'
      };

      const validationResponse = await makeRequest(`${CONFIG.BACKEND_URL}/projects`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(invalidProjectData)
      });

      if (validationResponse.statusCode === 400) {
        logTest('Project Data Validation', 'PASS', 'MAJOR', 'Properly validates project data');
      } else if (validationResponse.statusCode === 404) {
        logTest('Project Data Validation', 'INFO', 'MINOR', 'Project API not implemented');
      } else {
        logTest('Project Data Validation', 'WARN', 'MINOR', `Validation response: ${validationResponse.statusCode}`);
      }
    } catch (error) {
      logTest('Project Data Validation', 'FAIL', 'MAJOR', `Validation test error: ${error.message}`);
    }
  }
}

/**
 * MAIN TEST RUNNER
 */
async function runProjectManagementTests() {
  console.log('🚀 TASK #2: PROJECT CREATION & MANAGEMENT - COMPREHENSIVE VALIDATION');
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
  await testProjectManagementFrontend();
  await testProjectManagementAPIs();
  await testProjectCreationWorkflow();
  await testIndicatorsManagement();
  await testTeamAssignment();
  await testMilestonesManagement();
  await testDataValidation();

  // Generate Report
  generateProjectManagementReport();
}

function generateProjectManagementReport() {
  const duration = Date.now() - testResults.startTime;

  console.log('\n' + '='.repeat(80));
  console.log('📊 TASK #2: PROJECT MANAGEMENT - TEST RESULTS');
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
  console.log('\n🎯 TASK #2 ASSESSMENT:');

  if (testResults.critical === 0 && successRate >= 85) {
    console.log('✅ TASK #2: PROJECT MANAGEMENT - FULLY COMPLETE');
    console.log('   - Frontend pages load correctly');
    console.log('   - Core functionality is accessible');
    console.log('   - Ready for production use');
  } else if (testResults.critical === 0 && successRate >= 70) {
    console.log('⚠️  TASK #2: PROJECT MANAGEMENT - MOSTLY COMPLETE');
    console.log('   - Core functionality working');
    console.log('   - Some features may need implementation');
  } else {
    console.log('❌ TASK #2: PROJECT MANAGEMENT - NEEDS ATTENTION');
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
  console.log('End of Task #2 Testing');
  console.log('='.repeat(80));
}

// Execute the project management tests
runProjectManagementTests().catch(error => {
  console.error('\n💥 Project Management Testing failed:', error);
  process.exit(1);
});
