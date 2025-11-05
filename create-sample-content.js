#!/usr/bin/env node

// Script to create sample content for testing
const API_BASE = 'http://139.59.165.92:5017';
const API_KEY = 'GoIKIens0dvNZeO4BytW1yjBiX9Z9K5e4Jag8SYqtA9uTVrr4YR/U7o/+IlsttifMbqfeZcdqvKWmPaksdxwPQ==';

const sampleContent = [
  {
    title: "I Doubled My Income with No Chemicals",
    body: "This is a comprehensive guide on how I managed to double my agricultural income by switching to organic farming methods. The journey wasn't easy, but the results speak for themselves.",
    excerpt: "Learn how organic farming methods helped me double my agricultural income without using any chemicals.",
    type: "article",
    status: "published"
  },
  {
    title: "Youth RooPoo Farming in Nairobi",
    body: "Young entrepreneurs in Nairobi are revolutionizing urban farming with innovative RooPoo farming techniques. This article explores their methods and success stories.",
    excerpt: "Discover how young farmers in Nairobi are using innovative RooPoo farming to create sustainable urban agriculture.",
    type: "story",
    status: "published"
  },
  {
    title: "Beginner's Guide to Aquatology",
    body: "Aquatology is becoming increasingly important in modern agriculture. This beginner's guide covers everything you need to know to get started.",
    excerpt: "A comprehensive beginner's guide to understanding and implementing aquatology in your farming practice.",
    type: "guide",
    status: "published"
  },
  {
    title: "Sustainable Farming Practices for 2024",
    body: "As we move into 2024, sustainable farming practices are more important than ever. This article covers the latest trends and techniques.",
    excerpt: "Explore the latest sustainable farming practices and trends for 2024.",
    type: "article",
    status: "published"
  },
  {
    title: "Community Gardens: Building Food Security",
    body: "Community gardens are playing a crucial role in building food security in urban areas. Learn how to start and maintain a successful community garden.",
    excerpt: "How community gardens are building food security and strengthening communities.",
    type: "story",
    status: "published"
  }
];

async function createSampleContent() {
  console.log('🌱 Creating sample content for testing...\n');
  
  for (let i = 0; i < sampleContent.length; i++) {
    const content = sampleContent[i];
    
    try {
      console.log(`${i + 1}. Creating: "${content.title}"`);
      
      const response = await fetch(`${API_BASE}/api/v1/content`, {
        method: 'POST',
        headers: {
          'x-api-key': API_KEY,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(content)
      });
      
      if (response.ok) {
        const result = await response.json();
        console.log(`   ✅ Created successfully (ID: ${result.id || 'unknown'})`);
      } else {
        const errorText = await response.text();
        console.log(`   ❌ Failed: ${response.status} - ${errorText}`);
      }
      
      // Small delay between requests
      await new Promise(resolve => setTimeout(resolve, 500));
      
    } catch (error) {
      console.log(`   ❌ Error: ${error.message}`);
    }
  }
  
  console.log('\n🎉 Sample content creation completed!');
  console.log('💡 You can now refresh your dashboard to see the Top Performing Stories.');
}

createSampleContent();