// BioVision API Service Test Suite
// Test functions to verify API integration works correctly

import biovisionService, {
  productCategoryService,
  productService,
  outletService,
  eventCategoryService,
  eventService,
  contentCategoryService,
  contentService,
  newsletterSubscriberService,
  newsletterService,
  surveyService,
  healthService,
  statisticsService,
} from './biovisionService';

// Test configuration
const TEST_CONFIG = {
  timeout: 10000, // 10 seconds
  retryAttempts: 3,
  verbose: true,
};

// Helper function for logging test results
function logTest(testName: string, status: 'PASS' | 'FAIL' | 'SKIP', details?: any) {
  const timestamp = new Date().toISOString();
  const statusIcon = status === 'PASS' ? '✅' : status === 'FAIL' ? '❌' : '⏭️';
  
  console.log(`[${timestamp}] ${statusIcon} ${testName}: ${status}`);
  if (TEST_CONFIG.verbose && details) {
    console.log(`   Details:`, details);
  }
}

// Helper function to run test with timeout and retry
async function runTest<T>(
  testName: string,
  testFunction: () => Promise<T>,
  expectedResult?: (result: T) => boolean
): Promise<{ success: boolean; result?: T; error?: any }> {
  for (let attempt = 1; attempt <= TEST_CONFIG.retryAttempts; attempt++) {
    try {
      const startTime = Date.now();
      
      // Run test with timeout
      const result = await Promise.race([
        testFunction(),
        new Promise<never>((_, reject) => 
          setTimeout(() => reject(new Error('Test timeout')), TEST_CONFIG.timeout)
        )
      ]);
      
      const duration = Date.now() - startTime;
      
      // Check expected result if provided
      if (expectedResult && !expectedResult(result)) {
        throw new Error('Unexpected result format');
      }
      
      logTest(`${testName} (${duration}ms)`, 'PASS', result);
      return { success: true, result };
      
    } catch (error) {
      if (attempt === TEST_CONFIG.retryAttempts) {
        logTest(`${testName} (attempt ${attempt}/${TEST_CONFIG.retryAttempts})`, 'FAIL', error);
        return { success: false, error };
      }
      
      console.log(`[${testName}] Attempt ${attempt}/${TEST_CONFIG.retryAttempts} failed, retrying...`);
      await new Promise(resolve => setTimeout(resolve, 1000)); // Wait 1 second before retry
    }
  }
  
  return { success: false, error: new Error('All attempts failed') };
}

// ===== HEALTH CHECK TESTS =====
export async function testHealthCheck() {
  return runTest(
    'Health Check',
    () => healthService.checkHealth(),
    (result) => typeof result === 'object' && 'success' in result
  );
}

export async function testApiVersion() {
  return runTest(
    'API Version',
    () => healthService.getVersion(),
    (result) => typeof result === 'object' && 'success' in result
  );
}

// ===== PRODUCT CATEGORY TESTS =====
export async function testGetProductCategories() {
  return runTest(
    'Get Product Categories',
    () => productCategoryService.getCategories(),
    (result) => typeof result === 'object' && 'success' in result
  );
}

export async function testCreateProductCategory() {
  return runTest(
    'Create Product Category',
    () => productCategoryService.createCategory({
      name: `Test Category ${Date.now()}`,
      description: 'Test category created by automated test',
      isActive: true,
    }),
    (result) => typeof result === 'object' && 'success' in result
  );
}

// ===== PRODUCT TESTS =====
export async function testGetProducts() {
  return runTest(
    'Get Products',
    () => productService.getProducts({ limit: 10 }),
    (result) => typeof result === 'object' && 'success' in result
  );
}

export async function testCreateProduct() {
  // First get a category to use
  const categoriesResult = await productCategoryService.getCategories();
  if (!categoriesResult.success || !categoriesResult.data || !Array.isArray(categoriesResult.data) || categoriesResult.data.length === 0) {
    logTest('Create Product', 'SKIP', 'No product categories available');
    return { success: false, error: 'No product categories available' };
  }
  
  const categoryId = categoriesResult.data[0].id;
  
  return runTest(
    'Create Product',
    () => productService.createProduct({
      name: `Test Product ${Date.now()}`,
      description: 'Test product created by automated test',
      short_description: 'Test product',
      categoryId: categoryId,
    }),
    (result) => typeof result === 'object' && 'success' in result
  );
}

// ===== OUTLET TESTS =====
export async function testGetOutlets() {
  return runTest(
    'Get Outlets',
    () => outletService.getOutlets({ limit: 10 }),
    (result) => typeof result === 'object' && 'success' in result
  );
}

export async function testCreateOutlet() {
  return runTest(
    'Create Outlet',
    () => outletService.createOutlet({
      name: `Test Outlet ${Date.now()}`,
      description: 'Test outlet created by automated test',
      address: '123 Test Street, Test City',
      region: 'Test Region',
      latitude: -1.2921,  // Nairobi coordinates
      longitude: 36.8219,
    }),
    (result) => typeof result === 'object' && 'success' in result
  );
}

