"use client";

import {
  Activity,
  ChevronLeft,
  ChevronRight,
  Eye,
  MapPin,
  MoreHorizontal,
  Package,
  Plus,
  Search,
  Trash2,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";

import { CreateContentModal } from "@/components/admin/modal/CreateContentModal";
import { biovisionApi } from "@/lib/api-config";
import {
  advancedSearch,
  paginateItems,
  searchConfigs,
  sortItems,
} from "@/lib/search-utils";

interface ContentItem {
  id: string;
  type: string;
  category?: string;
  title: string;
  slug?: string;
  excerpt: string;
  body: string;
  status: "approved" | "pending" | "rejected" | "draft" | "published";
  author: string;
  publishedAt: string | null;
  viewCount: number;
  commentCount: number;
  createdAt: string;
  updatedAt: string;
}

interface DashboardStats {
  totalUsers: number;
  totalOutlets: number;
  totalProducts: number;
  usersGrowth: string;
  outletsGrowth: string;
  productsGrowth: string;
  surveyParticipation: number;
  newsletterGrowth: number;
}

export default function ContentPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [content, setContent] = useState<ContentItem[]>([]);
  const [dashboardStats, setDashboardStats] = useState<DashboardStats | null>(
    null
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilters, setActiveFilters] = useState<Record<string, any>>({});
  const [activeSortField, setActiveSortField] = useState("");
  const [activeSortDirection, setActiveSortDirection] = useState<
    "asc" | "desc"
  >("asc");
  const [activeTab, setActiveTab] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // Form state for add content
  const [formData, setFormData] = useState({
    title: "",
    excerpt: "",
    body: "",
    type: "article",
  });

  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    try {
      setLoading(true);
      setError(null);

      console.log("[CONTENT] Loading comprehensive data from all APIs...");

      // Load data from multiple endpoints in parallel including users
      const [
        productsRes,
        outletsRes,
        contentRes,
        newslettersRes,
        surveysRes,
        usersRes,
      ] = await Promise.allSettled([
        biovisionApi.getProducts(),
        biovisionApi.getOutlets(),
        biovisionApi.getContent(),
        biovisionApi.getNewsletters(),
        biovisionApi.getSurveys(),
        biovisionApi.getUsers(), // Add real user data
      ]);

      // Extract real data only - log failed requests but don't break
      const products =
        productsRes.status === "fulfilled" ? productsRes.value.data : [];
      const outlets =
        outletsRes.status === "fulfilled" ? outletsRes.value.data : [];
      const contentData =
        contentRes.status === "fulfilled" ? contentRes.value.data : [];
      const newsletters =
        newslettersRes.status === "fulfilled" && newslettersRes.value
          ? Array.isArray(newslettersRes.value)
            ? newslettersRes.value
            : newslettersRes.value.data ?? []
          : [];
      const surveys =
        surveysRes.status === "fulfilled" ? surveysRes.value.data : [];
      const users = usersRes.status === "fulfilled" ? usersRes.value.data : [];

      // Log failed requests for debugging
      if (productsRes.status === "rejected")
        console.warn("Products API failed:", productsRes.reason?.message);
      if (outletsRes.status === "rejected")
        console.warn("Outlets API failed:", outletsRes.reason?.message);
      if (contentRes.status === "rejected")
        console.warn("Content API failed:", contentRes.reason?.message);
      if (newslettersRes.status === "rejected")
        console.warn("Newsletters API failed:", newslettersRes.reason?.message);
      if (surveysRes.status === "rejected")
        console.warn("Surveys API failed:", surveysRes.reason?.message);
      if (usersRes.status === "rejected")
        console.warn("Users API failed:", usersRes.reason?.message);

      console.log("[CONTENT] Loaded data:", {
        products: products.length,
        outlets: outlets.length,
        content: contentData.length,
        newsletters: newsletters.length,
        surveys: surveys.length,
        users: users.length,
      });

      // Use real content data with minimal transformation - NO MOCK DATA
      const transformedContent: ContentItem[] = contentData.map(
        (item: any) => ({
          id: item.id,
          type: item.type,
          category: item.category,
          title: item.title,
          slug: item.slug,
          excerpt: item.excerpt,
          body: item.body,
          status:
            item.status === "published"
              ? "approved"
              : item.status === "draft"
              ? "pending"
              : item.status || "pending",
          author: item.authorId
            ? `Author ${item.authorId.slice(0, 8)}`
            : "Unknown Author",
          publishedAt: item.publishedAt,
          viewCount: item.viewCount,
          commentCount: item.commentCount,
          createdAt: item.createdAt,
          updatedAt: item.updatedAt,
        })
      );

      // Use real dashboard stats - ALL REAL DATA
      const stats: DashboardStats = {
        totalUsers: users.length, // Real user count from User Service API
        totalOutlets: outlets.length, // Real outlet count
        totalProducts: products.length, // Real product count
        usersGrowth:
          users.length > 0 ? `${users.length} active users` : "No data",
        outletsGrowth:
          outlets.length > 0 ? `${outlets.length} outlets` : "No data",
        productsGrowth:
          products.length > 0 ? `${products.length} products` : "No data",
        surveyParticipation: surveys.length, // Real survey count
        newsletterGrowth: newsletters.length, // Real newsletter count
      };

      setContent(transformedContent);
      setDashboardStats(stats);
    } catch (err) {
      console.error("[CONTENT] Error loading data:", err);
      setError("Failed to load content data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Content status management
  const handleStatusChange = async (
    contentId: string,
    newStatus: "approved" | "pending" | "rejected"
  ) => {
    try {
      console.log(`[CONTENT] Changing status for ${contentId} to ${newStatus}`);
      setContent((prev) =>
        prev.map((item) =>
          item.id === contentId ? { ...item, status: newStatus } : item
        )
      );
    } catch (err) {
      console.error("[CONTENT] Status change error:", err);
      setError("Failed to update content status");
    }
  };

  const handleDeleteContent = async (contentId: string) => {
    if (!confirm("Are you sure you want to delete this content?")) return;

    try {
      console.log(`[CONTENT] Deleting content ${contentId}`);
      setContent((prev) => prev.filter((item) => item.id !== contentId));
    } catch (err) {
      console.error("[CONTENT] Delete error:", err);
      setError("Failed to delete content");
    }
  };

  // Handle content creation success
  const handleContentCreated = () => {
    loadAllData(); // Refresh the content list
    setIsCreateModalOpen(false);
  };

  // Search and filter handlers
  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setCurrentPage(1);
  };

  const handleFilter = (filters: Record<string, any>) => {
    setActiveFilters(filters);
    setCurrentPage(1);
  };

  const handleSort = (field: string, direction: "asc" | "desc") => {
    setActiveSortField(field);
    setActiveSortDirection(direction);
    setCurrentPage(1);
  };

  // Apply search, filters, and sorting
  let filteredContent = advancedSearch(
    content,
    searchQuery,
    activeFilters,
    searchConfigs.content
  );

  // Filter by active tab category
  if (activeTab && activeTab !== "All") {
    filteredContent = filteredContent.filter(
      (item) =>
        item.type === activeTab ||
        (item as any).category === activeTab ||
        (item as any).metadata?.category === activeTab
    );
  }

  if (activeSortField) {
    filteredContent = sortItems(
      filteredContent,
      activeSortField,
      activeSortDirection
    );
  }

  // Get paginated results
  const paginationResult = paginateItems(
    filteredContent,
    currentPage,
    itemsPerPage
  );
  const {
    paginatedItems: paginatedContent,
    totalPages,
    startIndex,
    endIndex,
    totalItems,
  } = paginationResult;

  // Filter content by status for stats (and also by active category)
  const getFilteredContentByStatus = (status: string) => {
    let filtered = content.filter((item) => item.status === status);

    // Also filter by active tab category
    if (activeTab && activeTab !== "All") {
      filtered = filtered.filter(
        (item) =>
          item.type === activeTab ||
          item.category === activeTab ||
          (item as any).metadata?.category === activeTab
      );
    }

    return filtered;
  };

  const approvedContent = getFilteredContentByStatus("approved");
  const pendingContent = getFilteredContentByStatus("pending");
  const rejectedContent = getFilteredContentByStatus("rejected");

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#2E7D32] mx-auto mb-4"></div>
          <p className="text-gray-600">Loading content management...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex flex-col gap-2.5">
            <h1 className="text-[#2C2A29] text-3xl font-bold leading-normal tracking-[-0.96px]">
              Content Management
            </h1>
            <p className="text-[#2C2A29] text-xl font-normal leading-[150%]">
              Add, edit, schedule, and manage content.
            </p>
          </div>
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="flex items-center justify-center w-12 h-12 bg-[#2E7D32] rounded-full hover:bg-[#2E7D32]/90 transition-colors"
          >
            <Plus className="w-6 h-6 text-white" />
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        )}

        {/* Stats Cards - Clickable */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div
            className="bg-[#EBF5FF] rounded-lg p-4 border border-blue-200 cursor-pointer hover:shadow-md hover:border-blue-400 transition-all duration-200"
            onClick={() => (window.location.href = "/admin/users")}
          >
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-[#3B82F6]">Users</h3>
              <Users className="h-4 w-4 text-[#3B82F6]" />
            </div>
            <div className="flex items-end justify-between">
              <div>
                <p className="text-2xl font-bold text-[#3B82F6]">
                  {dashboardStats?.totalUsers?.toLocaleString() || "0"}
                </p>
                <p className="text-xs text-blue-600 mt-1">
                  {dashboardStats?.usersGrowth || "No data"}
                </p>
              </div>
            </div>
          </div>

          <div
            className="bg-[#FFF7ED] rounded-lg p-4 border border-orange-200 cursor-pointer hover:shadow-md hover:border-orange-400 transition-all duration-200"
            onClick={() => (window.location.href = "/admin/outlets")}
          >
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-[#F97316]">Outlets</h3>
              <MapPin className="h-4 w-4 text-[#F97316]" />
            </div>
            <div className="flex items-end justify-between">
              <div>
                <p className="text-2xl font-bold text-[#F97316]">
                  {dashboardStats?.totalOutlets?.toLocaleString() || "0"}
                </p>
                <p className="text-xs text-orange-600 mt-1">
                  {dashboardStats?.outletsGrowth || "No data"}
                </p>
              </div>
            </div>
          </div>

          <div
            className="bg-[#F3E8FF] rounded-lg p-4 border border-violet-200 cursor-pointer hover:shadow-md hover:border-violet-400 transition-all duration-200"
            onClick={() => (window.location.href = "/admin/products")}
          >
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-[#9333EA]">Products</h3>
              <Package className="h-4 w-4 text-[#9333EA]" />
            </div>
            <div className="flex items-end justify-between">
              <div>
                <p className="text-2xl font-bold text-[#9333EA]">
                  {dashboardStats?.totalProducts?.toLocaleString() || "0"}
                </p>
                <p className="text-xs text-violet-600 mt-1">
                  {dashboardStats?.productsGrowth || "No data"}
                </p>
              </div>
            </div>
          </div>

          <div
            className="bg-[#ECFDF5] rounded-lg p-4 border border-emerald-200 cursor-pointer hover:shadow-md hover:border-emerald-400 transition-all duration-200"
            onClick={() => (window.location.href = "/admin/activity")}
          >
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-[#10B981]">
                Recently Activity
              </h3>
              <Activity className="h-4 w-4 text-[#10B981]" />
            </div>
            <div className="space-y-2">
              <div className="flex items-start gap-2">
                <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <Users className="h-3 w-3 text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-gray-900 font-medium">
                    Recent content activity
                  </p>
                  <p className="text-xs text-gray-500 truncate">
                    {content.length} content items in system
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between pt-2">
                <p className="text-xs text-gray-500">
                  {content.length} total content items
                </p>
                <button className="text-xs bg-[#10B981] text-white px-2 py-1 rounded hover:bg-emerald-600 transition-colors">
                  View Content
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Charts Row - Clickable */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div
            className="bg-white rounded-lg p-4 border border-gray-200 cursor-pointer hover:shadow-md hover:border-green-300 transition-all duration-200"
            onClick={() => (window.location.href = "/admin/surveys")}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-gray-900">
                Survey Participation
              </h3>
              <MoreHorizontal className="h-4 w-4 text-gray-400" />
            </div>
            <div className="flex items-end justify-between mb-4">
              <div>
                <p className="text-2xl font-bold text-gray-900">
                  {dashboardStats?.surveyParticipation || 0}
                </p>
                <p className="text-xs text-gray-500">Total surveys</p>
              </div>
              <div className="h-16 w-32 bg-gradient-to-r from-[#22C55E]/20 to-[#22C55E]/40 rounded relative">
                <div className="absolute bottom-0 left-0 right-0 h-8 bg-[#22C55E] rounded-b opacity-80"></div>
              </div>
            </div>
          </div>

          <div
            className="bg-white rounded-lg p-4 border border-gray-200 cursor-pointer hover:shadow-md hover:border-green-300 transition-all duration-200"
            onClick={() => (window.location.href = "/admin/newsletter")}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-gray-900">
                Newsletter Growth
              </h3>
              <MoreHorizontal className="h-4 w-4 text-gray-400" />
            </div>
            <div className="flex items-end justify-between mb-4">
              <div>
                <p className="text-2xl font-bold text-gray-900">
                  {dashboardStats?.newsletterGrowth || 0}
                </p>
                <p className="text-xs text-gray-500">Total newsletters</p>
              </div>
              <div className="h-16 w-32 bg-gradient-to-r from-[#22C55E]/20 to-[#22C55E]/40 rounded relative">
                <div className="absolute bottom-0 left-0 right-0 h-8 bg-[#22C55E] rounded-b opacity-80"></div>
              </div>
            </div>
          </div>
        </div>

        {/* Tab Navigation with Category Filters */}
        <div className="mb-6">
          <div className="flex bg-gray-100 rounded-lg p-1 w-fit">
            {["All", "News", "Stories", "Learning", "Directory"].map((tab) => {
              // Count items in each category
              const categoryCount =
                tab === "All"
                  ? content.length
                  : content.filter(
                      (item) =>
                        item.type === tab ||
                        item.category === tab ||
                        (item as any).metadata?.category === tab
                    ).length;

              return (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2 text-sm font-medium rounded transition-colors flex items-center gap-2 ${
                    activeTab === tab
                      ? "bg-green-600 text-white"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  {tab}
                  <span
                    className={`text-xs px-1.5 py-0.5 rounded-full ${
                      activeTab === tab
                        ? "bg-green-500 text-white"
                        : "bg-gray-200 text-gray-600"
                    }`}
                  >
                    {categoryCount}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Kanban Board */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Approved Column */}
          <div className="bg-white rounded-lg border border-gray-200">
            <div className="p-4 border-b border-gray-200">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <h3 className="font-medium text-gray-900">Approved</h3>
                <span className="text-sm text-gray-500">
                  {approvedContent.length}
                </span>
              </div>
            </div>
            <div className="p-4 space-y-4 max-h-96 overflow-y-auto">
              {approvedContent.length > 0 ? (
                approvedContent.map((item) => (
                  <div
                    key={item.id}
                    className="bg-gray-50 rounded-lg p-3 border border-gray-200"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-medium text-gray-900 text-sm">
                        {item.title}
                      </h4>
                      <MoreHorizontal className="h-4 w-4 text-gray-400 cursor-pointer" />
                    </div>
                    <p className="text-xs text-gray-600 mb-3 line-clamp-2">
                      {item.excerpt}
                    </p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        <div className="w-4 h-4 bg-orange-400 rounded-full flex items-center justify-center">
                          <span className="text-xs text-white font-medium">
                            {item.author.charAt(0)}
                          </span>
                        </div>
                        <span className="text-xs text-gray-600">
                          Written by {item.author}
                        </span>
                      </div>
                      <div className="flex gap-1">
                        <button
                          onClick={() => console.log("Edit", item.id)}
                          className="text-xs text-blue-600 hover:bg-blue-50 px-2 py-1 rounded"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleStatusChange(item.id, "pending")}
                          className="text-xs text-yellow-600 hover:bg-yellow-50 px-2 py-1 rounded"
                        >
                          Suspend
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <p className="text-sm text-gray-500">No approved content</p>
                </div>
              )}
            </div>
          </div>

          {/* Pending Approval Column */}
          <div className="bg-white rounded-lg border border-gray-200">
            <div className="p-4 border-b border-gray-200">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                <h3 className="font-medium text-gray-900">Pending Approval</h3>
                <span className="text-sm text-gray-500">
                  {pendingContent.length}
                </span>
              </div>
            </div>
            <div className="p-4 space-y-4 max-h-96 overflow-y-auto">
              {pendingContent.length > 0 ? (
                pendingContent.map((item) => (
                  <div
                    key={item.id}
                    className="bg-gray-50 rounded-lg p-3 border border-gray-200"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-medium text-gray-900 text-sm">
                        {item.title}
                      </h4>
                      <MoreHorizontal className="h-4 w-4 text-gray-400 cursor-pointer" />
                    </div>
                    <p className="text-xs text-gray-600 mb-3 line-clamp-2">
                      {item.excerpt}
                    </p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        <div className="w-4 h-4 bg-orange-400 rounded-full flex items-center justify-center">
                          <span className="text-xs text-white font-medium">
                            {item.author.charAt(0)}
                          </span>
                        </div>
                        <span className="text-xs text-gray-600">
                          Written by {item.author}
                        </span>
                      </div>
                      <div className="flex gap-1">
                        <button
                          onClick={() =>
                            handleStatusChange(item.id, "approved")
                          }
                          className="text-xs text-green-600 hover:bg-green-50 px-2 py-1 rounded"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() =>
                            handleStatusChange(item.id, "rejected")
                          }
                          className="text-xs text-red-600 hover:bg-red-50 px-2 py-1 rounded"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <p className="text-sm text-gray-500">No pending content</p>
                </div>
              )}
            </div>
          </div>

          {/* Rejected Column */}
          <div className="bg-white rounded-lg border border-gray-200">
            <div className="p-4 border-b border-gray-200">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                <h3 className="font-medium text-gray-900">Rejected</h3>
                <span className="text-sm text-gray-500">
                  {rejectedContent.length}
                </span>
              </div>
            </div>
            <div className="p-4 space-y-4 max-h-96 overflow-y-auto">
              {rejectedContent.length > 0 ? (
                rejectedContent.map((item) => (
                  <div
                    key={item.id}
                    className="bg-gray-50 rounded-lg p-3 border border-gray-200"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-medium text-gray-900 text-sm">
                        {item.title}
                      </h4>
                      <MoreHorizontal className="h-4 w-4 text-gray-400 cursor-pointer" />
                    </div>
                    <p className="text-xs text-gray-600 mb-3 line-clamp-2">
                      {item.excerpt}
                    </p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        <div className="w-4 h-4 bg-orange-400 rounded-full flex items-center justify-center">
                          <span className="text-xs text-white font-medium">
                            {item.author.charAt(0)}
                          </span>
                        </div>
                        <span className="text-xs text-gray-600">
                          Written by {item.author}
                        </span>
                      </div>
                      <div className="flex gap-1">
                        <button
                          onClick={() =>
                            handleStatusChange(item.id, "approved")
                          }
                          className="text-xs text-green-600 hover:bg-green-50 px-2 py-1 rounded"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handleDeleteContent(item.id)}
                          className="text-xs text-red-600 hover:bg-red-50 px-2 py-1 rounded"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <p className="text-sm text-gray-500">No rejected content</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* All Resources Table */}
        <div className="bg-white rounded-lg border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                All Resources
              </h3>
              <button
                onClick={() => setIsCreateModalOpen(true)}
                className="flex items-center justify-center w-8 h-8 bg-[#2E7D32] rounded-full hover:bg-[#2E7D32]/90 transition-colors"
              >
                <Plus className="w-4 h-4 text-white" />
              </button>
            </div>

            {/* Search */}
            <div className="mb-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search content..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase">
                    ID
                  </th>
                  <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase">
                    Author
                  </th>
                  <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase">
                    Title
                  </th>
                  <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase">
                    Approved by
                  </th>
                  <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase">
                    Status
                  </th>
                  <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {paginatedContent.map((item, index) => (
                  <tr
                    key={item.id}
                    className="border-b border-gray-100 hover:bg-gray-50"
                  >
                    <td className="py-4 px-6 text-sm text-gray-900">
                      {startIndex + index + 1}
                    </td>
                    <td className="py-4 px-6 text-sm text-gray-600">
                      {item.author}
                    </td>
                    <td className="py-4 px-6 text-sm text-gray-900 max-w-xs truncate">
                      {item.title}
                    </td>
                    <td className="py-4 px-6 text-sm text-gray-600">System</td>
                    <td className="py-4 px-6">
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                          item.status === "approved"
                            ? "text-green-700 bg-green-100"
                            : item.status === "pending"
                            ? "text-yellow-700 bg-yellow-100"
                            : "text-red-700 bg-red-100"
                        }`}
                      >
                        {item.status.charAt(0).toUpperCase() +
                          item.status.slice(1)}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2">
                        <button className="p-1 text-green-600 hover:bg-green-50 rounded">
                          <Eye className="h-4 w-4" />
                        </button>
                        <button className="p-1 text-red-600 hover:bg-red-50 rounded">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="p-4 border-t border-gray-200 flex items-center justify-between">
            <div className="text-sm text-gray-600">
              Showing {startIndex + 1} to{" "}
              {Math.min(startIndex + itemsPerPage, totalItems)} of {totalItems}{" "}
              items
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="p-1 text-gray-400 hover:text-gray-600 disabled:opacity-50"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              {Array.from(
                { length: Math.min(totalPages, 5) },
                (_, i) => i + 1
              ).map((page) => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`w-8 h-8 text-sm rounded ${
                    currentPage === page
                      ? "bg-green-600 text-white"
                      : "text-gray-600 hover:bg-gray-100"
                  }`}
                >
                  {page}
                </button>
              ))}
              <button
                onClick={() =>
                  setCurrentPage((prev) => Math.min(totalPages, prev + 1))
                }
                disabled={currentPage === totalPages}
                className="p-1 text-gray-400 hover:text-gray-600 disabled:opacity-50"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Create Content Modal */}
      <CreateContentModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSuccess={handleContentCreated}
      />
    </div>
  );
}
