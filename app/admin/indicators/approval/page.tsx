"use client";

import { biovisionApi } from "@/lib/api-config";
import {
    CheckCircle,
    Clock,
    Filter,
    Search,
    TrendingUp,
    XCircle
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface IndicatorData {
  id: string;
  indicatorId: string;
  indicator: {
    id: string;
    name: string;
    type: string;
    unit: string;
    project: {
      id: string;
      title: string;
    };
  };
  value: number;
  period: string;
  submittedBy: {
    id: string;
    first_name: string;
    last_name: string;
    email: string;
  };
  submittedAt: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  comments?: string;
  reviewedBy?: {
    id: string;
    first_name: string;
    last_name: string;
  };
  reviewedAt?: string;
  reviewComments?: string;
}

export default function IndicatorApprovalPage() {
  const router = useRouter();
  const [pendingData, setPendingData] = useState<IndicatorData[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("PENDING");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedItem, setSelectedItem] = useState<IndicatorData | null>(null);
  const [showReviewModal, setShowReviewModal] = useState(false);

  useEffect(() => {
    fetchPendingData();
  }, [statusFilter]);

  const fetchPendingData = async () => {
    try {
      setLoading(true);
      // Fetch indicator data submissions
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/indicators/data?status=${statusFilter}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setPendingData(data.data || []);
      }
    } catch (error) {
      console.error("Failed to fetch indicator data:", error);
      setPendingData([]);
    } finally {
      setLoading(false);
    }
  };

  const handleReview = (item: IndicatorData) => {
    setSelectedItem(item);
    setShowReviewModal(true);
  };

  const handleApprove = async (
    dataId: string,
    comments: string = ""
  ) => {
    try {
      const response = await biovisionApi.approveIndicatorData(dataId, {
        status: "APPROVED",
        comments,
      });

      if (response.success) {
        fetchPendingData();
        setShowReviewModal(false);
        setSelectedItem(null);
      }
    } catch (error) {
      console.error("Failed to approve:", error);
      alert("Failed to approve indicator data. Please try again.");
    }
  };

  const handleReject = async (dataId: string, comments: string) => {
    if (!comments.trim()) {
      alert("Please provide a reason for rejection");
      return;
    }

    try {
      const response = await biovisionApi.approveIndicatorData(dataId, {
        status: "REJECTED",
        comments,
      });

      if (response.success) {
        fetchPendingData();
        setShowReviewModal(false);
        setSelectedItem(null);
      }
    } catch (error) {
      console.error("Failed to reject:", error);
      alert("Failed to reject indicator data. Please try again.");
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "APPROVED":
        return (
          <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium flex items-center gap-1">
            <CheckCircle className="w-3 h-3" />
            Approved
          </span>
        );
      case "REJECTED":
        return (
          <span className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-xs font-medium flex items-center gap-1">
            <XCircle className="w-3 h-3" />
            Rejected
          </span>
        );
      default:
        return (
          <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-medium flex items-center gap-1">
            <Clock className="w-3 h-3" />
            Pending
          </span>
        );
    }
  };

  const filteredData = pendingData.filter(
    (item) =>
      item.indicator.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.indicator.project.title
        .toLowerCase()
        .includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <h1 className="text-2xl font-bold text-gray-900">
          Indicator Data Approval
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Review and approve indicator data submissions
        </p>
      </div>

      {/* Stats */}
      <div className="px-6 py-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-lg p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Pending Review</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {pendingData.filter((d) => d.status === "PENDING").length}
                </p>
              </div>
              <Clock className="w-8 h-8 text-yellow-500" />
            </div>
          </div>

          <div className="bg-white rounded-lg p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Approved Today</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {
                    pendingData.filter(
                      (d) =>
                        d.status === "APPROVED" &&
                        d.reviewedAt &&
                        new Date(d.reviewedAt).toDateString() ===
                          new Date().toDateString()
                    ).length
                  }
                </p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-500" />
            </div>
          </div>

          <div className="bg-white rounded-lg p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Rejected</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {pendingData.filter((d) => d.status === "REJECTED").length}
                </p>
              </div>
              <XCircle className="w-8 h-8 text-red-500" />
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white p-4 rounded-lg shadow-sm mb-6 flex gap-4 items-center">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search indicators or projects..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-500" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option value="PENDING">Pending</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
              <option value="ALL">All Status</option>
            </select>
          </div>
        </div>

        {/* Data List */}
        <div className="bg-white rounded-lg shadow-sm">
          {loading ? (
            <div className="p-12 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
              <p className="mt-4 text-gray-500">Loading submissions...</p>
            </div>
          ) : filteredData.length === 0 ? (
            <div className="p-12 text-center">
              <TrendingUp className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No submissions found
              </h3>
              <p className="text-gray-500">
                {statusFilter === "PENDING"
                  ? "All indicator data has been reviewed"
                  : "No submissions match your filters"}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {filteredData.map((item) => (
                <div
                  key={item.id}
                  className="p-6 hover:bg-gray-50 transition cursor-pointer"
                  onClick={() => handleReview(item)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold text-gray-900">
                          {item.indicator.name}
                        </h3>
                        {getStatusBadge(item.status)}
                      </div>

                      <p className="text-sm text-gray-600 mb-3">
                        {item.indicator.project.title}
                      </p>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <p className="text-gray-500">Value</p>
                          <p className="font-semibold text-gray-900">
                            {item.value} {item.indicator.unit}
                          </p>
                        </div>
                        <div>
                          <p className="text-gray-500">Period</p>
                          <p className="font-semibold text-gray-900">
                            {item.period}
                          </p>
                        </div>
                        <div>
                          <p className="text-gray-500">Submitted By</p>
                          <p className="font-semibold text-gray-900">
                            {item.submittedBy.first_name}{" "}
                            {item.submittedBy.last_name}
                          </p>
                        </div>
                        <div>
                          <p className="text-gray-500">Submitted</p>
                          <p className="font-semibold text-gray-900">
                            {new Date(item.submittedAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>

                      {item.comments && (
                        <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                          <p className="text-xs text-gray-500 mb-1">
                            Submission Comments:
                          </p>
                          <p className="text-sm text-gray-700">
                            {item.comments}
                          </p>
                        </div>
                      )}

                      {item.reviewComments && (
                        <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                          <p className="text-xs text-blue-600 mb-1">
                            Review Comments:
                          </p>
                          <p className="text-sm text-gray-700">
                            {item.reviewComments}
                          </p>
                          {item.reviewedBy && (
                            <p className="text-xs text-gray-500 mt-2">
                              Reviewed by {item.reviewedBy.first_name}{" "}
                              {item.reviewedBy.last_name} on{" "}
                              {item.reviewedAt &&
                                new Date(item.reviewedAt).toLocaleDateString()}
                            </p>
                          )}
                        </div>
                      )}
                    </div>

                    {item.status === "PENDING" && (
                      <div className="flex gap-2 ml-4">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleReview(item);
                          }}
                          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition text-sm"
                        >
                          Review
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Review Modal */}
      {showReviewModal && selectedItem && (
        <ReviewModal
          item={selectedItem}
          onApprove={handleApprove}
          onReject={handleReject}
          onClose={() => {
            setShowReviewModal(false);
            setSelectedItem(null);
          }}
        />
      )}
    </div>
  );
}

// Review Modal Component
function ReviewModal({
  item,
  onApprove,
  onReject,
  onClose,
}: {
  item: IndicatorData;
  onApprove: (id: string, comments: string) => void;
  onReject: (id: string, comments: string) => void;
  onClose: () => void;
}) {
  const [comments, setComments] = useState("");
  const [action, setAction] = useState<"approve" | "reject" | null>(null);

  const handleSubmit = () => {
    if (action === "approve") {
      onApprove(item.id, comments);
    } else if (action === "reject") {
      onReject(item.id, comments);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <h2 className="text-xl font-bold mb-4">Review Indicator Data</h2>

        <div className="space-y-4 mb-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-500">Indicator</p>
              <p className="font-semibold">{item.indicator.name}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Project</p>
              <p className="font-semibold">{item.indicator.project.title}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Value</p>
              <p className="font-semibold">
                {item.value} {item.indicator.unit}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Period</p>
              <p className="font-semibold">{item.period}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Submitted By</p>
              <p className="font-semibold">
                {item.submittedBy.first_name} {item.submittedBy.last_name}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Submitted Date</p>
              <p className="font-semibold">
                {new Date(item.submittedAt).toLocaleDateString()}
              </p>
            </div>
          </div>

          {item.comments && (
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-500 mb-1">Submission Comments:</p>
              <p className="text-sm text-gray-700">{item.comments}</p>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Review Comments {action === "reject" && "*"}
            </label>
            <textarea
              rows={4}
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              placeholder={
                action === "reject"
                  ? "Please provide a reason for rejection..."
                  : "Add any comments or feedback (optional)..."
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              setAction("reject");
              handleSubmit();
            }}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition flex items-center gap-2"
          >
            <XCircle className="w-4 h-4" />
            Reject
          </button>
          <button
            onClick={() => {
              setAction("approve");
              handleSubmit();
            }}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition flex items-center gap-2"
          >
            <CheckCircle className="w-4 h-4" />
            Approve
          </button>
        </div>
      </div>
    </div>
  );
}
