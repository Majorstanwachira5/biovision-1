"use client";

import { CheckCircle, Eye, Filter, Flag, Search, Star, Trash2, XCircle } from "lucide-react";
import { useEffect, useState } from "react";

interface Review {
  id: string;
  product: {
    id: string;
    name: string;
    image?: string;
  };
  user: {
    id: string;
    name: string;
    email: string;
    avatar?: string;
  };
  rating: number;
  title: string;
  comment: string;
  status: 'pending' | 'approved' | 'rejected' | 'flagged';
  helpful_count: number;
  created_at: string;
  updated_at: string;
  verified_purchase: boolean;
  images?: string[];
}

export default function ReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [ratingFilter, setRatingFilter] = useState<string>("all");
  const [selectedReview, setSelectedReview] = useState<Review | null>(null);
  const [showReviewModal, setShowReviewModal] = useState(false);

  useEffect(() => {
    loadReviews();
  }, []);

  const loadReviews = async () => {
    try {
      setLoading(true);
      // Use local API endpoint instead of external service
      const response = await fetch('/api/reviews', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const result = await response.json();
        if (result.success && result.data) {
          setReviews(Array.isArray(result.data) ? result.data : []);
        } else {
          console.warn("Reviews API returned no data, using mock data");
          setReviews(generateMockReviews());
        }
      } else {
        console.warn("Reviews API failed, using mock data");
        setReviews(generateMockReviews());
      }
    } catch (err) {
      console.warn("Error loading reviews, using mock data:", err);
      setReviews(generateMockReviews());
    } finally {
      setLoading(false);
    }
  };

  const generateMockReviews = (): Review[] => {
    return [
      {
        id: "1",
        product: {
          id: "1",
          name: "Organic Tomatoes"
        },
        user: {
          id: "1",
          name: "John Doe",
          email: "john@example.com"
        },
        rating: 5,
        title: "Excellent quality tomatoes!",
        comment: "These tomatoes are absolutely fresh and delicious. Great for cooking and salads. Will definitely order again!",
        status: "approved",
        helpful_count: 12,
        created_at: new Date(Date.now() - 86400000).toISOString(),
        updated_at: new Date().toISOString(),
        verified_purchase: true
      },
      {
        id: "2",
        product: {
          id: "2",
          name: "Fresh Lettuce"
        },
        user: {
          id: "2",
          name: "Jane Smith",
          email: "jane@example.com"
        },
        rating: 4,
        title: "Good quality but could be better",
        comment: "The lettuce was fresh but some leaves were a bit wilted. Overall good value for money.",
        status: "pending",
        helpful_count: 3,
        created_at: new Date(Date.now() - 172800000).toISOString(),
        updated_at: new Date().toISOString(),
        verified_purchase: true
      },
      {
        id: "3",
        product: {
          id: "3",
          name: "Organic Carrots"
        },
        user: {
          id: "3",
          name: "Bob Wilson",
          email: "bob@example.com"
        },
        rating: 2,
        title: "Not satisfied with the quality",
        comment: "The carrots were not as fresh as expected. Some were soft and not suitable for consumption.",
        status: "flagged",
        helpful_count: 1,
        created_at: new Date(Date.now() - 259200000).toISOString(),
        updated_at: new Date().toISOString(),
        verified_purchase: false
      }
    ];
  };

  const updateReviewStatus = async (reviewId: string, newStatus: string) => {
    try {
<<<<<<< HEAD
      const response = await fetch(`/api/reviews/${reviewId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status: newStatus })
      });

      if (response.ok) {
        const result = await response.json();
        if (result.success) {
          // Update local state
          setReviews(reviews.map(review =>
            review.id === reviewId ? { ...review, status: newStatus as any } : review
          ));
        } else {
          setError(result.error || "Failed to update review status");
        }
      } else {
        setError("Failed to update review status");
=======
      const response = await biovisionApi.updateReviewStatus(reviewId, newStatus);

      if (response.success) {
        // Update local state
        setReviews(reviews.map(review =>
          review.id === reviewId ? { ...review, status: newStatus as any } : review
        ));
      } else {
        throw new Error(response.message || "Failed to update review status");
>>>>>>> 6389ed3f6387318bc325de0ccc9067edb5c62b74
      }
    } catch (err) {
      console.error("Error updating review status:", err);
      setError("Failed to update review status");
    }
  };

  const deleteReview = async (reviewId: string) => {
    if (!confirm("Are you sure you want to delete this review? This action cannot be undone.")) return;

    try {
<<<<<<< HEAD
      const response = await fetch(`/api/reviews/${reviewId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const result = await response.json();
        if (result.success) {
          setReviews(reviews.filter(review => review.id !== reviewId));
        } else {
          setError(result.error || "Failed to delete review");
        }
      } else {
        setError("Failed to delete review");
=======
      const response = await biovisionApi.deleteReview(reviewId);

      if (response.success) {
        setReviews(reviews.filter(review => review.id !== reviewId));
      } else {
        throw new Error(response.message || "Failed to delete review");
>>>>>>> 6389ed3f6387318bc325de0ccc9067edb5c62b74
      }
    } catch (err) {
      console.error("Error deleting review:", err);
      setError("Failed to delete review");
    }
  };

  const renderStars = (rating: number, size: string = "h-4 w-4") => {
    return (
      <div className="flex items-center">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`${size} ${star <= rating ? "text-yellow-400 fill-current" : "text-gray-300"
              }`}
          />
        ))}
      </div>
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'flagged': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'pending': return <Eye className="h-4 w-4 text-yellow-500" />;
      case 'rejected': return <XCircle className="h-4 w-4 text-red-500" />;
      case 'flagged': return <Flag className="h-4 w-4 text-orange-500" />;
      default: return <Eye className="h-4 w-4 text-gray-500" />;
    }
  };

  const filteredReviews = reviews.filter(review => {
    const matchesSearch =
      review.product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      review.user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      review.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      review.comment.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || review.status === statusFilter;
    const matchesRating = ratingFilter === "all" || review.rating.toString() === ratingFilter;
    return matchesSearch && matchesStatus && matchesRating;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading reviews...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Reviews Management</h1>
          <p className="mt-2 text-gray-600">Monitor and moderate product reviews</p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Star className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Reviews</p>
                <p className="text-2xl font-semibold text-gray-900">{reviews.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <Eye className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Pending</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {reviews.filter(r => r.status === 'pending').length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Approved</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {reviews.filter(r => r.status === 'approved').length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="p-2 bg-orange-100 rounded-lg">
                <Flag className="h-6 w-6 text-orange-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Flagged</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {reviews.filter(r => r.status === 'flagged').length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Star className="h-6 w-6 text-purple-600 fill-current" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Avg Rating</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {reviews.length > 0
                    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
                    : '0.0'
                  }
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="mb-6 flex flex-col sm:flex-row gap-4 justify-between">
          <div className="flex gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <input
                type="text"
                placeholder="Search reviews..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>

            {/* Status Filter */}
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="pl-10 pr-8 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent appearance-none bg-white"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
                <option value="flagged">Flagged</option>
              </select>
            </div>

            {/* Rating Filter */}
            <select
              value={ratingFilter}
              onChange={(e) => setRatingFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent appearance-none bg-white"
            >
              <option value="all">All Ratings</option>
              <option value="5">5 Stars</option>
              <option value="4">4 Stars</option>
              <option value="3">3 Stars</option>
              <option value="2">2 Stars</option>
              <option value="1">1 Star</option>
            </select>
          </div>
        </div>

        {/* Reviews List */}
        <div className="space-y-4">
          {filteredReviews.map((review) => (
            <div key={review.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  {/* Review Header */}
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-4">
                      <div className="flex-shrink-0">
                        <div className="h-10 w-10 bg-gray-200 rounded-full flex items-center justify-center">
                          {review.user.avatar ? (
                            <img
                              src={review.user.avatar}
                              alt={review.user.name}
                              className="h-10 w-10 rounded-full object-cover"
                            />
                          ) : (
                            <span className="text-sm font-medium text-gray-600">
                              {review.user.name ? review.user.name.charAt(0).toUpperCase() : 'U'}
                            </span>
                          )}
                        </div>
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-medium text-gray-900">{review.user.name}</h3>
                          {review.verified_purchase && (
                            <span className="px-2 py-1 text-xs bg-green-100 text-green-800 rounded-full">
                              Verified Purchase
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-gray-600">{review.user.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {getStatusIcon(review.status)}
                      <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(review.status)}`}>
                        {review.status}
                      </span>
                    </div>
                  </div>

                  {/* Product Info */}
                  <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-600">Product: <span className="font-medium text-gray-900">{review.product.name}</span></p>
                  </div>

                  {/* Review Content */}
                  <div className="mb-4">
                    <div className="flex items-center gap-2 mb-2">
                      {renderStars(review.rating)}
                      <span className="text-sm text-gray-600">({review.rating}/5)</span>
                    </div>
                    <h4 className="text-lg font-medium text-gray-900 mb-2">{review.title}</h4>
                    <p className="text-gray-700">{review.comment}</p>
                  </div>

                  {/* Review Meta */}
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <div className="flex items-center gap-4">
                      <span>Posted {new Date(review.created_at).toLocaleDateString()}</span>
                      <span>{review.helpful_count} found helpful</span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="ml-6 flex flex-col gap-2">
                  <button
                    onClick={() => {
                      setSelectedReview(review);
                      setShowReviewModal(true);
                    }}
                    className="px-3 py-1 text-sm bg-blue-100 text-blue-800 rounded-lg hover:bg-blue-200 transition-colors"
                  >
                    View Details
                  </button>

                  {review.status === 'pending' && (
                    <>
                      <button
                        onClick={() => updateReviewStatus(review.id, 'approved')}
                        className="px-3 py-1 text-sm bg-green-100 text-green-800 rounded-lg hover:bg-green-200 transition-colors"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => updateReviewStatus(review.id, 'rejected')}
                        className="px-3 py-1 text-sm bg-red-100 text-red-800 rounded-lg hover:bg-red-200 transition-colors"
                      >
                        Reject
                      </button>
                    </>
                  )}

                  {review.status !== 'flagged' && (
                    <button
                      onClick={() => updateReviewStatus(review.id, 'flagged')}
                      className="px-3 py-1 text-sm bg-orange-100 text-orange-800 rounded-lg hover:bg-orange-200 transition-colors"
                    >
                      Flag
                    </button>
                  )}

                  <button
                    onClick={() => deleteReview(review.id)}
                    className="px-3 py-1 text-sm bg-red-100 text-red-800 rounded-lg hover:bg-red-200 transition-colors flex items-center gap-1"
                  >
                    <Trash2 className="h-3 w-3" />
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredReviews.length === 0 && (
          <div className="text-center py-12">
            <Star className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No reviews found</h3>
            <p className="mt-1 text-sm text-gray-500">No reviews match your current filters.</p>
          </div>
        )}

        {/* Review Details Modal */}
        {showReviewModal && selectedReview && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-start mb-6">
                <h2 className="text-xl font-semibold">Review Details</h2>
                <button
                  onClick={() => setShowReviewModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-6">
                {/* User & Product Info */}
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <h3 className="text-lg font-medium mb-3">Reviewer</h3>
                    <div className="space-y-2">
                      <p><span className="font-medium">Name:</span> {selectedReview.user.name}</p>
                      <p><span className="font-medium">Email:</span> {selectedReview.user.email}</p>
                      <p><span className="font-medium">Verified Purchase:</span> {selectedReview.verified_purchase ? 'Yes' : 'No'}</p>
                    </div>
                  </div>
                  <div>
                    <h3 className="text-lg font-medium mb-3">Product</h3>
                    <div className="space-y-2">
                      <p><span className="font-medium">Name:</span> {selectedReview.product.name}</p>
                      <p><span className="font-medium">Product ID:</span> {selectedReview.product.id}</p>
                    </div>
                  </div>
                </div>

                {/* Review Content */}
                <div>
                  <h3 className="text-lg font-medium mb-3">Review</h3>
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">Rating:</span>
                      {renderStars(selectedReview.rating, "h-5 w-5")}
                      <span>({selectedReview.rating}/5)</span>
                    </div>
                    <div>
                      <span className="font-medium">Title:</span>
                      <p className="mt-1">{selectedReview.title}</p>
                    </div>
                    <div>
                      <span className="font-medium">Comment:</span>
                      <p className="mt-1 text-gray-700">{selectedReview.comment}</p>
                    </div>
                  </div>
                </div>

                {/* Review Meta */}
                <div>
                  <h3 className="text-lg font-medium mb-3">Review Information</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Status</p>
                      <div className="flex items-center gap-2">
                        {getStatusIcon(selectedReview.status)}
                        <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(selectedReview.status)}`}>
                          {selectedReview.status}
                        </span>
                      </div>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Helpful Votes</p>
                      <p className="font-medium">{selectedReview.helpful_count}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Created</p>
                      <p className="font-medium">{new Date(selectedReview.created_at).toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Last Updated</p>
                      <p className="font-medium">{new Date(selectedReview.updated_at).toLocaleString()}</p>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div>
                  <h3 className="text-lg font-medium mb-3">Actions</h3>
                  <div className="flex gap-2 flex-wrap">
                    {selectedReview.status === 'pending' && (
                      <>
                        <button
                          onClick={() => {
                            updateReviewStatus(selectedReview.id, 'approved');
                            setSelectedReview({ ...selectedReview, status: 'approved' });
                          }}
                          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                        >
                          Approve Review
                        </button>
                        <button
                          onClick={() => {
                            updateReviewStatus(selectedReview.id, 'rejected');
                            setSelectedReview({ ...selectedReview, status: 'rejected' });
                          }}
                          className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                        >
                          Reject Review
                        </button>
                      </>
                    )}
                    {selectedReview.status !== 'flagged' && (
                      <button
                        onClick={() => {
                          updateReviewStatus(selectedReview.id, 'flagged');
                          setSelectedReview({ ...selectedReview, status: 'flagged' });
                        }}
                        className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
                      >
                        Flag Review
                      </button>
                    )}
                    <button
                      onClick={() => {
                        deleteReview(selectedReview.id);
                        setShowReviewModal(false);
                      }}
                      className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                    >
                      Delete Review
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
