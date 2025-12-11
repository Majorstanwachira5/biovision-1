#!/usr/bin/env node

/**
 * Feature Testing Script
 * Tests all the newly implemented features
 */

const API_BASE_URL = 'http://68.183.45.149:5000';

const apiCall = async (endpoint, options = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;

  try {
    const response = await fetch(url, {
      method: options.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        ...options.headers
      },
      body: options.body ? JSON.stringify(options.body) : undefined,
      mode: 'cors'
    });

    const data = await response.json();
    return { success: response.ok, data, status: response.status };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

const testFeature = async (name, testFn) => {
  console.log(`🧪 Testing ${name}...`);
  try {
    const result = await testFn();
    if (result.success) {
      console.log(`✅ ${name}: PASSED`);
    } else {
      console.log(`❌ ${name}: FAILED - ${result.error || result.data?.message || 'Unknown error'}`);
    }
    return result.success;
  } catch (error) {
    console.log(`❌ ${name}: ERROR - ${error.message}`);
    return false;
  }
};

const main = async () => {
  console.log('🚀 Testing BioVision Features\n');

  // Login first
  const loginResult = await apiCall('/auth/login', {
    method: 'POST',
    body: {
      email: 'admin@biovision.com',
      password: 'Admin@123'
    }
  });

  if (!loginResult.success) {
    console.error('❌ Cannot login - tests aborted');
    return;
  }

  const token = loginResult.data.access_token;
  const authHeaders = { 'Authorization': `Bearer ${token}` };

  console.log('✅ Authentication successful\n');

  let passedTests = 0;
  let totalTests = 0;

  // Test Categories
  totalTests++;
  if (await testFeature('Categories API', async () => {
    return await apiCall('/categories', { headers: authHeaders });
  })) passedTests++;

  // Test Users
  totalTests++;
  if (await testFeature('Users API', async () => {
    return await apiCall('/users', { headers: authHeaders });
  })) passedTests++;

  // Test Products
  totalTests++;
  if (await testFeature('Products API', async () => {
    return await apiCall('/products', { headers: authHeaders });
  })) passedTests++;

  // Test Outlets
  totalTests++;
  if (await testFeature('Outlets API', async () => {
    return await apiCall('/outlets', { headers: authHeaders });
  })) passedTests++;

  // Test Content
  totalTests++;
  if (await testFeature('Content API', async () => {
    return await apiCall('/content', { headers: authHeaders });
  })) passedTests++;

  // Test Events
  totalTests++;
  if (await testFeature('Events API', async () => {
    return await apiCall('/events', { headers: authHeaders });
  })) passedTests++;

  // Test Newsletters
  totalTests++;
  if (await testFeature('Newsletters API', async () => {
    return await apiCall('/newsletters', { headers: authHeaders });
  })) passedTests++;

  // Test Media
  totalTests++;
  if (await testFeature('Media API', async () => {
    return await apiCall('/media', { headers: authHeaders });
  })) passedTests++;

  // Test Stats
  totalTests++;
  if (await testFeature('Stats API', async () => {
    return await apiCall('/stats', { headers: authHeaders });
  })) passedTests++;

  // Test Health Check
  totalTests++;
  if (await testFeature('Health Check', async () => {
    return await apiCall('/');
  })) passedTests++;

  console.log('\n📊 Test Results:');
  console.log(`✅ Passed: ${passedTests}/${totalTests}`);
  console.log(`❌ Failed: ${totalTests - passedTests}/${totalTests}`);
  console.log(`📈 Success Rate: ${Math.round((passedTests / totalTests) * 100)}%`);

  if (passedTests === totalTests) {
    console.log('\n🎉 All tests passed! Your BioVision platform is working correctly.');
  } else {
    console.log('\n⚠️ Some tests failed. Check the backend API implementation.');
  }

  console.log('\n🔗 Available Features:');
  console.log('   📂 Categories Management - /admin/categories');
  console.log('   🛒 Orders Management - /admin/orders');
  console.log('   💝 Wishlist Management - /admin/wishlist');
  console.log('   ⭐ Reviews Management - /admin/reviews');
  console.log('   📦 Inventory Management - /admin/inventory');
  console.log('   👥 Users Management - /admin/users');
  console.log('   🥬 Products Management - /admin/products');
  console.log('   🏪 Outlets Management - /admin/outlets');
  console.log('   📝 Content Management - /admin/content');
  console.log('   📅 Events Management - /admin/events');
  console.log('   📧 Newsletter Management - /admin/newsletters');
  console.log('   📊 Analytics Dashboard - /admin/analytics');
  console.log('   📈 Indicators - /admin/indicators');
};

main().catch(console.error);
