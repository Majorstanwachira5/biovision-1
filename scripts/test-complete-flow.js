#!/usr/bin/env node

/**
 * Complete Integration Test
 * Tests the entire auth and API flow
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://35.176.76.88:5000';

const apiRequest = async (endpoint, options = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;
  console.log(`📡 ${options.method || 'GET'} ${url}`);

  try {
    const response = await fetch(url, {
      method: options.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        ...options.headers
      },
      body: options.body,
      mode: 'cors',
      credentials: 'omit'
    });

    console.log(`   ↳ Status: ${response.status}`);

    if (!response.ok) {
      const errorText = await response.text();
      return { success: false, error: errorText, status: response.status };
    }

    const data = await response.json();
    return { success: true, data, status: response.status };
  } catch (error) {
    console.error(`   ↳ Error:`, error.message);
    return { success: false, error: error.message };
  }
};

const testAuthFlow = async () => {
  console.log('🔐 Testing Authentication Flow...\n');

  // Test 1: Login
  console.log('1️⃣ Testing Login');
  const loginResult = await apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      email: 'farmer@biovision.com',
      password: 'password123'
    })
  });

  if (!loginResult.success) {
    console.error('❌ Login failed:', loginResult.error);
    return null;
  }

  console.log('✅ Login successful');
  console.log(`   ↳ Token: ${loginResult.data.access_token ? 'Received' : 'Missing'}`);
  console.log(`   ↳ User: ${loginResult.data.user ? 'Received' : 'Missing'}`);
  console.log(`   ↳ Role: ${loginResult.data.user?.role?.id || 'Unknown'}`);
  console.log(`   ↳ Permissions: ${loginResult.data.user?.role?.permissions?.length || 0}`);

  return loginResult.data.access_token;
};

const testAuthenticatedRequests = async (token) => {
  console.log('\n🔒 Testing Authenticated Requests...\n');

  const tests = [
    { name: 'Users List', endpoint: '/users' },
    { name: 'Products List', endpoint: '/products' },
    { name: 'Categories List', endpoint: '/categories' },
    { name: 'Roles List', endpoint: '/roles' },
    { name: 'Stats', endpoint: '/stats' }
  ];

  const results = [];

  for (const test of tests) {
    console.log(`${tests.indexOf(test) + 2}️⃣ Testing ${test.name}`);

    const result = await apiRequest(test.endpoint, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (result.success) {
      console.log('✅ Success');
      const dataLength = Array.isArray(result.data) ? result.data.length : 'N/A';
      console.log(`   ↳ Data: ${dataLength} items`);
      results.push({ test: test.name, status: 'success', data: dataLength });
    } else {
      console.log('❌ Failed');
      console.log(`   ↳ Error: ${result.error}`);
      results.push({ test: test.name, status: 'failed', error: result.error });
    }
  }

  return results;
};

const testCORSHeaders = async () => {
  console.log('\n🌐 Testing CORS Configuration...\n');

  const corsTest = await apiRequest('/', {
    method: 'OPTIONS'
  });

  console.log('7️⃣ Testing CORS Preflight');
  if (corsTest.success || corsTest.status === 204) {
    console.log('✅ CORS preflight successful');
  } else {
    console.log('⚠️ CORS preflight response:', corsTest.status);
  }
};

const generateReport = (authToken, apiResults) => {
  console.log('\n📊 INTEGRATION TEST REPORT');
  console.log('=' .repeat(50));

  console.log('\n🔐 Authentication:');
  console.log(`   Status: ${authToken ? '✅ Working' : '❌ Failed'}`);
  console.log(`   Token: ${authToken ? '✅ Received' : '❌ Missing'}`);

  console.log('\n🔒 API Endpoints:');
  apiResults.forEach(result => {
    const status = result.status === 'success' ? '✅' : '❌';
    console.log(`   ${result.test}: ${status}`);
    if (result.data !== undefined) {
      console.log(`      ↳ Data: ${result.data} items`);
    }
  });

  const successCount = apiResults.filter(r => r.status === 'success').length;
  const totalTests = apiResults.length + 1; // +1 for auth

  console.log('\n📈 Summary:');
  console.log(`   Total Tests: ${totalTests}`);
  console.log(`   Passed: ${authToken ? successCount + 1 : successCount}`);
  console.log(`   Failed: ${authToken ? totalTests - successCount - 1 : totalTests - successCount}`);
  console.log(`   Success Rate: ${Math.round(((authToken ? successCount + 1 : successCount) / totalTests) * 100)}%`);

  if (authToken && successCount === apiResults.length) {
    console.log('\n🎉 ALL TESTS PASSED! Integration is working correctly.');
    console.log('\n✅ Ready for frontend testing:');
    console.log('   1. Start the frontend: npm run dev');
    console.log('   2. Navigate to: http://localhost:3001/auth/signin');
    console.log('   3. Login with: farmer@biovision.com / password123');
    console.log('   4. Access admin panel: http://localhost:3001/admin');
  } else {
    console.log('\n⚠️ Some tests failed. Check the errors above.');
  }
};

const main = async () => {
  console.log('🚀 BioVision CRM Integration Test\n');
  console.log(`🎯 Backend: ${API_BASE_URL}`);
  console.log('=' .repeat(50));

  try {
    // Test authentication
    const token = await testAuthFlow();

    if (!token) {
      console.log('\n❌ Authentication failed. Cannot proceed with API tests.');
      return;
    }

    // Test authenticated requests
    const apiResults = await testAuthenticatedRequests(token);

    // Test CORS
    await testCORSHeaders();

    // Generate report
    generateReport(token, apiResults);

  } catch (error) {
    console.error('\n💥 Test suite failed:', error);
  }
};

// Run the test
if (require.main === module) {
  main();
}

module.exports = { testAuthFlow, testAuthenticatedRequests };
