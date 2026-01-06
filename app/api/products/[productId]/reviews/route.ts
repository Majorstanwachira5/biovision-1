import { NextRequest, NextResponse } from 'next/server';

// Mock reviews data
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
  }
];

// GET /api/products/[productId]/reviews - Get reviews for a specific product
export async function GET(
  request: NextRequest,
  { params }: { params: { productId: string } }
) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const status = searchParams.get('status');

    // Filter reviews for this product
    let productReviews = mockReviews.filter(review => review.product.id === params.productId);

    // Apply status filter if provided
    if (status) {
      productReviews = productReviews.filter(review => review.status === status);
    }

    // Apply pagination
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedReviews = productReviews.slice(startIndex, endIndex);

    return NextResponse.json({
      success: true,
      data: paginatedReviews,
      pagination: {
        page,
        limit,
        total: productReviews.length,
        totalPages: Math.ceil(productReviews.length / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching product reviews:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch product reviews' },
      { status: 500 }
    );
  }
}

// POST /api/products/[productId]/reviews - Submit a review for a product
export async function POST(
  request: NextRequest,
  { params }: { params: { productId: string } }
) {
  try {
    const body = await request.json();
    const { rating, title, comment, images } = body;

    // Validate required fields
    if (!rating || !title || !comment) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields: rating, title, comment' },
        { status: 400 }
      );
    }

    // Validate rating
    if (rating < 1 || rating > 5) {
      return NextResponse.json(
        { success: false, error: 'Rating must be between 1 and 5' },
        { status: 400 }
      );
    }

    // Create new review
    const newReview = {
      id: (mockReviews.length + 1).toString(),
      product: {
        id: params.productId,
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
      verified_purchase: false, // In real app, check if user purchased this product
      images: images || []
    };

    return NextResponse.json({
      success: true,
      data: newReview,
      message: 'Review submitted successfully'
    });
  } catch (error) {
    console.error('Error creating product review:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to submit review' },
      { status: 500 }
    );
  }
}
