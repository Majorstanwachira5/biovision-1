#!/usr/bin/env node

/**
 * Media Service Deployment Validation Script
 * Run this script in the target environment to validate the unified media service
 */

const https = require('https');
const http = require('http');

// Configuration
const MEDIA_SERVICE_URL = process.env.NEXT_PUBLIC_MEDIA_SERVICE_URL || 'http://35.176.76.88:5000';
const TEST_TIMEOUT = 10000;

console.log('🔍 Media Service Deployment Validation');
console.log(`Target URL: ${MEDIA_SERVICE_URL}`);
console.log(`Timeout: ${TEST_TIMEOUT}ms\n`);

// Test results
const results = {
  passed: 0,
  failed: 0,
  warnings: 0,
  issues: []
};

function logResult(test, status, message = '') {
  const icons = { PASS: '✅', FAIL: '❌', WARN: '⚠️' };
  console.log(`${icons[status]} ${test}${message ? ': ' + message : ''}`);

  if (status === 'PASS') results.passed++;
  else if (status === 'FAIL') {
    results.failed++;
    results.issues.push(`${test}: ${message}`);
  } else if (status === 'WARN') {
    results.warnings++;
  }
}

// HTTP request helper
function makeRequest(url, options = {}) {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(url);
    const client = urlObj.protocol === 'https:' ? https : http;

    const req = client.request({
      hostname: urlObj.hostname,
      port: urlObj.port || (urlObj.protocol === 'https:' ? 443 : 80),
      path: urlObj.pathname + urlObj.search,
      method: options.method || 'GET',
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'MediaServiceValidator/1.0',
        ...options.headers
      },
      timeout: TEST_TIMEOUT
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({
            status: res.statusCode,
            headers: res.headers,
            data: data ? JSON.parse(data) : null,
            rawData: data
          });
        } catch (e) {
          resolve({
            status: res.statusCode,
            headers: res.headers,
            data: null,
            rawData: data
          });
        }
      });
    });

    req.on('error', reject);
    req.on('timeout', () => {
      req.destroy();
      reject(new Error('Request timeout'));
    });

    req.end();
  });
}

// Test 1: Service Accessibility
async function testServiceAccessibility() {
  console.log('🌐 Testing Service Accessibility...');

  try {
    const response = await makeRequest(MEDIA_SERVICE_URL + '/');

    if (response.status === 200) {
      logResult('Service root endpoint', 'PASS', `Status: ${response.status}`);

      if (response.rawData && response.rawData.includes('BioVision')) {
        logResult('Service identification', 'PASS', 'BioVision service detected');
      } else {
        logResult('Service identification', 'WARN', 'Service type unclear');
      }
    } else {
      logResult('Service root endpoint', 'FAIL', `Status: ${response.status}`);
    }
  } catch (error) {
    logResult('Service accessibility', 'FAIL', error.message);
  }
}

// Test 2: Media Endpoint
async function testMediaEndpoint() {
  console.log('\n📋 Testing Media Endpoint...');

  try {
    const response = await makeRequest(MEDIA_SERVICE_URL + '/api/media');

    if (response.status === 200) {
      logResult('Media listing endpoint', 'PASS', `Status: ${response.status}`);

      if (response.data && typeof response.data === 'object') {
        logResult('Media response format', 'PASS', 'Valid JSON response');

        if (response.data.data || Array.isArray(response.data)) {
          const count = response.data.data ? response.data.data.length : response.data.length;
          logResult('Media data structure', 'PASS', `${count} items found`);
        } else {
          logResult('Media data structure', 'WARN', 'Unexpected data format');
        }

        if (response.data.total !== undefined) {
          logResult('Pagination metadata', 'PASS', `Total: ${response.data.total}`);
        } else {
          logResult('Pagination metadata', 'WARN', 'No pagination info');
        }
      } else {
        logResult('Media response format', 'FAIL', 'Invalid JSON response');
      }
    } else {
      logResult('Media listing endpoint', 'FAIL', `Status: ${response.status}`);
    }
  } catch (error) {
    logResult('Media endpoint test', 'FAIL', error.message);
  }
}

// Test 3: CORS Configuration
async function testCorsConfiguration() {
  console.log('\n🌐 Testing CORS Configuration...');

  try {
    const response = await makeRequest(MEDIA_SERVICE_URL + '/api/media', {
      method: 'OPTIONS',
      headers: {
        'Origin': 'http://localhost:3001',
        'Access-Control-Request-Method': 'GET'
      }
    });

    if (response.status === 200 || response.status === 204) {
      logResult('CORS preflight', 'PASS', `Status: ${response.status}`);

      const corsOrigin = response.headers['access-control-allow-origin'];
      if (corsOrigin) {
        logResult('CORS headers', 'PASS', `Origin: ${corsOrigin}`);
      } else {
        logResult('CORS headers', 'WARN', 'No CORS headers found');
      }
    } else {
      logResult('CORS preflight', 'FAIL', `Status: ${response.status}`);
    }
  } catch (error) {
    logResult('CORS configuration test', 'FAIL', error.message);
  }
}

