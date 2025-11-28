const API_CONFIG = {
  BASE_URL: 'http://139.59.165.92:5000/api',
  API_KEY: 'your_api_key_here', // Use the unified API key
  
  ENDPOINTS: {
    PRODUCTS: '/products',
    OUTLETS: '/outlets',
    EVENTS: '/events',
    CONTENT: '/content', // Changed from NEWS to CONTENT
    SURVEYS: '/surveys',
    NEWSLETTERS: '/newsletters', // Changed from CAMPAIGNS to NEWSLETTERS
    USERS: '/users'
  }
};

// API Headers
const getApiHeaders = () => ({
  'X-API-Key': API_CONFIG.API_KEY,
  'Content-Type': 'application/json',
  'Accept': 'application/json',
});

// Generic API request
async function apiRequest(endpoint, options = {}) {
  try {
    const url = `${API_CONFIG.BASE_URL}${endpoint}`;
    
    const response = await fetch(url, {
      ...options,
      headers: {
        ...getApiHeaders(),
        ...options.headers,
      },
    });

    const responseText = await response.text();
    console.log(`🌐 API Response [${response.status}]:`, responseText.substring(0, 200));

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status} ${response.statusText}`);
    }

    return JSON.parse(responseText);
  } catch (error) {
    console.error(`❌ API Error [${endpoint}]:`, error.message);
    return null;
  }
}

// Test data templates
const testData = {
  product: {
    name: "Test Organic Fertilizer",
    description: "High-quality organic fertilizer for sustainable farming",
    category: "Fertilizers",
    price: 25.99,
    certification_status: "Pending",
    manufacturer: "BioVision Test Farm",
    image_url: "https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=400"
  },
  
  outlet: {
    name: "Test Agricultural Store",
    location: "Test County, Kenya",
    county: "Test County",
    contact_person: "John Test",
    phone: "+254700123456",
    email: "test@biovision.com",
    address: "123 Test Street, Test Town",
    status: "Active"
  },
  
  event: {
    title: "Test Farm Training Workshop",
    description: "Educational workshop on modern farming techniques",
    location: "Test Training Center",
    date: "2024-12-15T10:00:00Z",
    status: "Upcoming",
    category: "Training",
    max_participants: 50
  },
  
  content: { // Changed from news to content
    title: "Test Content Article",
    content: "This is a test content article about sustainable agriculture practices.",
    category: "Agriculture",
    status: "Published",
    author: "BioVision Admin",
    tags: ["test", "agriculture", "sustainability"]
  },
  
  survey: {
    title: "Test Farmer Feedback Survey",
    description: "Survey to collect feedback from farmers about our products",
    status: "Active",
    questions: [
      {
        question: "How satisfied are you with our products?",
        type: "rating",
        required: true
      },
      {
        question: "What improvements would you suggest?",
        type: "text",
        required: false
      }
    ]
  },
  
  newsletter: { // Changed from campaign to newsletter
    title: "Test Newsletter",
    subject: "Latest Updates from BioVision",
    content: "This is a test newsletter campaign with important updates.",
    status: "Draft",
    scheduledAt: "2024-12-20T10:00:00Z" // Changed scheduled_date to scheduledAt
  }
};

// Test functions
async function testGetOperations() {
  console.log('\n📖 Testing GET Operations...');
  
  const endpoints = [
    { name: 'Products', endpoint: API_CONFIG.ENDPOINTS.PRODUCTS },
    { name: 'Outlets', endpoint: API_CONFIG.ENDPOINTS.OUTLETS },
    { name: 'Events', endpoint: API_CONFIG.ENDPOINTS.EVENTS },
    { name: 'Content', endpoint: API_CONFIG.ENDPOINTS.CONTENT }, // Changed from News to Content
    { name: 'Surveys', endpoint: API_CONFIG.ENDPOINTS.SURVEYS },
    { name: 'Newsletters', endpoint: API_CONFIG.ENDPOINTS.NEWSLETTERS } // Changed from Campaigns to Newsletters
  ];
  
  for (const { name, endpoint } of endpoints) {
    console.log(`\n🔍 Testing GET ${name}...`);
    const result = await apiRequest(endpoint);
    if (result) {
      console.log(`✅ ${name}: Retrieved ${Array.isArray(result.data || result) ? (result.data || result).length : 'N/A'} items`);
    } else {
      console.log(`❌ ${name}: Failed to retrieve data`);
    }
  }
}

async function testPostOperations() {
  console.log('\n📝 Testing POST Operations...');
  
  const operations = [
    { name: 'Product', endpoint: API_CONFIG.ENDPOINTS.PRODUCTS, data: testData.product },
    { name: 'Outlet', endpoint: API_CONFIG.ENDPOINTS.OUTLETS, data: testData.outlet },
    { name: 'Event', endpoint: API_CONFIG.ENDPOINTS.EVENTS, data: testData.event },
    { name: 'Content', endpoint: API_CONFIG.ENDPOINTS.CONTENT, data: testData.content }, // Changed from News to Content
    { name: 'Survey', endpoint: API_CONFIG.ENDPOINTS.SURVEYS, data: testData.survey },
    { name: 'Newsletter', endpoint: API_CONFIG.ENDPOINTS.NEWSLETTERS, data: testData.newsletter } // Changed from Campaign to Newsletter
  ];
  
  const createdItems = {};
  
  for (const { name, endpoint, data } of operations) {
    console.log(`\n➕ Testing CREATE ${name}...`);
    const result = await apiRequest(endpoint, {
      method: 'POST',
      body: JSON.stringify(data)
    });
    
    if (result && result.data) {
      console.log(`✅ ${name}: Created successfully with ID: ${result.data.id || result.data._id || 'Unknown'}`);
      createdItems[name.toLowerCase()] = result.data;
    } else {
      console.log(`❌ ${name}: Failed to create`);
    }
  }
  
  return createdItems;
}

async function testPutOperations(createdItems) {
  console.log('\n✏️  Testing PATCH Operations...'); // Changed from PUT to PATCH
  
  const updates = {
    product: { ...testData.product, name: "Updated Test Organic Fertilizer", price: 29.99 },
    outlet: { ...testData.outlet, name: "Updated Test Agricultural Store", status: "Featured" },
    event: { ...testData.event, title: "Updated Test Farm Training Workshop", max_participants: 75 },
    content: { ...testData.content, title: "Updated Test Content Article", status: "Published" }, // Changed from news to content
    survey: { ...testData.survey, title: "Updated Test Farmer Feedback Survey", status: "Active" },
    newsletter: { ...testData.newsletter, title: "Updated Test Newsletter Campaign", status: "Scheduled" } // Changed from campaign to newsletter
  };
  
  for (const [type, updateData] of Object.entries(updates)) {
    if (createdItems[type]) {
      const id = createdItems[type].id || createdItems[type]._id;
      const endpoint = getEndpointForType(type);
      
      console.log(`\n📝 Testing PATCH ${type}...`); // Changed from PUT to PATCH
      const result = await apiRequest(`${endpoint}/${id}`, {
        method: 'PATCH', // Changed from PUT to PATCH
        body: JSON.stringify(updateData)
      });
      
      if (result) {
        console.log(`✅ ${type}: Updated successfully`);
      } else {
        console.log(`❌ ${type}: Failed to update`);
      }
    }
  }
}

async function testDeleteOperations(createdItems) {
  console.log('\n🗑️  Testing DELETE Operations...');
  
  for (const [type, item] of Object.entries(createdItems)) {
    if (item) {
      const id = item.id || item._id;
      const endpoint = getEndpointForType(type);
      
      console.log(`\n🗑️  Testing DELETE ${type}...`);
      const result = await apiRequest(`${endpoint}/${id}`, {
        method: 'DELETE'
      });
      
      if (result !== null) {
        console.log(`✅ ${type}: Deleted successfully`);
      } else {
        console.log(`❌ ${type}: Failed to delete`);
      }
    }
  }
}

function getEndpointForType(type) {
  const endpoints = {
    product: API_CONFIG.ENDPOINTS.PRODUCTS,
    outlet: API_CONFIG.ENDPOINTS.OUTLETS,
    event: API_CONFIG.ENDPOINTS.EVENTS,
    content: API_CONFIG.ENDPOINTS.CONTENT, // Changed from news to content
    survey: API_CONFIG.ENDPOINTS.SURVEYS,
    newsletter: API_CONFIG.ENDPOINTS.NEWSLETTERS // Changed from campaign to newsletter
  };
  
  return endpoints[type];
}

// Main test execution
async function runAllTests() {
  console.log('🧪 BioVision API CRUD Testing Suite');
  console.log('====================================');
  console.log(`🌐 Testing API: ${API_CONFIG.BASE_URL}`);
  console.log(`🔑 Using API Key: ${API_CONFIG.API_KEY.substring(0, 20)}...`);
  
  try {
    // Test GET operations
    await testGetOperations();
    
    // Test POST operations and collect created items
    const createdItems = await testPostOperations();
    
    // Wait a moment before testing updates
    console.log('\n⏳ Waiting 2 seconds before testing updates...');
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Test PUT operations
    await testPutOperations(createdItems);
    
    // Wait a moment before testing deletes
    console.log('\n⏳ Waiting 2 seconds before testing deletes...');
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Test DELETE operations
    await testDeleteOperations(createdItems);
    
    console.log('\n🎉 API CRUD Testing Complete!');
    console.log('====================================');
    
  } catch (error) {
    console.error('💥 Test execution failed:', error);
  }
}

// Run the tests
if (require.main === module) {
  runAllTests();
}

module.exports = { runAllTests, testData, API_CONFIG };