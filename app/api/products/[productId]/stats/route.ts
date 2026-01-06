import { NextRequest, NextResponse } from 'next/server';

// Mock reviews data for calculating stats
const mockReviews = [
  {
    id: "1",
    product: { id: "1", name: "Organic Tomatoes" },
    rating: 5,
    status: "approved",
    created_at: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: "2",
    product: { id: "1", name: "Organic Tomatoes" },
    rating: 4,
    status: "approved",
    created_at: new Date(Date.now() - 172800000).toISOString(),
  },
  {
    id: "3",
    product: { id: "1", name: "Organic Tomatoes" },
    rating: 5,
    status: "approved",
    created_at: new Date(Date.now() - 259200000).toISOString(),
  },
  {
    id: "4",
    product: { id: "2", name: "Fresh Lettuce" },
    rating: 3,
    status: "approved",
    created_at: new Date(Date.now() - 345600000).toISOString(),
  },
  {
    id: "5",
    product: { id: "2", name: "Fresh Lettuce" },
    rating: 4,
    status: "pending",
    created_at: new Date(Date.now() - 432000000).toISOString(),
  }
];

// GET /api/products/[productId]/stats - Get review stats for a product
export async function GET(
  request: NextRequest,
  { params }: { params: { productId: string } }
) {
  try {
    // Filter reviews for this product
    const productReviews = mockReviews.filter(review => review.product.id === params.productId);
    const approvedReviews = productReviews.filter(review => review.status === 'approved');

    if (productReviews.length === 0) {
      return NextResponse.json({
        success: true,
        data: {
          totalReviews: 0,
          approvedReviews: 0,
          averageRating: 0,
          ratingDistribution: {
            5: 0,
            4: 0,
            3: 0,
            2: 0,
            1: 0
          },
          recentReviews: 0
        }
      });
    }

    // Calculate average rating (only approved reviews)
    const totalRating = approvedReviews.reduce((sum, review) => sum + review.rating, 0);
    const averageRating = approvedReviews.length > 0 ? totalRating / approvedReviews.length : 0;

    // Calculate rating distribution
    const ratingDistribution = {
      5: approvedReviews.filter(r => r.rating === 5).length,
      4: approvedReviews.filter(r => r.rating === 4).length,
      3: approvedReviews.filter(r => r.rating === 3).length,
      2: approvedReviews.filter(r => r.rating === 2).length,
      1: approvedReviews.filter(r => r.rating === 1).length
    };

    // Calculate recent reviews (last 30 days)
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const recentReviews = productReviews.filter(review =>
      new Date(review.created_at) > thirtyDaysAgo
    ).length;

    const stats = {
      totalReviews: productReviews.length,
      approvedReviews: approvedReviews.length,
      averageRating: Math.round(averageRating * 10) / 10, // Round to 1 decimal place
      ratingDistribution,
      recentReviews
    };

    return NextResponse.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Error fetching product review stats:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch review stats' },
      { status: 500 }
    );
  }
}