// Test 4: Error Handling
async function testErrorHandling() {
  console.log('\n🚨 Testing Error Handling...');

  try {
    const response = await makeRequest(MEDIA_SERVICE_URL + '/nonexistent');

    if (response.status === 404) {
      logResult('404 error handling', 'PASS', 'Correctly returns 404');

      if (response.data && (response.data.message || response.data.error)) {
        logResult('Error message format', 'PASS', 'Error message provided');
      } else {
        logResult('Error message format', 'WARN', 'No error message');
      }
    } else {
      logResult('404 error handling', 'FAIL', `Expected 404, got ${response.status}`);
    }
  } catch (error) {
    logResult('Error handling test', 'FAIL', error.message);
  }
}

// Test 5: Response Performance
async function testResponsePerformance() {
  console.log('\n⏱️  Testing Response Performance...');

  try {
    const startTime = Date.now();
    const response = await makeRequest(MEDIA_SERVICE_URL + '/api/media');
    const duration = Date.now() - startTime;

    if (response.status === 200) {
      if (duration < 2000) {
        logResult('Response time', 'PASS', `${duration}ms (excellent)`);
      } else if (duration < 5000) {
        logResult('Response time', 'PASS', `${duration}ms (acceptable)`);
      } else {
        logResult('Response time', 'WARN', `${duration}ms (slow)`);
      }
    } else {
      logResult('Performance test', 'FAIL', `Service returned ${response.status}`);
    }
  } catch (error) {
    logResult('Performance test', 'FAIL', error.message);
  }
}

// Test 6: Environment Configuration
async function testEnvironmentConfiguration() {
  console.log('\n⚙️  Testing Environment Configuration...');

  // Check environment variables
  if (process.env.NEXT_PUBLIC_MEDIA_SERVICE_URL) {
    logResult('Media service URL configured', 'PASS', process.env.NEXT_PUBLIC_MEDIA_SERVICE_URL);
  } else {
    logResult('Media service URL configured', 'WARN', 'Using default URL');
  }

  // Validate URL format
  try {
    new URL(MEDIA_SERVICE_URL);
    logResult('URL format validation', 'PASS', 'Valid URL format');
  } catch (error) {
    logResult('URL format validation', 'FAIL', 'Invalid URL format');
  }

  // Check if URL is accessible
  try {
    const urlObj = new URL(MEDIA_SERVICE_URL);
    if (urlObj.hostname === 'localhost' || urlObj.hostname === '127.0.0.1') {
      logResult('Service location', 'WARN', 'Using localhost (development only)');
    } else {
      logResult('Service location', 'PASS', 'Using external service');
    }
  } catch (error) {
    logResult('Service location check', 'FAIL', error.message);
  }
}

// Main validation function
async function runValidation() {
  console.log('🚀 Starting Media Service Validation...\n');

  const startTime = Date.now();

  // Run all tests
  await testServiceAccessibility();
  await testMediaEndpoint();
  await testCorsConfiguration();
  await testErrorHandling();
  await testResponsePerformance();
  await testEnvironmentConfiguration();

  const duration = Date.now() - startTime;

  // Print summary
  console.log('\n' + '='.repeat(60));
  console.log('📊 VALIDATION SUMMARY');
  console.log('='.repeat(60));
  console.log(`✅ Passed: ${results.passed}`);
  console.log(`⚠️  Warnings: ${results.warnings}`);
  console.log(`❌ Failed: ${results.failed}`);
  console.log(`⏱️  Duration: ${duration}ms`);

  if (results.issues.length > 0) {
    console.log('\n🚨 CRITICAL ISSUES:');
    results.issues.forEach((issue, index) => {
      console.log(`${index + 1}. ${issue}`);
    });
  }

  // Overall assessment
  console.log('\n🎯 DEPLOYMENT READINESS:');
  if (results.failed === 0) {
    console.log('✅ READY FOR PRODUCTION - All critical tests passed');
    console.log('- Media service is accessible and functional');
    console.log('- API endpoints respond correctly');
    console.log('- Error handling works as expected');
    console.log('- Performance is acceptable');

    if (results.warnings > 0) {
      console.log('\n⚠️  Minor warnings detected - review but not blocking');
    }
  } else {
    console.log('❌ NOT READY - Critical issues must be resolved');
    console.log('- Fix the issues listed above');
    console.log('- Re-run validation after fixes');
    console.log('- Do not proceed with deployment');
  }

  console.log('\n📋 NEXT STEPS:');
  if (results.failed === 0) {
    console.log('1. ✅ Deploy unified media service changes');
    console.log('2. ✅ Run integration tests with actual components');
    console.log('3. ✅ Monitor for 24 hours');
    console.log('4. ✅ Gather team feedback');
    console.log('5. ✅ Proceed with next service migration if all good');
  } else {
    console.log('1. 🔧 Fix critical issues identified above');
    console.log('2. 🧪 Re-run this validation script');
    console.log('3. 📝 Update configuration if needed');
    console.log('4. 🔄 Repeat until all tests pass');
  }

  return results.failed === 0;
}

// Run validation if called directly
if (require.main === module) {
  runValidation().then(success => {
    process.exit(success ? 0 : 1);
  }).catch(error => {
    console.error('\n💥 Validation failed:', error);
    process.exit(1);
  });
}

module.exports = { runValidation };
