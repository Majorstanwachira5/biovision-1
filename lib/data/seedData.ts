// Centralized seed data for admin dashboard
export interface User {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin' | 'moderator';
  status: 'active' | 'inactive' | 'suspended';
  joinDate: string;
  lastActive: string;
  avatar?: string;
  location: string;
  surveys_completed: number;
  events_attended: number;
}

export interface Outlet {
  id: string;
  name: string;
  location: string;
  type: 'restaurant' | 'cafe' | 'retail' | 'service';
  status: 'active' | 'inactive' | 'pending';
  manager: string;
  contact: string;
  rating: number;
  surveys_count: number;
  created_date: string;
}

export interface Survey {
  id: string;
  title: string;
  description: string;
  outlet_id: string;
  outlet_name: string;
  status: 'draft' | 'active' | 'completed' | 'archived';
  participants: number;
  responses: number;
  created_date: string;
  end_date: string;
  questions: number;
  type: 'feedback' | 'rating' | 'poll' | 'research';
}

export interface Event {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  location: string;
  outlet_id: string;
  outlet_name: string;
  status: 'draft' | 'published' | 'ongoing' | 'completed' | 'cancelled';
  attendees: number;
  max_capacity: number;
  created_by: string;
  created_date: string;
  category: 'workshop' | 'seminar' | 'networking' | 'training' | 'social';
}

export interface Newsletter {
  id: string;
  title: string;
  subject: string;
  content: string;
  status: 'draft' | 'scheduled' | 'sent';
  recipients: number;
  opens: number;
  clicks: number;
  created_date: string;
  sent_date?: string;
  template: string;
  author: string;
}

export interface Content {
  id: string;
  title: string;
  type: 'article' | 'announcement' | 'guide' | 'faq';
  status: 'draft' | 'published' | 'archived';
  author: string;
  created_date: string;
  updated_date: string;
  views: number;
  category: string;
  tags: string[];
}

export interface Product {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  outlet_id: string;
  outlet_name: string;
  status: 'active' | 'inactive' | 'out_of_stock';
  stock_quantity: number;
  image_url?: string;
  created_date: string;
  updated_date: string;
  rating: number;
  reviews_count: number;
  tags: string[];
}

// Generate realistic seed data
export const generateUsers = (): User[] => {
  const names = [
    'John Smith', 'Sarah Johnson', 'Michael Brown', 'Emily Davis', 'David Wilson',
    'Lisa Anderson', 'Robert Taylor', 'Jennifer Martinez', 'William Garcia', 'Jessica Rodriguez',
    'James Miller', 'Ashley Wilson', 'Christopher Moore', 'Amanda Jackson', 'Matthew Martin',
    'Stephanie Lee', 'Daniel White', 'Michelle Harris', 'Anthony Thompson', 'Kimberly Clark'
  ];
  
  const locations = [
    'New York, NY', 'Los Angeles, CA', 'Chicago, IL', 'Houston, TX', 'Phoenix, AZ',
    'Philadelphia, PA', 'San Antonio, TX', 'San Diego, CA', 'Dallas, TX', 'San Jose, CA',
    'Austin, TX', 'Jacksonville, FL', 'Fort Worth, TX', 'Columbus, OH', 'Charlotte, NC',
    'San Francisco, CA', 'Indianapolis, IN', 'Seattle, WA', 'Denver, CO', 'Boston, MA'
  ];

  return names.map((name, index) => ({
    id: `user_${index + 1}`,
    name,
    email: name.toLowerCase().replace(' ', '.') + '@example.com',
    role: index < 2 ? 'admin' : index < 5 ? 'moderator' : 'user',
    status: index % 10 === 0 ? 'inactive' : index % 15 === 0 ? 'suspended' : 'active',
    joinDate: new Date(2023, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1).toISOString().split('T')[0],
    lastActive: new Date(2024, 11, Math.floor(Math.random() * 30) + 1).toISOString().split('T')[0],
    location: locations[index % locations.length],
    surveys_completed: Math.floor(Math.random() * 25) + 1,
    events_attended: Math.floor(Math.random() * 15) + 1
  }));
};

