#!/usr/bin/env node

/**
 * Create Admin User Script
 * Creates an admin user for testing the CRM
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://35.176.76.88:5000';

const apiRequest = async (endpoint, options = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;
  console.log(`Making request to: ${url}`);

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

    console.log(`Response status: ${response.status}`);

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`API Error [${response.status}]:`, errorText);
      return { success: false, error: errorText };
    }

    const data = await response.json();
    return { success: true, data };
  } catch (error) {
    console.error(`Request failed:`, error.message);
    return { success: false, error: error.message };
  }
};

const createAdmin = async () => {
  console.log('🔧 Creating admin user...');

  const adminData = {
    email: 'admin@biovision.com',
    password: 'Admin@123',
    first_name: 'Admin',
    last_name: 'User',
    role: 'SUPER_ADMIN',
    phone_number: '+254700000000',
    country_code: '+254',
    city: 'Nairobi',
    country: 'Kenya'
  };

  const result = await apiRequest('/auth/register', {
    method: 'POST',
    body: JSON.stringify(adminData)
  });

  if (result.success) {
    console.log('✅ Admin user created successfully');
    console.log('📧 Email:', adminData.email);
    console.log('🔑 Password:', adminData.password);
    return result.data;
  } else {
    console.error('❌ Failed to create admin user:', result.error);
    return null;
  }
};

const testLogin = async () => {
  console.log('🔐 Testing admin login...');

  const result = await apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      email: 'admin@biovision.com',
      password: 'Admin@123'
    })
  });

  if (result.success) {
    console.log('✅ Admin login successful');
    console.log('🎫 Token received:', result.data.access_token ? 'Yes' : 'No');
    console.log('👤 User data:', result.data.user ? 'Yes' : 'No');
    if (result.data.user) {
      console.log('🔰 Role:', result.data.user.role?.id || result.data.user.role);
    }
    return result.data;
  } else {
    console.error('❌ Admin login failed:', result.error);
    return null;
  }
};

const main = async () => {
  console.log('🚀 Starting admin user creation...\n');

  try {
    // Try to login first to see if admin already exists
    const loginResult = await testLogin();

    if (loginResult) {
      console.log('\n✅ Admin user already exists and login works!');
      return;
    }

    console.log('\n📝 Admin user does not exist, creating...');

    // Create admin user
    const createResult = await createAdmin();

    if (createResult) {
      console.log('\n🔄 Testing login with new admin user...');
      await testLogin();
    }

    console.log('\n🎉 Admin setup complete!');
    console.log('\n📋 Login Details:');
    console.log('   Email: admin@biovision.com');
    console.log('   Password: Admin@123');
    console.log('   URL: http://localhost:3001/auth/signin');

  } catch (error) {
    console.error('❌ Setup failed:', error);
  }
};

// Run the script
if (require.main === module) {
  main();
}

module.exports = { createAdmin, testLogin };