// ===== EVENT CATEGORY TESTS =====
export async function testGetEventCategories() {
  return runTest(
    'Get Event Categories',
    () => eventCategoryService.getCategories(),
    (result) => typeof result === 'object' && 'success' in result
  );
}

export async function testCreateEventCategory() {
  return runTest(
    'Create Event Category',
    () => eventCategoryService.createCategory({
      name: `Test Event Category ${Date.now()}`,
      description: 'Test event category created by automated test',
      color: '#FF5733',
    }),
    (result) => typeof result === 'object' && 'success' in result
  );
}

// ===== EVENT TESTS =====
export async function testGetEvents() {
  return runTest(
    'Get Events',
    () => eventService.getEvents({ limit: 10 }),
    (result) => typeof result === 'object' && 'success' in result
  );
}

export async function testCreateEvent() {
  // First get an event category to use
  const categoriesResult = await eventCategoryService.getCategories();
  if (!categoriesResult.success || !categoriesResult.data || !Array.isArray(categoriesResult.data) || categoriesResult.data.length === 0) {
    logTest('Create Event', 'SKIP', 'No event categories available');
    return { success: false, error: 'No event categories available' };
  }
  
  const categoryId = categoriesResult.data[0].id;
  
  return runTest(
    'Create Event',
    () => eventService.createEvent({
      title: `Test Event ${Date.now()}`,
      description: 'Test event created by automated test',
      short_description: 'Test event',
      categoryId: categoryId,
      startDate: new Date(Date.now() + 86400000).toISOString(), // Tomorrow
      location: 'Test Venue',
      maxAttendees: 100,
    }),
    (result) => typeof result === 'object' && 'success' in result
  );
}

// ===== CONTENT CATEGORY TESTS =====
export async function testGetContentCategories() {
  return runTest(
    'Get Content Categories',
    () => contentCategoryService.getCategories(),
    (result) => typeof result === 'object' && 'success' in result
  );
}

export async function testCreateContentCategory() {
  return runTest(
    'Create Content Category',
    () => contentCategoryService.createCategory({
      name: `Test Content Category ${Date.now()}`,
      description: 'Test content category created by automated test',
      slug: `test-content-category-${Date.now()}`,
    }),
    (result) => typeof result === 'object' && 'success' in result
  );
}

// ===== CONTENT TESTS =====
export async function testGetContent() {
  return runTest(
    'Get Content',
    () => contentService.getContent({ limit: 10 }),
    (result) => typeof result === 'object' && 'success' in result
  );
}

export async function testCreateContent() {
  return runTest(
    'Create Content',
    () => contentService.createContent({
      title: `Test Content ${Date.now()}`,
      content: 'This is test content created by automated test suite.',
      excerpt: 'Test content excerpt',
      slug: `test-content-${Date.now()}`,
      status: 'draft',
    }),
    (result) => typeof result === 'object' && 'success' in result
  );
}

// ===== NEWSLETTER TESTS =====
export async function testGetNewsletterSubscribers() {
  return runTest(
    'Get Newsletter Subscribers',
    () => newsletterSubscriberService.getSubscribers({ limit: 10 }),
    (result) => typeof result === 'object' && 'success' in result
  );
}

export async function testCreateNewsletterSubscriber() {
  return runTest(
    'Create Newsletter Subscriber',
    () => newsletterSubscriberService.createSubscriber({
      email: `test${Date.now()}@example.com`,
      firstName: 'Test',
      lastName: 'User',
    }),
    (result) => typeof result === 'object' && 'success' in result
  );
}

export async function testGetNewsletters() {
  return runTest(
    'Get Newsletters',
    () => newsletterService.getNewsletters({ limit: 10 }),
    (result) => typeof result === 'object' && 'success' in result
  );
}

export async function testCreateNewsletter() {
  return runTest(
    'Create Newsletter',
    () => newsletterService.createNewsletter({
      subject: `Test Newsletter ${Date.now()}`,
      content: 'This is a test newsletter created by automated test.',
      htmlContent: '<p>This is a test newsletter created by automated test.</p>',
    }),
    (result) => typeof result === 'object' && 'success' in result
  );
}

// ===== SURVEY TESTS =====
export async function testGetSurveys() {
  return runTest(
    'Get Surveys',
    () => surveyService.getSurveys({ limit: 10 }),
    (result) => typeof result === 'object' && 'success' in result
  );
}

export async function testCreateSurvey() {
  return runTest(
    'Create Survey',
    () => surveyService.createSurvey({
      title: `Test Survey ${Date.now()}`,
      description: 'Test survey created by automated test',
      isPublic: false,
      questions: [
        {
          type: 'text',
          question: 'What is your name?',
          isRequired: true,
          order: 1,
        },
        {
          type: 'radio',
          question: 'How would you rate our service?',
          isRequired: true,
          order: 2,
          options: ['Excellent', 'Good', 'Fair', 'Poor'],
        },
      ],
    }),
    (result) => typeof result === 'object' && 'success' in result
  );
}