export const generateOutlets = (): Outlet[] => {
  const outlets = [
    { name: 'Green Leaf Cafe', type: 'cafe', location: 'Downtown Plaza' },
    { name: 'Urban Bistro', type: 'restaurant', location: 'Main Street' },
    { name: 'Tech Hub Store', type: 'retail', location: 'Shopping Center' },
    { name: 'Wellness Spa', type: 'service', location: 'Health District' },
    { name: 'Corner Deli', type: 'restaurant', location: 'Business Park' },
    { name: 'Book Haven', type: 'retail', location: 'University Area' },
    { name: 'Fitness Plus', type: 'service', location: 'Sports Complex' },
    { name: 'Coffee Corner', type: 'cafe', location: 'Office Tower' },
    { name: 'Fresh Market', type: 'retail', location: 'Residential Area' },
    { name: 'Gourmet Kitchen', type: 'restaurant', location: 'Food Court' }
  ];

  const managers = ['Alice Cooper', 'Bob Johnson', 'Carol Smith', 'Dave Wilson', 'Eva Brown', 'Frank Davis', 'Grace Lee', 'Henry Taylor', 'Ivy Martinez', 'Jack Anderson'];

  return outlets.map((outlet, index) => ({
    id: `outlet_${index + 1}`,
    name: outlet.name,
    location: outlet.location,
    type: outlet.type as any,
    status: index % 8 === 0 ? 'inactive' : index % 12 === 0 ? 'pending' : 'active',
    manager: managers[index % managers.length],
    contact: `+1-555-${String(Math.floor(Math.random() * 9000) + 1000)}`,
    rating: Math.round((Math.random() * 2 + 3) * 10) / 10,
    surveys_count: Math.floor(Math.random() * 20) + 5,
    created_date: new Date(2023, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1).toISOString().split('T')[0]
  }));
};

export const generateSurveys = (outlets: Outlet[]): Survey[] => {
  const surveyTitles = [
    'Customer Satisfaction Survey', 'Service Quality Assessment', 'Product Feedback Form',
    'Dining Experience Review', 'Staff Performance Evaluation', 'Facility Cleanliness Survey',
    'Menu Preferences Poll', 'Wait Time Feedback', 'Atmosphere Rating', 'Value for Money Survey',
    'Accessibility Assessment', 'Loyalty Program Feedback', 'Special Events Survey', 'Seasonal Menu Poll'
  ];

  return surveyTitles.map((title, index) => {
    const outlet = outlets[index % outlets.length];
    const participants = Math.floor(Math.random() * 200) + 50;
    return {
      id: `survey_${index + 1}`,
      title,
      description: `Comprehensive ${title.toLowerCase()} for ${outlet.name}`,
      outlet_id: outlet.id,
      outlet_name: outlet.name,
      status: index % 6 === 0 ? 'draft' : index % 8 === 0 ? 'completed' : index % 10 === 0 ? 'archived' : 'active',
      participants,
      responses: Math.floor(participants * (0.6 + Math.random() * 0.3)),
      created_date: new Date(2024, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1).toISOString().split('T')[0],
      end_date: new Date(2024, 11, Math.floor(Math.random() * 30) + 1).toISOString().split('T')[0],
      questions: Math.floor(Math.random() * 15) + 5,
      type: ['feedback', 'rating', 'poll', 'research'][index % 4] as any
    };
  });
};

export const generateEvents = (outlets: Outlet[]): Event[] => {
  const eventTitles = [
    'Healthy Living Workshop', 'Community Networking Night', 'Cooking Masterclass',
    'Wellness Seminar', 'Product Launch Event', 'Customer Appreciation Day',
    'Sustainability Training', 'Team Building Session', 'Industry Conference',
    'Holiday Celebration', 'Charity Fundraiser', 'Skills Development Workshop'
  ];

  return eventTitles.map((title, index) => {
    const outlet = outlets[index % outlets.length];
    const maxCapacity = Math.floor(Math.random() * 100) + 20;
    return {
      id: `event_${index + 1}`,
      title,
      description: `Join us for ${title.toLowerCase()} at ${outlet.name}`,
      date: new Date(2024, 11, Math.floor(Math.random() * 30) + 1).toISOString().split('T')[0],
      time: `${Math.floor(Math.random() * 12) + 9}:${Math.random() > 0.5 ? '00' : '30'}`,
      location: outlet.location,
      outlet_id: outlet.id,
      outlet_name: outlet.name,
      status: index % 5 === 0 ? 'draft' : index % 7 === 0 ? 'completed' : index % 9 === 0 ? 'cancelled' : 'published',
      attendees: Math.floor(maxCapacity * (0.3 + Math.random() * 0.6)),
      max_capacity: maxCapacity,
      created_by: 'Admin User',
      created_date: new Date(2024, Math.floor(Math.random() * 11), Math.floor(Math.random() * 28) + 1).toISOString().split('T')[0],
      category: ['workshop', 'seminar', 'networking', 'training', 'social'][index % 5] as any
    };
  });
};

