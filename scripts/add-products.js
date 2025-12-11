#!/usr/bin/env node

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
  console.log('🚀 Adding products to fix dashboard...\n');

  // Login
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
  const authHeaders = { 'Authorization': `Bearer ${token}` };

  // Get categories
  const categoriesResult = await apiCall('/categories');
  if (!categoriesResult.success) {
    console.error('❌ Failed to get categories');
    return;
  }

  const categories = categoriesResult.data.data;
  console.log(`✅ Found ${categories.length} categories`);

  // Create products
  const products = [
    {
      name: 'Fresh Organic Tomatoes',
      description: 'Juicy red tomatoes grown organically',
      price: 2500,
      stock: 100,
      categoryId: categories.find(c => c.name === 'Vegetables')?.id
    },
    {
      name: 'Sweet Bananas',
      description: 'Ripe yellow bananas perfect for snacking',
      price: 1500,
      stock: 150,
      categoryId: categories.find(c => c.name === 'Fruits')?.id
    },
    {
      name: 'Brown Rice',
      description: 'Nutritious whole grain brown rice',
      price: 3000,
      stock: 80,
      categoryId: categories.find(c => c.name === 'Grains')?.id
    },
    {
      name: 'Fresh Spinach',
      description: 'Dark green leafy spinach rich in iron',
      price: 1800,
      stock: 60,
      categoryId: categories.find(c => c.name === 'Vegetables')?.id
    }
  ];

  for (const product of products) {
    if (!product.categoryId) {
      console.log(`⚠️ Skipping ${product.name} - no category found`);
      continue;
    }

    const result = await apiCall('/products', {
      method: 'POST',
      headers: authHeaders,
      body: product
    });

    if (result.success) {
      console.log(`✅ Created: ${product.name}`);
    } else {
      console.log(`❌ Failed to create: ${product.name}`, result.error);
    }
  }

  console.log('\n🎉 Products added! Check the dashboard now.');
};

main().catch(console.error);
