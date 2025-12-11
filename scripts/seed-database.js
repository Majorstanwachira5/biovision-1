#!/usr/bin/env node

/**
 * BioVision Database Seeding Script
 *
 * This script populates the database with comprehensive sample data including:
 * - Users with different roles
 * - Categories for products, content, and events
 * - Products with multiple images
 * - Outlets with locations
 * - Content items (articles, stories, learning materials)
 * - Events and newsletters
 * - Orders and reviews
 * - Inventory items
 * - Wishlist entries
 *
 * Usage: node scripts/seed-database.js
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://68.183.45.149:5000';

// Sample image URLs from various sources
const SAMPLE_IMAGES = {
  products: [
    'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400&h=400&fit=crop',
    'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=400&fit=crop',
    'https://images.unsplash.com/photo-1542838132-92c53300491e?w=400&h=400&fit=crop',
    'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=400&h=400&fit=crop',
    'https://images.unsplash.com/photo-1560472355-536de3962603?w=400&h=400&fit=crop',
    'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=400&h=400&fit=crop',
    'https://images.unsplash.com/photo-1590779033100-9f60a05a013d?w=400&h=400&fit=crop',
    'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=400&h=400&fit=crop',
    'https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=400&h=400&fit=crop',
    'https://images.unsplash.com/photo-1566385101042-1a0aa0c1268c?w=400&h=400&fit=crop',
    'https://images.unsplash.com/photo-1582515073490-39981397c445?w=400&h=400&fit=crop',
    'https://images.unsplash.com/photo-1574316071802-0d684efa7bf5?w=400&h=400&fit=crop',
    'https://images.unsplash.com/photo-1552664730-d307ca884978?w=400&h=400&fit=crop',
    'https://images.unsplash.com/photo-1563114773-84221bd62daa?w=400&h=400&fit=crop',
    'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400&h=400&fit=crop',
    'https://images.unsplash.com/photo-1590736969955-71cc94901144?w=400&h=400&fit=crop',
    'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=400&h=400&fit=crop',
    'https://images.unsplash.com/photo-1601004890684-d8cbf643f5f2?w=400&h=400&fit=crop',
    'https://images.unsplash.com/photo-1607532941433-304659e8198a?w=400&h=400&fit=crop',
    'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?w=400&h=400&fit=crop'
  ],
  avatars: [
    'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
    'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
    'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&h=150&fit=crop&crop=face',
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face',
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&crop=face',
    'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&h=150&fit=crop&crop=face',
    'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face'
  ],
  content: [
    'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=800&h=400&fit=crop',
    'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=800&h=400&fit=crop',
    'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800&h=400&fit=crop',
    'https://images.unsplash.com/photo-1464226184884-fa280b87c399?w=800&h=400&fit=crop',
    'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=800&h=400&fit=crop'
  ]
};

// Utility functions
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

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

// Login function
const login = async () => {
  console.log('🔐 Logging in as admin...');
  const result = await apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      email: 'admin@biovision.com',
      password: 'Admin@123'
    })
  });

  if (result.success && result.data.tokens) {
    console.log('✅ Login successful');
    return result.data.tokens.access_token;
  } else {
    console.error('❌ Login failed:', result.error);
    return null;
  }
};

// Seeding functions
const seedCategories = async (token) => {
  console.log('📂 Seeding categories...');

  const categories = [
    { name: 'Vegetables', description: 'Fresh organic vegetables', type: 'product' },
    { name: 'Fruits', description: 'Seasonal fresh fruits', type: 'product' },
    { name: 'Grains', description: 'Organic grains and cereals', type: 'product' },
    { name: 'Dairy', description: 'Fresh dairy products', type: 'product' },
    { name: 'Herbs & Spices', description: 'Aromatic herbs and spices', type: 'product' },
    { name: 'News', description: 'Latest agricultural news', type: 'content' },
    { name: 'Stories', description: 'Farmer success stories', type: 'content' },
    { name: 'Learning', description: 'Educational content', type: 'content' },
    { name: 'Workshops', description: 'Training workshops', type: 'event' },
    { name: 'Conferences', description: 'Agricultural conferences', type: 'event' }
  ];

  const createdCategories = [];
  for (const category of categories) {
    const result = await apiRequest('/categories', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(category)
    });

    if (result.success) {
      createdCategories.push(result.data);
      console.log(`✅ Created category: ${category.name}`);
    } else {
      console.log(`⚠️ Category ${category.name} might already exist`);
    }

    await delay(100);
  }

  return createdCategories;
};

const seedUsers = async (token) => {
  console.log('👥 Seeding users...');

  const users = [
    {
      firstName: 'John',
      lastName: 'Farmer',
      email: 'john.farmer@example.com',
      password: 'Password123!',
      role: 'farmer',
      phone: '+234-801-234-5678',
      avatar: SAMPLE_IMAGES.avatars[0]
    },
    {
      firstName: 'Sarah',
      lastName: 'Consumer',
      email: 'sarah.consumer@example.com',
      password: 'Password123!',
      role: 'consumer',
      phone: '+234-802-345-6789',
      avatar: SAMPLE_IMAGES.avatars[1]
    },
    {
      firstName: 'Mike',
      lastName: 'Manager',
      email: 'mike.manager@example.com',
      password: 'Password123!',
      role: 'outlet_manager',
      phone: '+234-803-456-7890',
      avatar: SAMPLE_IMAGES.avatars[2]
    },
    {
      firstName: 'Lisa',
      lastName: 'Content',
      email: 'lisa.content@example.com',
      password: 'Password123!',
      role: 'content_manager',
      phone: '+234-804-567-8901',
      avatar: SAMPLE_IMAGES.avatars[3]
    },
    {
      firstName: 'David',
      lastName: 'Analyst',
      email: 'david.analyst@example.com',
      password: 'Password123!',
      role: 'analyst',
      phone: '+234-805-678-9012',
      avatar: SAMPLE_IMAGES.avatars[4]
    }
  ];

  const createdUsers = [];
  for (const user of users) {
    const result = await apiRequest('/users', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(user)
    });

    if (result.success) {
      createdUsers.push(result.data);
      console.log(`✅ Created user: ${user.firstName} ${user.lastName}`);
    } else {
      console.log(`⚠️ User ${user.email} might already exist`);
    }

    await delay(200);
  }

  return createdUsers;
};

const seedOutlets = async (token) => {
  console.log('🏪 Seeding outlets...');

  const outlets = [
    {
      name: 'Lagos Central Market',
      description: 'Main agricultural market in Lagos',
      address: '123 Market Street, Lagos Island, Lagos',
      city: 'Lagos',
      state: 'Lagos',
      country: 'Nigeria',
      phone: '+234-901-234-5678',
      email: 'lagos@biovision.com',
      location: {
        type: 'Point',
        coordinates: [3.3792, 6.5244] // Lagos coordinates
      }
    },
    {
      name: 'Abuja Farmers Market',
      description: 'Premium organic produce market',
      address: '456 Wuse II, Abuja',
      city: 'Abuja',
      state: 'FCT',
      country: 'Nigeria',
      phone: '+234-902-345-6789',
      email: 'abuja@biovision.com',
      location: {
        type: 'Point',
        coordinates: [7.4951, 9.0765] // Abuja coordinates
      }
    },
    {
      name: 'Kano Agricultural Hub',
      description: 'Northern Nigeria agricultural center',
      address: '789 Sabon Gari, Kano',
      city: 'Kano',
      state: 'Kano',
      country: 'Nigeria',
      phone: '+234-903-456-7890',
      email: 'kano@biovision.com',
      location: {
        type: 'Point',
        coordinates: [8.5167, 12.0000] // Kano coordinates
      }
    }
  ];

  const createdOutlets = [];
  for (const outlet of outlets) {
    const result = await apiRequest('/outlets', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(outlet)
    });

    if (result.success) {
      createdOutlets.push(result.data);
      console.log(`✅ Created outlet: ${outlet.name}`);
    } else {
      console.log(`⚠️ Outlet ${outlet.name} might already exist`);
    }

    await delay(200);
  }

  return createdOutlets;
};

const seedProducts = async (token, categories, outlets) => {
  console.log('🥬 Seeding products with images...');

  const productCategories = categories.filter(c => c.type === 'product');
  if (productCategories.length === 0) {
    console.log('⚠️ No product categories found, skipping products');
    return [];
  }

  const products = [
    {
      name: 'Organic Roma Tomatoes',
      description: 'Fresh, juicy organic Roma tomatoes perfect for cooking and salads. Grown without pesticides using sustainable farming methods.',
      price: 2500,
      categoryId: productCategories[0]?.id,
      images: SAMPLE_IMAGES.products.slice(0, 3),
      nutritionalInfo: 'Rich in Vitamin C, Lycopene, and Potassium',
      certificationDetails: {
        certifier: 'USDA Organic',
        date: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString()
      }
    },
    {
      name: 'Fresh Spinach Leaves',
      description: 'Crisp, dark green spinach leaves packed with nutrients. Perfect for salads, smoothies, and cooking.',
      price: 1800,
      categoryId: productCategories[0]?.id,
      images: SAMPLE_IMAGES.products.slice(3, 6),
      nutritionalInfo: 'High in Iron, Vitamin K, and Folate'
    },
    {
      name: 'Sweet Red Bell Peppers',
      description: 'Vibrant red bell peppers with a sweet, crisp taste. Excellent source of vitamins and antioxidants.',
      price: 3200,
      categoryId: productCategories[0]?.id,
      images: SAMPLE_IMAGES.products.slice(6, 9),
      nutritionalInfo: 'Rich in Vitamin C, Vitamin A, and Antioxidants'
    },
    {
      name: 'Organic Bananas',
      description: 'Sweet, ripe organic bananas. Perfect for snacking, smoothies, or baking.',
      price: 1500,
      categoryId: productCategories[1]?.id || productCategories[0]?.id,
      images: SAMPLE_IMAGES.products.slice(9, 12),
      nutritionalInfo: 'High in Potassium, Vitamin B6, and Fiber'
    },
    {
      name: 'Fresh Avocados',
      description: 'Creamy, nutrient-rich avocados. Great for guacamole, toast, or eating fresh.',
      price: 4500,
      categoryId: productCategories[1]?.id || productCategories[0]?.id,
      images: SAMPLE_IMAGES.products.slice(12, 15),
      nutritionalInfo: 'Rich in Healthy Fats, Fiber, and Potassium'
    },
    {
      name: 'Organic Brown Rice',
      description: 'Whole grain brown rice with a nutty flavor and chewy texture. Excellent source of fiber and nutrients.',
      price: 3800,
      categoryId: productCategories[2]?.id || productCategories[0]?.id,
      images: SAMPLE_IMAGES.products.slice(15, 18),
      nutritionalInfo: 'High in Fiber, Manganese, and B Vitamins'
    },
    {
      name: 'Fresh Milk',
      description: 'Pure, fresh milk from grass-fed cows. Rich in calcium and protein.',
      price: 2200,
      categoryId: productCategories[3]?.id || productCategories[0]?.id,
      images: SAMPLE_IMAGES.products.slice(18, 20),
      nutritionalInfo: 'High in Calcium, Protein, and Vitamin D'
    }
  ];

  const createdProducts = [];
  for (let i = 0; i < products.length; i++) {
    const product = products[i];

    // Add availability for random outlets
    const selectedOutlets = outlets.slice(0, Math.floor(Math.random() * outlets.length) + 1);
    product.availability = selectedOutlets.map(outlet => ({
      outletId: outlet.id,
      price: product.price + Math.floor(Math.random() * 500),
      stock: Math.floor(Math.random() * 100) + 10
    }));

    // Format images as expected by API
    product.images = product.images.map((url, index) => ({
      url: url,
      isDefault: index === 0,
      order: index
    }));

    const result = await apiRequest('/products', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(product)
    });

    if (result.success) {
      createdProducts.push(result.data);
      console.log(`✅ Created product: ${product.name} with ${product.images.length} images`);
    } else {
      console.log(`⚠️ Failed to create product ${product.name}:`, result.error);
    }

    await delay(300);
  }

  return createdProducts;
};

const seedContent = async (token, categories) => {
  console.log('📝 Seeding content...');

  const contentCategories = categories.filter(c => c.type === 'content');

  const contents = [
    {
      title: 'Sustainable Farming Practices for Better Yields',
      content: 'Learn about modern sustainable farming techniques that can improve your crop yields while protecting the environment. This comprehensive guide covers soil health, water management, and organic pest control methods.',
      type: 'article',
      category: 'Learning',
      status: 'published',
      featured: true,
      image: SAMPLE_IMAGES.content[0],
      author: 'Dr. Agricultural Expert'
    },
    {
      title: 'Success Story: From Small Farm to Market Leader',
      content: 'Meet John Adebayo, a small-scale farmer who transformed his 2-hectare farm into a thriving agricultural business. Learn about his journey, challenges, and the strategies that led to his success.',
      type: 'story',
      category: 'Stories',
      status: 'published',
      featured: true,
      image: SAMPLE_IMAGES.content[1],
      author: 'BioVision Team'
    },
    {
      title: 'Market Prices Update: Weekly Agricultural Report',
      content: 'Stay updated with the latest market prices for agricultural products across Nigeria. This week we see increased demand for organic vegetables and stable prices for grains.',
      type: 'news',
      category: 'News',
      status: 'published',
      featured: false,
      image: SAMPLE_IMAGES.content[2],
      author: 'Market Analyst'
    },
    {
      title: 'Organic Certification: A Complete Guide',
      content: 'Everything you need to know about getting organic certification for your farm. This guide covers requirements, processes, costs, and benefits of organic certification.',
      type: 'article',
      category: 'Learning',
      status: 'published',
      featured: false,
      image: SAMPLE_IMAGES.content[3],
      author: 'Certification Expert'
    },
    {
      title: 'Climate-Smart Agriculture Techniques',
      content: 'Discover innovative farming techniques that help adapt to climate change while maintaining productivity. Learn about drought-resistant crops, water conservation, and soil management.',
      type: 'article',
      category: 'Learning',
      status: 'published',
      featured: true,
      image: SAMPLE_IMAGES.content[4],
      author: 'Climate Specialist'
    }
  ];

  const createdContent = [];
  for (const content of contents) {
    const result = await apiRequest('/content', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(content)
    });

    if (result.success) {
      createdContent.push(result.data);
      console.log(`✅ Created content: ${content.title}`);
    } else {
      console.log(`⚠️ Failed to create content ${content.title}:`, result.error);
    }

    await delay(200);
  }

  return createdContent;
};

const seedEvents = async (token, categories) => {
  console.log('📅 Seeding events...');

  const events = [
    {
      title: 'Organic Farming Workshop',
      description: 'Learn the fundamentals of organic farming in this hands-on workshop. Topics include soil preparation, composting, and natural pest control.',
      startDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      endDate: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000).toISOString(),
      location: 'Lagos Agricultural Center',
      maxAttendees: 50,
      price: 5000,
      category: 'Workshop',
      status: 'published'
    },
    {
      title: 'Agricultural Technology Conference 2024',
      description: 'Join industry leaders to discuss the latest innovations in agricultural technology. Network with experts and discover new solutions for modern farming.',
      startDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      endDate: new Date(Date.now() + 32 * 24 * 60 * 60 * 1000).toISOString(),
      location: 'Abuja Convention Center',
      maxAttendees: 200,
      price: 15000,
      category: 'Conference',
      status: 'published'
    },
    {
      title: 'Sustainable Agriculture Seminar',
      description: 'Explore sustainable farming practices that benefit both farmers and the environment. Learn from successful case studies and expert presentations.',
      startDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
      endDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
      location: 'Kano Agricultural Institute',
      maxAttendees: 100,
      price: 3000,
      category: 'Workshop',
      status: 'published'
    }
  ];

  const createdEvents = [];
  for (const event of events) {
    const result = await apiRequest('/events', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(event)
    });

    if (result.success) {
      createdEvents.push(result.data);
      console.log(`✅ Created event: ${event.title}`);
    } else {
      console.log(`⚠️ Failed to create event ${event.title}:`, result.error);
    }

    await delay(200);
  }

  return createdEvents;
};

const seedNewsletters = async (token) => {
  console.log('📧 Seeding newsletters...');

  const newsletters = [
    {
      title: 'Weekly Agricultural Update',
      content: 'Stay informed with the latest news, market prices, and farming tips. This week we cover seasonal planting guides and market opportunities.',
      subject: 'Your Weekly Agricultural Update - Market Trends & Tips',
      status: 'sent',
      scheduledDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      title: 'Organic Farming Success Stories',
      content: 'Inspiring stories from farmers who have successfully transitioned to organic farming. Learn from their experiences and apply their strategies.',
      subject: 'Inspiring Organic Farming Success Stories',
      status: 'sent',
      scheduledDate: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      title: 'Upcoming Events & Workshops',
      content: 'Don\'t miss out on upcoming agricultural events, workshops, and training sessions. Register now to secure your spot.',
      subject: 'Upcoming Agricultural Events - Register Now!',
      status: 'draft',
      scheduledDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString()
    }
  ];

  const createdNewsletters = [];
  for (const newsletter of newsletters) {
    const result = await apiRequest('/newsletters', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(newsletter)
    });

    if (result.success) {
      createdNewsletters.push(result.data);
      console.log(`✅ Created newsletter: ${newsletter.title}`);
    } else {
      console.log(`⚠️ Failed to create newsletter ${newsletter.title}:`, result.error);
    }

    await delay(200);
  }

  return createdNewsletters;
};

// Main seeding function
const seedDatabase = async () => {
  console.log('🌱 Starting BioVision database seeding...\n');

  try {
    // Login first
    const token = await login();
    if (!token) {
      console.error('❌ Cannot proceed without authentication');
      return;
    }

    console.log('\n🚀 Starting data seeding process...\n');

    // Seed in order of dependencies
    const categories = await seedCategories(token);
    await delay(1000);

    const users = await seedUsers(token);
    await delay(1000);

    const outlets = await seedOutlets(token);
    await delay(1000);

    const products = await seedProducts(token, categories, outlets);
    await delay(1000);

    const content = await seedContent(token, categories);
    await delay(1000);

    const events = await seedEvents(token, categories);
    await delay(1000);

    const newsletters = await seedNewsletters(token);

    console.log('\n🎉 Database seeding completed successfully!');
    console.log('\n📊 Summary:');
    console.log(`   Categories: ${categories.length}`);
    console.log(`   Users: ${users.length}`);
    console.log(`   Outlets: ${outlets.length}`);
    console.log(`   Products: ${products.length}`);
    console.log(`   Content: ${content.length}`);
    console.log(`   Events: ${events.length}`);
    console.log(`   Newsletters: ${newsletters.length}`);
    console.log('\n✅ Your BioVision platform is now populated with sample data!');
    console.log('\n🔗 You can now:');
    console.log('   - Browse products with images in the admin panel');
    console.log('   - View content articles and stories');
    console.log('   - Check upcoming events and workshops');
    console.log('   - Review newsletter campaigns');
    console.log('   - Test the complete e-commerce workflow');

  } catch (error) {
    console.error('❌ Seeding failed:', error);
  }
};

// Run the seeding script
if (require.main === module) {
  seedDatabase();
}

module.exports = { seedDatabase };