export const generateNewsletters = (): Newsletter[] => {
  const newsletters = [
    { title: 'Weekly Health Tips', subject: 'Your Weekly Dose of Wellness' },
    { title: 'Monthly Outlet Updates', subject: 'What\'s New This Month' },
    { title: 'Special Promotions', subject: 'Exclusive Deals Just for You' },
    { title: 'Community Highlights', subject: 'Celebrating Our Community' },
    { title: 'Seasonal Menu Launch', subject: 'New Flavors to Try' },
    { title: 'Event Announcements', subject: 'Upcoming Events You Won\'t Want to Miss' },
    { title: 'Customer Success Stories', subject: 'Inspiring Stories from Our Community' },
    { title: 'Sustainability Updates', subject: 'Our Green Initiatives' }
  ];

  return newsletters.map((newsletter, index) => {
    const recipients = Math.floor(Math.random() * 5000) + 1000;
    return {
      id: `newsletter_${index + 1}`,
      title: newsletter.title,
      subject: newsletter.subject,
      content: `Content for ${newsletter.title}...`,
      status: index % 4 === 0 ? 'draft' : index % 6 === 0 ? 'scheduled' : 'sent',
      recipients,
      opens: Math.floor(recipients * (0.2 + Math.random() * 0.3)),
      clicks: Math.floor(recipients * (0.05 + Math.random() * 0.1)),
      created_date: new Date(2024, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1).toISOString().split('T')[0],
      sent_date: index % 4 !== 0 ? new Date(2024, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1).toISOString().split('T')[0] : undefined,
      template: ['modern', 'classic', 'minimal', 'colorful'][index % 4],
      author: 'Marketing Team'
    };
  });
};

export const generateContent = (): Content[] => {
  const contents = [
    { title: 'Getting Started Guide', type: 'guide', category: 'Help' },
    { title: 'New Feature Announcement', type: 'announcement', category: 'Updates' },
    { title: 'Frequently Asked Questions', type: 'faq', category: 'Support' },
    { title: 'Best Practices Article', type: 'article', category: 'Education' },
    { title: 'System Maintenance Notice', type: 'announcement', category: 'System' },
    { title: 'User Success Story', type: 'article', category: 'Community' },
    { title: 'Troubleshooting Guide', type: 'guide', category: 'Support' },
    { title: 'Platform Updates', type: 'announcement', category: 'Updates' }
  ];

  return contents.map((content, index) => ({
    id: `content_${index + 1}`,
    title: content.title,
    type: content.type as any,
    status: index % 5 === 0 ? 'draft' : index % 8 === 0 ? 'archived' : 'published',
    author: 'Content Team',
    created_date: new Date(2024, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1).toISOString().split('T')[0],
    updated_date: new Date(2024, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1).toISOString().split('T')[0],
    views: Math.floor(Math.random() * 1000) + 100,
    category: content.category,
    tags: ['important', 'featured', 'popular', 'new'].slice(0, Math.floor(Math.random() * 3) + 1)
  }));
};

