import { NextRequest, NextResponse } from 'next/server';

// Mock reviews data for development
const mockReviews = [
  {
    id: "1",
    product: {
      id: "1",
      name: "Organic Tomatoes",
      image: "/images/products/tomatoes.jpg"
    },
    user: {
      id: "1",
      name: "John Doe",
      email: "john@example.com",
      avatar: null
    },
    rating: 5,
    title: "Excellent quality tomatoes!",
    comment: "These tomatoes are absolutely fresh and delicious. Great for cooking and salads. Will definitely order again!",
    status: "approved",
    helpful_count: 12,
    created_at: new Date(Date.now() - 86400000).toISOString(),
    updated_at: new Date().toISOString(),
    verified_purchase: true,
    images: []
  },
  {
    id: "2",
    product: {
      id: "2",
      name: "Fresh Lettuce",
      image: "/images/products/lettuce.jpg"
    },
    user: {
      id: "2",
      name: "Jane Smith",
      email: "jane@example.com",
      avatar: null
    },
    rating: 4,
    title: "Good quality but could be better",
    comment: "The lettuce was fresh but some leaves were a bit wilted. Overall good value for money.",
    status: "pending",
    helpful_count: 3,
    created_at: new Date(Date.now() - 172800000).toISOString(),
    updated_at: new Date().toISOString(),
    verified_purchase: true,
    images: []
  },
  {
    id: "3",
    product: {
      id: "3",
      name: "Organic Carrots",
      image: "/images/products/carrots.jpg"
    },
    user: {
      id: "3",
      name: "Bob Wilson",
      email: "bob@example.com",
      avatar: null
    },
    rating: 2,
    title: "Not satisfied with the quality",
    comment: "The carrots were not as fresh as expected. Some were soft and not suitable for consumption.",
    status: "flagged",
    helpful_count: 1,
    created_at: new Date(Date.now() - 259200000).toISOString(),
    updated_at: new Date().toISOString(),
    verified_purchase: false,
    images: []
  },
  {
    id: "4",
    product: {
      id: "4",
      name: "Fresh Spinach",
      image: "/images/products/spinach.jpg"
    },
    user: {
      id: "4",
      name: "Alice Johnson",
      email: "alice@example.com",
      avatar: null
    },
    rating: 5,
    title: "Perfect for smoothies!",
    comment: "Very fresh spinach, perfect for my morning smoothies. Great quality and fast delivery.",
    status: "approved",
    helpful_count: 8,
    created_at: new Date(Date.now() - 345600000).toISOString(),
    updated_at: new Date().toISOString(),
    verified_purchase: true,
    images: []
  },
  {
    id: "5",
    product: {
      id: "5",
      name: "Organic Apples",
      image: "/images/products/apples.jpg"
    },
    user: {
      id: "5",
      name: "Mike Brown",
      email: "mike@example.com",
      avatar: null
    },
    rating: 3,
    title: "Average quality",
    comment: "The apples were okay, not the best I've had but not terrible either. Some were a bit bruised.",
    status: "rejected",
    helpful_count: 2,
    created_at: new Date(Date.now() - 432000000).toISOString(),
    updated_at: new Date().toISOString(),
    verified_purchase: true,
    images: []
  }
];

// GET /api/reviews - Get all reviews
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const product_id = searchParams.get('product_id');
    const user_id = searchParams.get('user_id');
    const status = searchParams.get('status');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');

    let filteredReviews = [...mockReviews];

    // Apply filters
    if (product_id) {
      filteredReviews = filteredReviews.filter(review => review.product.id === product_id);
    }
    if (user_id) {
      filteredReviews = filteredReviews.filter(review => review.user.id === user_id);
    }
    if (status) {
      filteredReviews = filteredReviews.filter(review => review.status === status);
    }

    // Apply pagination
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedReviews = filteredReviews.slice(startIndex, endIndex);

    return NextResponse.json({
      success: true,
      data: paginatedReviews,
      pagination: {
        page,
        limit,
        total: filteredReviews.length,
        totalPages: Math.ceil(filteredReviews.length / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching reviews:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch reviews' },
      { status: 500 }
    );
  }
}

// POST /api/reviews - Create a new review
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { product_id, rating, title, comment, images } = body;

    // Validate required fields
    if (!product_id || !rating || !title || !comment) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Create new review
    const newReview = {
      id: (mockReviews.length + 1).toString(),
      product: {
        id: product_id,
        name: "Product Name", // In real app, fetch from products API
        image: "/images/products/default.jpg"
      },
      user: {
        id: "current_user_id", // In real app, get from auth
        name: "Current User",
        email: "user@example.com",
        avatar: null
      },
      rating,
      title,
      comment,
      status: "pending",
      helpful_count: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      verified_purchase: false,
      images: images || []
    };

    mockReviews.push(newReview);

    return NextResponse.json({
      success: true,
      data: newReview,
      message: 'Review created successfully'
    });
  } catch (error) {
    console.error('Error creating review:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create review' },
      { status: 500 }
    );
  }
}
