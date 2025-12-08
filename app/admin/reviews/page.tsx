"use client";

import Card from "@/components/admin/shared/Card";
import PageWrapper from "@/components/admin/shared/PageWrapper";
import {
    CheckCircle,
    MessageSquare,
    Search,
    Star,
    ThumbsUp,
    Trash2,
    XCircle
} from "lucide-react";
import { useEffect, useState } from "react";

interface Review {
  id: string;
  productName: string;
  userName: string;
  rating: number;
  comment: string;
  status: "pending" | "approved" | "rejected";
  date: string;
  helpful: number;
}

export default function ReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    loadReviews();
  }, []);

  const loadReviews = async () => {
    try {
      setLoading(true);

      // Fetch reviews from backend API (GET /reviews - Admin endpoint)
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://68.183.45.149:5000'}/reviews`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch reviews: ${response.status}`);
      }

      const data = await response.json();
      const reviewsData = data.data || data;

      // Transform backend data to match our Review interface
      const transformedReviews: Review[] = reviewsData.map((review: any) => ({
        id: review.id,
        productName: review.product?.name || review.productName || 'Unknown Product',
        userName: review.user?.name || review.userName || 'Anonymous',
        rating: review.rating,
        comment: review.comment,
        status: review.status || 'pending',
        date: new Date(review.createdAt || review.date).toISOString().split('T')[0],
        helpful: review.helpful || 0,
      }));

      setReviews(transformedReviews);
    } catch (error) {
      console.error("[REVIEWS] Error loading:", error);
      // Set empty array on error instead of mock data
      setReviews([]);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = (id: string) => {
    setReviews((prev) =>
      prev.map((review) =>
        review.id === id ? { ...review, status: "approved" as const } : review
      )
    );
  };

  const handleReject = (id: string) => {
    setReviews((prev) =>
      prev.map((review) =>
        review.id === id ? { ...review, status: "rejected" as const } : review
      )
    );
  };

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this review?")) {
      setReviews((prev) => prev.filter((review) => review.id !== id));
    }
  };

  const filteredReviews = reviews.filter((review) => {
    const matchesSearch =
      review.productName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      review.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      review.comment.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || review.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const stats = {
    total: reviews.length,
    pending: reviews.filter((r) => r.status === "pending").length,
    approved: reviews.filter((r) => r.status === "approved").length,
    rejected: reviews.filter((r) => r.status === "rejected").length,
    avgRating: (
      reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length || 0
    ).toFixed(1),
  };

  if (loading) {
    return (
      <PageWrapper title="Reviews" description="Manage product reviews and ratings">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <MessageSquare className="w-8 h-8 animate-spin text-green-600 mx-auto mb-2" />
            <p className="text-gray-600">Loading reviews...</p>
          </div>
        </div>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper
      title="Reviews & Ratings"
      description="Manage product reviews and customer feedback"
    >
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
        <Card>
          <div className="text-sm text-gray-600 mb-1">Total Reviews</div>
          <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
        </Card>
        <Card>
          <div className="text-sm text-gray-600 mb-1">Pending</div>
          <div className="text-2xl font-bold text-orange-600">{stats.pending}</div>
        </Card>
        <Card>
          <div className="text-sm text-gray-600 mb-1">Approved</div>
          <div className="text-2xl font-bold text-green-600">{stats.approved}</div>
        </Card>
        <Card>
          <div className="text-sm text-gray-600 mb-1">Rejected</div>
          <div className="text-2xl font-bold text-red-600">{stats.rejected}</div>
        </Card>
        <Card>
          <div className="text-sm text-gray-600 mb-1">Avg Rating</div>
          <div className="flex items-center gap-2">
            <div className="text-2xl font-bold text-gray-900">{stats.avgRating}</div>
            <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
          </div>
        </Card>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search reviews..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent outline-none"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent outline-none"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </Card>

      {/* Reviews List */}
      <div className="space-y-4">
        {filteredReviews.map((review) => (
          <Card key={review.id}>
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="font-semibold text-gray-900">{review.productName}</h3>
                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          i < review.rating
                            ? "text-yellow-500 fill-yellow-500"
                            : "text-gray-300"
                        }`}
                      />
                    ))}
                  </div>
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-medium ${
                      review.status === "approved"
                        ? "bg-green-100 text-green-700"
                        : review.status === "pending"
                        ? "bg-orange-100 text-orange-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {review.status.charAt(0).toUpperCase() + review.status.slice(1)}
                  </span>
                </div>
                <p className="text-sm text-gray-600 mb-2">{review.comment}</p>
                <div className="flex items-center gap-4 text-xs text-gray-500">
                  <span>By {review.userName}</span>
                  <span>•</span>
                  <span>{new Date(review.date).toLocaleDateString()}</span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <ThumbsUp className="w-3 h-3" />
                    {review.helpful} helpful
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2 ml-4">
                {review.status === "pending" && (
                  <>
                    <button
                      onClick={() => handleApprove(review.id)}
                      className="p-2 hover:bg-green-50 rounded-lg transition-colors"
                      title="Approve"
                    >
                      <CheckCircle className="w-5 h-5 text-green-600" />
                    </button>
                    <button
                      onClick={() => handleReject(review.id)}
                      className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                      title="Reject"
                    >
                      <XCircle className="w-5 h-5 text-red-600" />
                    </button>
                  </>
                )}
                <button
                  onClick={() => handleDelete(review.id)}
                  className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                  title="Delete"
                >
                  <Trash2 className="w-5 h-5 text-red-600" />
                </button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {filteredReviews.length === 0 && (
        <Card>
          <div className="text-center py-12">
            <MessageSquare className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No reviews found</h3>
            <p className="text-gray-600">
              {searchQuery || statusFilter !== "all"
                ? "Try adjusting your filters"
                : "Reviews will appear here once customers start rating products"}
            </p>
          </div>
        </Card>
      )}
    </PageWrapper>
  );
}
