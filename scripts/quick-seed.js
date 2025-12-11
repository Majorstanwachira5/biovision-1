#!/usr/bin/env node

/**
 * Quick seed script to add sample data with images
 */

const API_BASE_URL = 'http://68.183.45.149:5000';

// Sample image URLs
const PRODUCT_IMAGES = [
  'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1542838132-92c53300491e?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1560472355-536de3962603?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1590779033100-9f60a05a013d?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=400&h=400&fit=crop'
];

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const apiCall = async (endpoint, options = {}) => {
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
      body: options.body ? JSON.stringify(options.body) : undefined,
      mode: 'cors'
    });

    const data = await response.json();

    if (!response.ok) {
      console.error(`❌ ${response.status}:`, data);
      return { success: false, error: data };
    }

    return { success: true, data };
  } catch (error) {
    console.error(`❌ Request failed:`, error.message);
    return { success: false, error: error.message };
  }
};

const main = async () => {
  console.log('🚀 Quick seeding with images...\n');

  // Login
  console.log('🔐 Logging in...');
  const loginResult = await apiCall('/auth/login', {
    method: 'POST',
    body: {
      email: 'admin@biovision.com',
      password: 'Admin@123'
    }
  });

  if (!loginResult.success) {
    console.error('❌ Login failed');
    return;
  }

  const token = loginResult.data.access_token;
  console.log('✅ Login successful\n');

  const authHeaders = { 'Authorization': `Bearer ${token}` };

  // Create categories
  console.log('📂 Creating categories...');
  const categories = [
    { name: 'Vegetables', description: 'Fresh organic vegetables', type: 'product' },
    { name: 'Fruits', description: 'Seasonal fresh fruits', type: 'product' },
    { name: 'Grains', description: 'Organic grains and cereals', type: 'product' }
  ];

  const createdCategories = [];
  for (const category of categories) {
    const result = await apiCall('/categories', {
      method: 'POST',
      headers: authHeaders,
      body: category
    });

    if (result.success) {
      createdCategories.push(result.data);
      console.log(`✅ Created: ${category.name}`);
    }
    await delay(200);
  }

  // Create outlets
  console.log('\n🏪 Creating outlets...');
  const outlets = [
    {
      name: 'Lagos Central Market',
      description: 'Main agricultural market in Lagos',
      address: '123 Market Street, Lagos Island, Lagos',
      city: 'Lagos',
      state: 'Lagos',
      country: 'Nigeria'
    },
    {
      name: 'Abuja Farmers Market',
      description: 'Premium organic produce market',
      address: '456 Wuse II, Abuja',
      city: 'Abuja',
      state: 'FCT',
      country: 'Nigeria'
    }
  ];

  const createdOutlets = [];
  for (const outlet of outlets) {
    const result = await apiCall('/outlets', {
      method: 'POST',
      headers: authHeaders,
      body: outlet
    });

    if (result.success) {
      createdOutlets.push(result.data);
      console.log(`✅ Created: ${outlet.name}`);
    }
    await delay(200);
  }

  // Create products with images
  console.log('\n🥬 Creating products with images...');
  const products = [
    {
      name: 'Organic Roma Tomatoes',
      description: 'Fresh, juicy organic Roma tomatoes perfect for cooking and salads. Grown without pesticides using sustainable farming methods.',
      price: 2500,
      stock: 100,
      categoryId: createdCategories[0]?.id,
      images: PRODUCT_IMAGES.slice(0, 3).map((url, index) => ({
        url: url,
        isDefault: index === 0,
        order: index
      }))
    },
    {
      name: 'Fresh Spinach Leaves',
      description: 'Crisp, dark green spinach leaves packed with nutrients. Perfect for salads, smoothies, and cooking.',
      price: 1800,
      stock: 75,
      categoryId: createdCategories[0]?.id,
      images: PRODUCT_IMAGES.slice(3, 5).map((url, index) => ({
        url: url,
        isDefault: index === 0,
        order: index
      }))
    },
    {
      name: 'Sweet Red Bell Peppers',
      description: 'Vibrant red bell peppers with a sweet, crisp taste. Excellent source of vitamins and antioxidants.',
      price: 3200,
      stock: 50,
      categoryId: createdCategories[0]?.id,
      images: PRODUCT_IMAGES.slice(5, 8).map((url, index) => ({
        url: url,
        isDefault: index === 0,
        order: index
      }))
    },
    {
      name: 'Organic Bananas',
      description: 'Sweet, ripe organic bananas. Perfect for snacking, smoothies, or baking.',
      price: 1500,
      stock: 120,
      categoryId: createdCategories[1]?.id,
      images: [PRODUCT_IMAGES[7]].map((url, index) => ({
        url: url,
        isDefault: index === 0,
        order: index
      }))
    }
  ];

  for (const product of products) {
    const result = await apiCall('/products', {
      method: 'POST',
      headers: authHeaders,
      body: product
    });

    if (result.success) {
      console.log(`✅ Created: ${product.name} with ${product.images.length} images`);
    } else {
      console.log(`⚠️ Failed to create: ${product.name}`);
    }
    await delay(300);
  }

  // Create users
  console.log('\n👥 Creating users...');
  const users = [
    {
      firstName: 'John',
      lastName: 'Farmer',
      email: 'john.farmer@example.com',
      password: 'Password123!',
      role: 'FARMER'
    },
    {
      firstName: 'Sarah',
      lastName: 'Consumer',
      email: 'sarah.consumer@example.com',
      password: 'Password123!',
      role: 'CONSUMER'
    }
  ];

  for (const user of users) {
    const result = await apiCall('/users', {
      method: 'POST',
      headers: authHeaders,
      body: user
    });

    if (result.success) {
      console.log(`✅ Created user: ${user.firstName} ${user.lastName}`);
    }
    await delay(200);
  }

  console.log('\n🎉 Quick seeding completed!');
  console.log('\n✅ Created:');
  console.log(`   📂 ${createdCategories.length} categories`);
  console.log(`   🏪 ${createdOutlets.length} outlets`);
  console.log(`   🥬 ${products.length} products with images`);
  console.log(`   👥 ${users.length} users`);
  console.log('\n🔗 You can now browse the admin panel to see the data!');
};

main().catch(console.error);