export const generateProducts = (outlets: Outlet[]): Product[] => {
  const products = [
    { name: 'Fresh Organic Tomatoes', category: 'Vegetables', price: 8.99, tags: ['organic', 'fresh', 'local'] },
    { name: 'Premium Coffee Beans', category: 'Beverages', price: 24.99, tags: ['premium', 'arabica', 'roasted'] },
    { name: 'Artisan Sourdough Bread', category: 'Bakery', price: 6.50, tags: ['artisan', 'sourdough', 'fresh'] },
    { name: 'Greek Yogurt', category: 'Dairy', price: 4.99, tags: ['protein', 'probiotic', 'healthy'] },
    { name: 'Seasonal Fruit Mix', category: 'Fruits', price: 12.99, tags: ['seasonal', 'mixed', 'vitamin-rich'] },
    { name: 'Quinoa Salad Bowl', category: 'Ready Meals', price: 9.99, tags: ['healthy', 'quinoa', 'gluten-free'] },
    { name: 'Almond Milk', category: 'Dairy Alternatives', price: 5.49, tags: ['vegan', 'almond', 'lactose-free'] },
    { name: 'Dark Chocolate Bar', category: 'Confectionery', price: 7.99, tags: ['dark', '70%', 'antioxidants'] },
    { name: 'Herbal Tea Collection', category: 'Beverages', price: 18.99, tags: ['herbal', 'caffeine-free', 'variety'] },
    { name: 'Avocado Toast Kit', category: 'Ready Meals', price: 11.99, tags: ['avocado', 'healthy-fats', 'convenient'] },
    { name: 'Free-Range Eggs', category: 'Dairy', price: 6.99, tags: ['free-range', 'protein', 'omega-3'] },
    { name: 'Spinach Leaves', category: 'Vegetables', price: 3.99, tags: ['leafy-green', 'iron', 'fresh'] },
    { name: 'Honey Granola', category: 'Breakfast', price: 8.49, tags: ['honey', 'oats', 'crunchy'] },
    { name: 'Coconut Water', category: 'Beverages', price: 3.99, tags: ['natural', 'electrolytes', 'hydrating'] },
    { name: 'Smoked Salmon', category: 'Seafood', price: 22.99, tags: ['smoked', 'omega-3', 'premium'] },
    { name: 'Bell Pepper Mix', category: 'Vegetables', price: 5.99, tags: ['colorful', 'vitamin-c', 'crunchy'] },
    { name: 'Protein Smoothie', category: 'Beverages', price: 7.99, tags: ['protein', 'post-workout', 'berry'] },
    { name: 'Whole Grain Pasta', category: 'Pantry', price: 4.99, tags: ['whole-grain', 'fiber', 'italian'] },
    { name: 'Kale Chips', category: 'Snacks', price: 6.99, tags: ['kale', 'crispy', 'superfood'] },
    { name: 'Matcha Latte Mix', category: 'Beverages', price: 16.99, tags: ['matcha', 'antioxidants', 'ceremonial'] }
  ];

  return products.map((product, index) => {
    const outlet = outlets[index % outlets.length];
    return {
      id: `product_${index + 1}`,
      name: product.name,
      description: `High-quality ${product.name.toLowerCase()} available at ${outlet.name}`,
      category: product.category,
      price: product.price,
      outlet_id: outlet.id,
      outlet_name: outlet.name,
      status: index % 12 === 0 ? 'out_of_stock' : index % 15 === 0 ? 'inactive' : 'active',
      stock_quantity: Math.floor(Math.random() * 100) + 10,
      created_date: new Date(2024, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1).toISOString().split('T')[0],
      updated_date: new Date(2024, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1).toISOString().split('T')[0],
      rating: Math.round((Math.random() * 2 + 3) * 10) / 10,
      reviews_count: Math.floor(Math.random() * 50) + 5,
      tags: product.tags
    };
  });
};

// Initialize all data
export const seedData = {
  users: generateUsers(),
  outlets: generateOutlets(),
  surveys: [] as Survey[],
  events: [] as Event[],
  newsletters: generateNewsletters(),
  content: generateContent(),
  products: [] as Product[]
};

// Generate surveys, events, and products after outlets are created
seedData.surveys = generateSurveys(seedData.outlets);
seedData.events = generateEvents(seedData.outlets);
seedData.products = generateProducts(seedData.outlets);

// Analytics data based on seed data
export const getAnalyticsData = () => {
  const activeUsers = seedData.users.filter(u => u.status === 'active').length;
  const totalSurveys = seedData.surveys.length;
  const activeSurveys = seedData.surveys.filter(s => s.status === 'active').length;
  const totalResponses = seedData.surveys.reduce((sum, s) => sum + s.responses, 0);
  const upcomingEvents = seedData.events.filter(e => e.status === 'published' && new Date(e.date) > new Date()).length;
  const activeOutlets = seedData.outlets.filter(o => o.status === 'active').length;

  return {
    totalUsers: seedData.users.length,
    activeUsers,
    totalOutlets: seedData.outlets.length,
    activeOutlets,
    totalSurveys,
    activeSurveys,
    totalResponses,
    upcomingEvents,
    totalEvents: seedData.events.length,
    totalNewsletters: seedData.newsletters.length,
    sentNewsletters: seedData.newsletters.filter(n => n.status === 'sent').length
  };
};