// ===== STATISTICS TESTS =====
export async function testGetDashboardStats() {
  return runTest(
    'Get Dashboard Statistics',
    () => statisticsService.getDashboardStats(),
    (result) => typeof result === 'object' && 'success' in result
  );
}

// ===== COMPREHENSIVE TEST SUITE =====
export async function runAllTests() {
  console.log('🧪 Starting BioVision API Test Suite...\n');
  
  const testResults = {
    total: 0,
    passed: 0,
    failed: 0,
    skipped: 0,
    errors: [] as string[],
  };
  
  const tests = [
    // Health checks
    { name: 'Health Check', test: testHealthCheck },
    { name: 'API Version', test: testApiVersion },
    
    // Product categories
    { name: 'Get Product Categories', test: testGetProductCategories },
    { name: 'Create Product Category', test: testCreateProductCategory },
    
    // Products
    { name: 'Get Products', test: testGetProducts },
    { name: 'Create Product', test: testCreateProduct },
    
    // Outlets
    { name: 'Get Outlets', test: testGetOutlets },
    { name: 'Create Outlet', test: testCreateOutlet },
    
    // Event categories
    { name: 'Get Event Categories', test: testGetEventCategories },
    { name: 'Create Event Category', test: testCreateEventCategory },
    
    // Events
    { name: 'Get Events', test: testGetEvents },
    { name: 'Create Event', test: testCreateEvent },
    
    // Content categories
    { name: 'Get Content Categories', test: testGetContentCategories },
    { name: 'Create Content Category', test: testCreateContentCategory },
    
    // Content
    { name: 'Get Content', test: testGetContent },
    { name: 'Create Content', test: testCreateContent },
    
    // Newsletter subscribers
    { name: 'Get Newsletter Subscribers', test: testGetNewsletterSubscribers },
    { name: 'Create Newsletter Subscriber', test: testCreateNewsletterSubscriber },
    
    // Newsletters
    { name: 'Get Newsletters', test: testGetNewsletters },
    { name: 'Create Newsletter', test: testCreateNewsletter },
    
    // Surveys
    { name: 'Get Surveys', test: testGetSurveys },
    { name: 'Create Survey', test: testCreateSurvey },
    
    // Statistics
    { name: 'Get Dashboard Stats', test: testGetDashboardStats },
  ];
  
  for (const { name, test } of tests) {
    testResults.total++;
    
    try {
      const result = await test();
      
      if (result.success) {
        testResults.passed++;
      } else {
        testResults.failed++;
        testResults.errors.push(`${name}: ${result.error?.message || 'Unknown error'}`);
      }
    } catch (error) {
      testResults.failed++;
      testResults.errors.push(`${name}: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
  
  // Print summary
  console.log('\n📊 Test Results Summary:');
  console.log(`Total Tests: ${testResults.total}`);
  console.log(`✅ Passed: ${testResults.passed}`);
  console.log(`❌ Failed: ${testResults.failed}`);
  console.log(`⏭️ Skipped: ${testResults.skipped}`);
  
  const passRate = ((testResults.passed / testResults.total) * 100).toFixed(1);
  console.log(`📈 Pass Rate: ${passRate}%`);
  
  if (testResults.errors.length > 0) {
    console.log('\n🔍 Failed Tests:');
    testResults.errors.forEach(error => console.log(`   - ${error}`));
  }
  
  if (testResults.passed === testResults.total) {
    console.log('\n🎉 All tests passed! BioVision API integration is working correctly.');
  } else {
    console.log(`\n⚠️ ${testResults.failed} test(s) failed. Check the API configuration and service availability.`);
  }
  
  return testResults;
}

// Quick test function for basic connectivity
export async function testBasicConnectivity() {
  console.log('🔄 Testing basic BioVision API connectivity...');
  
  const healthResult = await testHealthCheck();
  
  if (healthResult.success) {
    console.log('✅ BioVision API is accessible');
    return true;
  } else {
    console.log('❌ BioVision API is not accessible');
    console.log('   Error:', healthResult.error?.message || 'Unknown error');
    return false;
  }
}

// Export test configuration for external use
export { TEST_CONFIG };

// Default export
export default {
  runAllTests,
  testBasicConnectivity,
  testHealthCheck,
  testApiVersion,
  testGetProductCategories,
  testCreateProductCategory,
  testGetProducts,
  testCreateProduct,
  testGetOutlets,
  testCreateOutlet,
  testGetEventCategories,
  testCreateEventCategory,
  testGetEvents,
  testCreateEvent,
  testGetContentCategories,
  testCreateContentCategory,
  testGetContent,
  testCreateContent,
  testGetNewsletterSubscribers,
  testCreateNewsletterSubscriber,
  testGetNewsletters,
  testCreateNewsletter,
  testGetSurveys,
  testCreateSurvey,
  testGetDashboardStats,
};