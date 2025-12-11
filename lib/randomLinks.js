// Random high-quality image URLs for media uploads
export const randomLinks = [
  // Nature & Landscapes
  "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?w=800&h=600&fit=crop",

  // Food & Agriculture (relevant for BioVision)
  "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1542838132-92c53300491e?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1464226184884-fa280b87c399?w=800&h=600&fit=crop",

  // Products & Items
  "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1560472355-536de3962603?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&h=600&fit=crop",

  // Technology & Innovation
  "https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=800&h=600&fit=crop",

  // Business & Professional
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1556157382-97eda2d62296?w=800&h=600&fit=crop",

  // Science & Research
  "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?w=800&h=600&fit=crop",

  // Abstract & Creative
  "https://images.unsplash.com/photo-1557683316-973673baf926?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1567095761054-7a02e69e5c43?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1574169208507-84376144848b?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1579952363873-27d3bfad9c0d?w=800&h=600&fit=crop",

  // Additional variety
  "https://images.unsplash.com/photo-1486312338219-ce68e2c6b696?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1581833971358-2c8b550f87b3?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1563986768609-322da13575f3?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1551434678-e076c223a692?w=800&h=600&fit=crop",
  "https://images.unsplash.com/photo-1542831371-29b0f74f9713?w=800&h=600&fit=crop",
];

// Get a random image URL
export const getRandomImageUrl = () => {
  return randomLinks[Math.floor(Math.random() * randomLinks.length)];
};

// Get multiple random image URLs (for galleries, multiple uploads)
export const getRandomImageUrls = (count = 1) => {
  const urls = [];
  for (let i = 0; i < count; i++) {
    urls.push(getRandomImageUrl());
  }
  return urls;
};

// Get random image URL with specific category hint
export const getRandomImageUrlByCategory = (category = 'general') => {
  const categoryMappings = {
    food: randomLinks.slice(5, 10),
    product: randomLinks.slice(10, 15),
    tech: randomLinks.slice(15, 20),
    business: randomLinks.slice(20, 25),
    science: randomLinks.slice(25, 30),
    nature: randomLinks.slice(0, 5),
    general: randomLinks
  };

  const categoryLinks = categoryMappings[category] || randomLinks;
  return categoryLinks[Math.floor(Math.random() * categoryLinks.length)];
};
