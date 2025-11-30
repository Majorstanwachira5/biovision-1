"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { biovisionApi } from "@/lib/api-config";
import { Loader2, AlertTriangle, FileText, Calendar, User, ArrowLeft } from "lucide-react";

interface ContentActivity {
  id: string;
  title: string;
  author: string;
  category: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export default function ActivitiesPage() {
  const router = useRouter();
  const [activities, setActivities] = useState<ContentActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadActivities();
  }, []);

  const loadActivities = async () => {
    try {
      setLoading(true);
      setError(null);

      if (!biovisionApi) {
        throw new Error("API client is not initialized");
      }

      console.log("[ACTIVITIES] Fetching content activities...");
      const response = await biovisionApi.getContent();

      if (!response) {
        throw new Error("No response from API");
      }

      const contentData = response.data || [];

      // Sort by creation date (most recent first)
      const sortedActivities = Array.isArray(contentData) ? contentData
        .map((item: any) => ({
          id: item.id,
          title: item.title || "Untitled Content",
          author: typeof item.author === 'object' && item.author !== null
            ? (item.author.firstName && item.author.lastName
              ? `${item.author.firstName} ${item.author.lastName}`
              : item.author.email || "Unknown Author")
            : (item.author || "Unknown Author"),
          category: item.category || "general",
          status: item.status || "draft",
          createdAt: item.createdAt || item.created_at || new Date().toISOString(),
          updatedAt: item.updatedAt || item.updated_at || new Date().toISOString(),
        }))
        .sort((a, b) => {
          const dateA = new Date(a.createdAt).getTime();
          const dateB = new Date(b.createdAt).getTime();
          return (isNaN(dateB) ? 0 : dateB) - (isNaN(dateA) ? 0 : dateA);
        }) : [];

      setActivities(sortedActivities);
      console.log("[ACTIVITIES] Loaded activities:", sortedActivities.length);
    } catch (err) {
      console.error("[ACTIVITIES] Error loading activities:", err);
      setError("Failed to load activities. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const formatTimeAgo = (dateString: string) => {
    if (!dateString) return "Unknown";
    const now = new Date();
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "Invalid Date";

    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));

    if (diffInMinutes < 1) return "Just now";
    if (diffInMinutes < 60) return `${diffInMinutes} minutes ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)} hours ago`;
    if (diffInMinutes < 10080) return `${Math.floor(diffInMinutes / 1440)} days ago`;
    return date.toLocaleDateString();
  };

  const formatDateTime = (dateString: string) => {
    if (!dateString) return "Unknown";
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "Invalid Date";

    return date.toLocaleString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
      weekday: 'short',
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const getActivityIcon = (category: string) => {
    if (!category) return '📄';
    switch (category.toLowerCase()) {
      case 'news':
        return '📰';
      case 'stories':
        return '📖';
      case 'learning':
        return '🎓';
      default:
        return '📄';
    }
  };

  const getStatusColor = (status: string) => {
    if (!status) return 'text-gray-600 bg-gray-100';
    switch (status.toLowerCase()) {
      case 'published':
        return 'text-green-600 bg-green-100';
      case 'draft':
        return 'text-yellow-600 bg-yellow-100';
      case 'pending':
        return 'text-blue-600 bg-blue-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F7F8FA] flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-green-500 mx-auto mb-4" />
          <h2 className="text-lg font-semibold text-gray-900 mb-2">
            Loading Activities...
          </h2>
          <p className="text-gray-600">Fetching recent content activities...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#F7F8FA] flex items-center justify-center">
        <div className="text-center">
          <AlertTriangle className="h-16 w-16 text-red-600 mx-auto mb-4" />
          <h2 className="text-lg font-semibold text-gray-900 mb-2">
            Error Loading Activities
          </h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={loadActivities}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F8FA]">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="px-8 py-6">
          <div className="flex items-center gap-4 mb-2">
            <button
              onClick={() => router.back()}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="h-5 w-5 text-gray-600" />
            </button>
            <h1 className="text-2xl font-semibold text-gray-800">
              Recent Activities
            </h1>
          </div>
          <p className="text-sm text-gray-500 ml-12">
            All recent content submissions and updates from your platform
          </p>
        </div>
      </div>

      {/* Activities List */}
      <div className="px-8 py-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">
                Content Activities
              </h2>
              <span className="text-sm text-gray-500">
                {activities.length} total activities
              </span>
            </div>
          </div>

          <div className="divide-y divide-gray-200">
            {activities.length > 0 ? (
              activities.map((activity, index) => (
                activity ? (
                  <div key={activity.id || index} className="p-6 hover:bg-gray-50 transition-colors">
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0">
                        <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center text-lg">
                          {getActivityIcon(activity.category)}
                        </div>
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="text-gray-500 text-xs mb-1">
                              {formatDateTime(activity.createdAt)}
                            </div>
                            <div className="text-gray-900 font-semibold mb-2 text-sm">
                              {activity.author} submitted a new {activity.category}
                            </div>
                            <div className="text-gray-600 text-sm mb-3">
                              "{activity.title}" - Kindly check the requirements and terms of work and make sure everything is right.
                            </div>
                            <div className="flex items-center gap-4 text-xs text-gray-500">
                              <span className="flex items-center gap-1">
                                <FileText className="h-3 w-3" />
                                {activity.category}
                              </span>
                              <span className="flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                {formatTimeAgo(activity.createdAt)}
                              </span>
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(activity.status)}`}>
                                {activity.status}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : null))
            ) : (
              <div className="p-12 text-center text-gray-500">
                <FileText className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p className="text-lg font-medium mb-2">No activities found</p>
                <p className="text-sm">Recent content activities will appear here</p>
              </div>
            )}
          </div>

          {/* Footer Summary */}
          {activities.length > 0 && (
            <div className="p-6 bg-gray-50 border-t border-gray-200">
              <div className="flex items-center justify-between text-sm text-gray-600">
                <span>
                  There have been {activities.filter(a => {
                    const today = new Date();
                    const activityDate = new Date(a.createdAt);
                    return activityDate.toDateString() === today.toDateString();
                  }).length} uploads today
                </span>
                <button
                  onClick={() => router.push('/admin/content')}
                  className="text-[#22C55E] hover:text-[#16A34A] font-medium"
                >
                  Manage Content →
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}