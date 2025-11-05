#!/usr/bin/env node

const USER_SERVICE_BASE_URL = 'http://139.59.165.92:3010';
const API_KEY = 'GoIKIens0dvNZeO4BytW1yjBiX9Z9K5e4Jag8SYqtA9uTVrr4YR/U7o/+IlsttifMbqfeZcdqvKWmPaksdxwPQ==';

// Helper function to make API requests
async function apiRequest(endpoint, options = {}) {
  try {
    const url = `${USER_SERVICE_BASE_URL}${endpoint}`;
    console.log(`Making request to: ${url}`);

    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'x-api-key': API_KEY,
        'API-Key': API_KEY,
        'Authorization': `Bearer ${API_KEY}`,
        ...options.headers,
      },
      timeout: 15000,
    });

    const responseText = await response.text();
    let data;
    
    try {
      data = JSON.parse(responseText);
    } catch {
      data = { raw: responseText };
    }

    console.log(`Response ${response.status}:`, data);
    
    return {
      ok: response.ok,
      status: response.status,
      data
    };
  } catch (error) {
    console.error('Request failed:', error.message);
    return {
      ok: false,
      status: 0,
      data: { error: error.message }
    };
  }
}

// Test users to create
const testUsers = [
  {
    email: 'bekamdo@gmail.com',
    password: 'password123',
    first_name: 'Beka',
    last_name: 'Mdo',
    phone_number: '+1234567890',
    country_code: 'US',
    role_id: '550e8400-e29b-41d4-a716-446655440000'
  },
  {
    email: 'admin@biovision.com',
    password: 'admin123',
    first_name: 'Admin',
    last_name: 'User',
    phone_number: '+1234567891',
    country_code: 'US',
    role_id: '550e8400-e29b-41d4-a716-446655440000'
  },
  {
    email: 'test@biovision.com',
    password: 'test123',
    first_name: 'Test',
    last_name: 'User',
    phone_number: '+1234567892',
    country_code: 'US',
    role_id: '550e8400-e29b-41d4-a716-446655440000'
  }
];

async function createUser(userData) {
  console.log(`\n🔄 Creating user: ${userData.email}`);
  
  const result = await apiRequest('/api/userservice/v1/auth/signup', {
    method: 'POST',
    body: JSON.stringify(userData)
  });

  if (result.ok) {
    console.log('✅ User created successfully');
    return true;
  } else if (result.data.message && result.data.message.includes('already exists')) {
    console.log('⚠️  User already exists');
    return true; // Consider this success since user exists
  } else {
    console.log('❌ Failed to create user:', result.data);
    return false;
  }
}

async function testSignin(email, password) {
  console.log(`\n🔐 Testing signin for: ${email}`);
  
  const signinData = {
    email,
    password,
    login_type: 'email'
  };

  const result = await apiRequest('/api/userservice/v1/auth/signin', {
    method: 'POST',
    body: JSON.stringify(signinData)
  });

  if (result.ok && result.data.tokens) {
    console.log('✅ Signin successful');
    console.log('User ID:', result.data.user?.id);
    console.log('User Email:', result.data.user?.email);
    console.log('Access Token:', result.data.tokens?.access_token ? '✅ Present' : '❌ Missing');
    return true;
  } else {
    console.log('❌ Signin failed:', result.data);
    return false;
  }
}

async function checkHealth() {
  console.log('🏥 Checking User Service health...');
  
  const result = await apiRequest('/api/userservice/v1/health/check');
  
  if (result.ok) {
    console.log('✅ User Service is healthy');
    return true;
  } else {
    console.log('❌ User Service health check failed');
    return false;
  }
}

async function main() {
  console.log('🚀 BioVision User Service Setup\n');
  
  // Check service health
  const isHealthy = await checkHealth();
  if (!isHealthy) {
    console.log('❌ Cannot proceed - User Service is not healthy');
    process.exit(1);
  }

  console.log('\n📝 Creating test users...');
  
  // Create users
  const createdUsers = [];
  for (const user of testUsers) {
    const success = await createUser(user);
    if (success) {
      createdUsers.push(user);
    }
  }

  console.log('\n🔐 Testing authentication...');
  
  // Test signin for created users
  let successfulSignins = 0;
  for (const user of createdUsers) {
    const success = await testSignin(user.email, user.password);
    if (success) {
      successfulSignins++;
    }
  }

  console.log(`\n📊 Summary:`);
  console.log(`Users created/verified: ${createdUsers.length}/${testUsers.length}`);
  console.log(`Successful signins: ${successfulSignins}/${createdUsers.length}`);

  if (successfulSignins > 0) {
    console.log('\n✅ Setup completed successfully!');
    console.log('\n🎯 You can now login with any of these accounts:');
    createdUsers.forEach(user => {
      console.log(`   Email: ${user.email}`);
      console.log(`   Password: ${user.password}`);
      console.log('');
    });
  } else {
    console.log('\n❌ Setup failed - no working accounts');
    process.exit(1);
  }
}

// Run the setup
main().catch(error => {
  console.error('Setup failed:', error);
  process.exit(1);
});