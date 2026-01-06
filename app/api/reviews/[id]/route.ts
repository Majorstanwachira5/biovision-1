import { NextRequest, NextResponse } from 'next/server';

// Mock reviews data (in real app, this would be in a database)
let mockReviews = [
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
  }
];

// GET /api/reviews/[id] - Get a specific review
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const review = mockReviews.find(r => r.id === params.id);

    if (!review) {
      return NextResponse.json(
        { success: false, error: 'Review not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: review
    });
  } catch (error) {
    console.error('Error fetching review:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch review' },
      { status: 500 }
    );
  }
}

// PATCH /api/reviews/[id] - Update a review
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const reviewIndex = mockReviews.findIndex(r => r.id === params.id);

    if (reviewIndex === -1) {
      return NextResponse.json(
        { success: false, error: 'Review not found' },
        { status: 404 }
      );
    }

    // Update the review
    mockReviews[reviewIndex] = {
      ...mockReviews[reviewIndex],
      ...body,
      updated_at: new Date().toISOString()
    };

    return NextResponse.json({
      success: true,
      data: mockReviews[reviewIndex],
      message: 'Review updated successfully'
    });
  } catch (error) {
    console.error('Error updating review:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update review' },
      { status: 500 }
    );
  }
}

// DELETE /api/reviews/[id] - Delete a review
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const reviewIndex = mockReviews.findIndex(r => r.id === params.id);

    if (reviewIndex === -1) {
      return NextResponse.json(
        { success: false, error: 'Review not found' },
        { status: 404 }
      );
    }

    // Remove the review
    const deletedReview = mockReviews.splice(reviewIndex, 1)[0];

    return NextResponse.json({
      success: true,
      data: deletedReview,
      message: 'Review deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting review:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete review' },
      { status: 500 }
    );
  }
}
