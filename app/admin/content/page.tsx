"use client";

import {
    Activity,
    AlertTriangle,
    Calendar,
    CheckCircle,
    ChevronLeft,
    ChevronRight,
    Clock,
    Edit2,
    Eye,
    FileText,
    Package,
    Plus,
    Search,
    Star,
    Trash2,
    XCircle,
} from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import { CreateContentModal } from "@/components/admin/modal/CreateContentModal";
import EditContentModal from "@/components/admin/modal/EditContentModal";
import ViewContentModal from "@/components/admin/modal/ViewContentModal";
import { useDraftManager } from "@/hooks/useDraftManager";
import { useGrowthRate } from "@/hooks/useGrowthRate";
import { biovisionApi } from "@/lib/api-config";
import {
    components,
    errorStates,
    pagination,
    typography,
} from "@/lib/biovision5-design";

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
  isFeatured: boolean;
}

interface ContentStats {
  total: number;
  published: number;
  draft: number;
  pending: number;
  totalViews: number;
}

export default function ContentPage() {
  const [loading, setLoading] = useState(false); // Never show loading
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [content, setContent] = useState<ContentItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedContent, setSelectedContent] = useState<ContentItem | null>(
    null
  );
  const [selectedContentIds, setSelectedContentIds] = useState<string[]>([]);
  const itemsPerPage = 10;

  // Local Draft Manager (for content creation/editing)
  const {
    currentDraft,
    setCurrentDraft,
    isSaving,
    activeDrafts,
    trashedDrafts,
    restoreDraft,
    deleteDraftPermanently,
    trashDraft,
    createNewDraft,
  } = useDraftManager("content-drafts", { title: "", excerpt: "", body: "" });

  // Calculate growth rates
  const totalGrowth = useGrowthRate(content, "createdAt");
  const publishedContent = content.filter(
    (c) => c.status === "published" || c.status === "approved"
  );
  const publishedGrowth = useGrowthRate(publishedContent, "createdAt");
  const pendingContent = content.filter((c) => c.status === "pending");
  const pendingGrowth = useGrowthRate(pendingContent, "createdAt");

  // Calculate stats
  const stats: ContentStats = {
    total: content.length,
    published: publishedContent.length,
    draft: content.filter((c) => c.status === "draft").length,
    pending: pendingContent.length,
    totalViews: content.reduce((acc, c) => acc + c.viewCount, 0),
  };

  const searchParams = useSearchParams();

  useEffect(() => {
    loadAllData();

    // Handle URL parameters for filtering
    const statusParam = searchParams.get("status");
    const categoryParam = searchParams.get("category");

    if (statusParam) {
      setStatusFilter(statusParam);
    }

    if (categoryParam) {
      setCategoryFilter(categoryParam);
    }
  }, [searchParams]);

  const loadAllData = async () => {
    try {
      setError(null);

      console.log("[CONTENT] Loading comprehensive data from all APIs...");

      // Load content data
      const contentRes = await biovisionApi.getContent();
      const contentData = contentRes.data || [];

      console.log("[CONTENT] Loaded data:", {
        content: contentData.length,
      });

      // Transform content data with minimal transformation - NO MOCK DATA
      const transformedContent: ContentItem[] = contentData.map(
        (item: any) => ({
          id: item.id,
          type: item.type || "article",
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
          viewCount: item.viewCount || 0,
          commentCount: item.commentCount || 0,
          createdAt: item.createdAt,
          updatedAt: item.updatedAt,
          isFeatured: item.isFeatured || false,
        })
      );

      setContent(transformedContent);
    } catch (err) {
      console.error("[CONTENT] Error loading data:", err);
      setError("Failed to load content data. Please try again.");
    }
  };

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
      setSuccessMessage(`Content status updated to ${newStatus}!`);
    } catch (err) {
      console.error("[CONTENT] Status change error:", err);
      setError("Failed to update content status");
    }
  };

  const handleDeleteContent = async (contentId: string) => {
    if (!confirm("Are you sure you want to delete this content?")) return;

    try {
      console.log(`[CONTENT] Deleting content ${contentId}`);
      const response = await biovisionApi.deleteContent(contentId);
      if (response.success || response.message?.includes("not found")) {
        setContent((prev) => prev.filter((item) => item.id !== contentId));
        setSuccessMessage("Content deleted successfully!");
      } else {
        throw new Error(response.message || "An unknown error occurred");
      }
    } catch (err) {
      console.error("[CONTENT] Delete error:", err);
      if (err instanceof Error && err.message.includes("not found")) {
        // If the record is already gone from the DB, just remove it from the UI.
        setContent((prev) => prev.filter((item) => item.id !== contentId));
        setSuccessMessage("Content was already deleted.");
      } else {
        setError("Failed to delete content. Please try again.");
      }
    }
  };

  const handleToggleFeatured = async (contentId: string) => {
    try {
      await biovisionApi.toggleFeatured(contentId);
      setContent((prev) =>
        prev.map((item) =>
          item.id === contentId ? { ...item, isFeatured: !item.isFeatured } : item
        )
      );
      setSuccessMessage("Content featured status updated!");
    } catch (err) {
      console.error("[CONTENT] Toggle featured error:", err);
      setError("Failed to update featured status.");
    }
  };

  const handleContentCreated = () => {
    loadAllData();
    setIsCreateModalOpen(false);
    setSuccessMessage("Content created successfully!");
  };

  const handleViewContent = (content: ContentItem) => {
    setSelectedContent(content);
    setIsViewModalOpen(true);
  };

  const handleEditContent = (content: ContentItem) => {
    setSelectedContent(content);
    setIsEditModalOpen(true);
  };

  const handleEditSave = (updatedContent: Partial<ContentItem>) => {
    if (selectedContent) {
      biovisionApi
        .updateContent(selectedContent.id, updatedContent)
        .then(() => {
          // Update the content in the state
          setContent((prev) =>
            prev.map((item) =>
              item.id === selectedContent.id
                ? {
                  ...item,
                  ...updatedContent,
                  updatedAt: new Date().toISOString(),
                }
                : item
            )
          );
          setSuccessMessage("Content updated successfully!");
          closeEditModal();
        })
        .catch((err) => {
          console.error("[CONTENT] Update error:", err);
          setError("Failed to update content. Please try again.");
        });
    }
  };

  const handleEditSuccess = () => {
    loadAllData();
    setIsEditModalOpen(false);
    setSelectedContent(null);
    setSuccessMessage("Content updated successfully!");
  };

  const closeViewModal = () => {
    setIsViewModalOpen(false);
    setSelectedContent(null);
  };

  const closeEditModal = () => {
    setIsEditModalOpen(false);
    setSelectedContent(null);
  };

  // Clear messages after delay
  useEffect(() => {
    if (error || successMessage) {
      const timer = setTimeout(() => {
        setError(null);
        setSuccessMessage(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [error, successMessage]);

  // Filter and paginate content
  const filteredContent = content.filter((item) => {
    const matchesSearch =
      !searchQuery ||
      item.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.excerpt?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.author?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = !statusFilter || item.status === statusFilter;

    const matchesCategory =
      !categoryFilter ||
      (item.category && item.category.toLowerCase() === categoryFilter) ||
      (item.type && item.type.toLowerCase() === categoryFilter);

    return matchesSearch && matchesStatus && matchesCategory;
  });

  const totalPages = Math.ceil(filteredContent.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedContent = filteredContent.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  // No loading state - page shows immediately

  // Error state
  if (error && content.length === 0) {
    return (
      <div className={errorStates.container}>
        <div className="text-center">
          <AlertTriangle className={errorStates.icon} />
          <h2 className={errorStates.title}>Error Loading Content</h2>
          <p className={errorStates.message}>{error}</p>
          <button onClick={loadAllData} className={components.button.primary}>
            Retry
          </button>
        </div>
      </div>
    );
  }

  const getContentTypeIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case "article":
        return <FileText className="h-4 w-4" />;
      case "blog":
        return <Calendar className="h-4 w-4" />;
      case "guide":
        return <Activity className="h-4 w-4" />;
      default:
        return <Package className="h-4 w-4" />;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "published":
      case "approved":
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case "pending":
      case "draft":
        return <Clock className="h-4 w-4 text-yellow-600" />;
      case "rejected":
        return <XCircle className="h-4 w-4 text-red-600" />;
      default:
        return <Clock className="h-4 w-4 text-gray-600" />;
    }
  };

  return (
    <div className="flex w-full min-h-screen flex-col items-start gap-5 px-6 bg-admin-primary font-sans">
      {/* BioVision5 Elegant Header */}
      <section className="relative w-full flex items-center justify-between pt-6">
        <div className="flex flex-col">
          <h1 className={typography.pageTitle}>Content Management</h1>
          <p className={typography.pageSubtitle}>
            Create, review, and manage all content across your platform.
          </p>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <input
            type="text"
            placeholder="Search content..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-96 pl-10 px-4 py-2 bg-white border-0 rounded-lg focus:ring-2 focus:ring-[#2E7D32] outline-none transition-all"
          />
        </div>
      </section>

      {/* Success/Error Messages */}
      {(error || successMessage) && (
        <div className="w-full">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
              {error}
            </div>
          )}
          {successMessage && (
            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
              {successMessage}
            </div>
          )}
        </div>
      )}

      {/* Stats Cards with biovision5 design */}
      <div className="flex flex-col justify-center items-start gap-[20px] w-full">
        <div className="flex flex-col lg:flex-row justify-between items-start w-full gap-[20px]">
          {/* Stats Cards */}
          <div className="flex flex-1 flex-col items-start gap-[10px] w-full">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-[20px] w-full min-w-0">
              <div
                className="flex w-full min-w-[200px] h-[160px] p-[16px_16px_24px] flex-col justify-center items-start gap-[18px] rounded-[10px] border border-[#2C2A29]/10 bg-[#FFFDF7] shadow-[1px_6px_10px_0px_rgba(0,0,0,0.04)] cursor-pointer hover:shadow-lg transition-shadow"
                onClick={() => {
                  setStatusFilter("");
                  setCategoryFilter("");
                  setCurrentPage(1);
                }}
              >
                <div className="text-[#2C2A29] font-helvetica text-[18px] font-medium leading-[28px]">
                  Total Content
                </div>
                <div className="text-[#2C2A29] font-helvetica text-[36px] font-medium leading-[28px]">
                  {stats.total}
                </div>
                <div className="text-[#6BBF6F] font-helvetica text-[16px] font-normal leading-[24px]">
                  {totalGrowth.growthRate}% growth today
                </div>
              </div>

              <div
                className="flex w-full min-w-[200px] h-[160px] p-[16px_16px_24px] flex-col justify-center items-start gap-[18px] rounded-[10px] border border-[#2C2A29]/10 bg-[#F8FFEF] shadow-[1px_6px_10px_0px_rgba(0,0,0,0.04)] cursor-pointer hover:shadow-lg transition-shadow"
                onClick={() => {
                  setStatusFilter("published");
                  setCategoryFilter("");
                  setCurrentPage(1);
                }}
              >
                <div className="text-[#2C2A29] font-helvetica text-[18px] font-medium leading-[28px]">
                  Published
                </div>
                <div className="text-[#2C2A29] font-helvetica text-[36px] font-medium leading-[28px]">
                  {stats.published}
                </div>
                <div className="text-[#6BBF6F] font-helvetica text-[16px] font-normal leading-[24px]">
                  {publishedGrowth.growthRate}% growth today
                </div>
              </div>

              <div
                className="flex w-full min-w-[200px] h-[160px] p-[16px_16px_24px] flex-col justify-center items-start gap-[18px] rounded-[10px] border border-[#2C2A29]/10 bg-[#DFF1FF] shadow-[1px_6px_10px_0px_rgba(0,0,0,0.04)] cursor-pointer hover:shadow-lg transition-shadow"
                onClick={() => {
                  setStatusFilter("pending");
                  setCategoryFilter("");
                  setCurrentPage(1);
                }}
              >
                <div className="text-[#2C2A29] font-helvetica text-[18px] font-medium leading-[28px]">
                  Pending
                </div>
                <div className="text-[#2C2A29] font-helvetica text-[36px] font-medium leading-[28px]">
                  {stats.pending}
                </div>
                <div className="text-[#6BBF6F] font-helvetica text-[16px] font-normal leading-[24px]">
                  {pendingGrowth.growthRate}% growth today
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Category Filter Buttons */}
      <div className="w-full mb-4">
        <div className="flex gap-3">
          <button
            onClick={() => {
              setCategoryFilter("");
              setCurrentPage(1);
            }}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${categoryFilter === ""
              ? "bg-green-600 text-white"
              : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
          >
            All
          </button>
          {["News", "Stories", "Learning", "Directory"].map((category) => (
            <button
              key={category}
              onClick={() => {
                setCategoryFilter(category.toLowerCase());
                setCurrentPage(1);
              }}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${categoryFilter === category.toLowerCase()
                ? "bg-green-600 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* Actions and Search Section */}
      <div className="w-full mb-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex w-full items-center">
            <div className={typography.sectionTitle}>All Content</div>
          </div>
          <div className="flex items-center gap-3">
            <select
              value={statusFilter || "all"}
              onChange={(e) =>
                setStatusFilter(e.target.value === "all" ? "" : e.target.value)
              }
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option value="all">All Status</option>
              <option value="published">Published</option>
              <option value="pending">Pending</option>
              <option value="draft">Draft</option>
              <option value="rejected">Rejected</option>
            </select>
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="text-white text-center font-helvetica text-[14px] font-medium leading-normal flex h-[38px] px-4 py-[10px] justify-center items-center gap-[10px] rounded-[20px] bg-[#2E7D32] whitespace-nowrap hover:bg-[#1B5E20] transition-colors"
            >
              <Plus className="h-4 w-4" />
              Create Content
            </button>
          </div>
        </div>
      </div>

      {/* BioVision5 Responsive Content Table */}
      <div className="w-full">
        <div className="w-full bg-white font-sans">
          {/* Desktop Table View */}
          <div className="hidden lg:block w-full">
            {/* Header */}
            <div className="bg-[#f8f8f8] border border-[#eaeaea] rounded-t-md flex items-center px-4 py-3 text-sm font-semibold text-[#1e1e1e] leading-[1.14]">
              <div className="w-12 flex-shrink-0">
                <input
                  type="checkbox"
                  checked={
                    selectedContentIds.length === paginatedContent.length &&
                    paginatedContent.length > 0
                  }
                  onChange={(e) => {
                    if (e.target.checked) {
                      setSelectedContentIds(
                        paginatedContent.map((item) => item.id)
                      );
                    } else {
                      setSelectedContentIds([]);
                    }
                  }}
                  className="rounded border-gray-300"
                />
              </div>
              <div className="w-16 flex-shrink-0">#</div>
              <div className="flex-1 min-w-0 pr-6">Content</div>
              <div className="w-32 flex-shrink-0">Type</div>
              <div className="w-32 flex-shrink-0">Author</div>
              <div className="w-28 flex-shrink-0 text-center">Status</div>
              <div className="w-24 flex-shrink-0 text-center">Views</div>
              <div className="w-20 flex-shrink-0 text-center">Featured</div>
              <div className="w-40 flex-shrink-0 text-center">Actions</div>
            </div>

            {/* Rows */}
            <div className="border-l border-r border-[#eaeaea]">
              {paginatedContent.map((item, index) => (
                <div
                  key={item.id}
                  className={`border-b border-[#eaeaea] flex items-center px-4 py-3 text-sm text-[#1e1e1e] ${index === paginatedContent.length - 1 ? "rounded-b-md" : ""
                    }`}
                >
                  {/* Checkbox */}
                  <div className="w-12 flex-shrink-0">
                    <input
                      type="checkbox"
                      checked={selectedContentIds.includes(item.id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedContentIds((prev) => [...prev, item.id]);
                        } else {
                          setSelectedContentIds((prev) =>
                            prev.filter((id) => id !== item.id)
                          );
                        }
                      }}
                      className="rounded border-gray-300"
                    />
                  </div>

                  {/* Row Number */}
                  <div className="w-16 flex-shrink-0 font-semibold leading-[1.14]">
                    {startIndex + index + 1}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0 pr-6">
                    <div className="text-[#1e1e1e] text-sm leading-[1.2] mb-2 flex items-center gap-2">
                      {getContentTypeIcon(item.type)}
                      {item.title}
                    </div>
                    <div className="text-[#606060] text-xs leading-[1.25]">
                      {item.excerpt && item.excerpt.length > 80
                        ? item.excerpt.substring(0, 80) + "..."
                        : item.excerpt || "No excerpt available"}
                    </div>
                  </div>

                  {/* Type */}
                  <div className="w-32 flex-shrink-0 text-sm leading-[1.14] text-[#1e1e1e] capitalize">
                    {item.type}
                  </div>

                  {/* Author */}
                  <div className="w-32 flex-shrink-0 text-sm leading-[1.14] text-[#1e1e1e]">
                    {item.author}
                  </div>

                  {/* Status */}
                  <div className="w-28 flex-shrink-0 flex justify-center">
                    <div className="border border-[#eaeaea] rounded-md px-2 py-1 flex items-center gap-1.5 text-sm leading-[1.14] text-[#1e1e1e] text-center whitespace-nowrap">
                      <div
                        className={`w-2 h-2 rounded-full flex-shrink-0 ${item.status === "published" ||
                          item.status === "approved"
                          ? "bg-[#119c30]"
                          : item.status === "pending"
                            ? "bg-[#f59e0b]"
                            : "bg-[#ed1010]"
                          }`}
                      />
                      {item.status.charAt(0).toUpperCase() +
                        item.status.slice(1)}
                    </div>
                  </div>

                  {/* Views */}
                  <div className="w-24 flex-shrink-0 text-center text-sm leading-[1.14] text-[#1e1e1e]">
                    {item.viewCount}
                  </div>

                  {/* Featured */}
                  <div className="w-20 flex-shrink-0 flex justify-center">
                    <button
                      onClick={() => handleToggleFeatured(item.id)}
                      className={`p-1 rounded hover:bg-gray-100 transition-colors ${item.isFeatured ? "text-yellow-500" : "text-gray-300"
                        }`}
                      title={item.isFeatured ? "Unfeature" : "Feature"}
                    >
                      <Star className={`h-4 w-4 ${item.isFeatured ? "fill-current" : ""}`} />
                    </button>
                  </div>

                  {/* Actions */}
                  <div className="w-40 flex-shrink-0 flex justify-center items-center gap-1">
                    <button
                      onClick={() => handleViewContent(item)}
                      className="p-1 rounded hover:bg-gray-100 text-green-600"
                      title="View Content"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleEditContent(item)}
                      className="p-1 rounded hover:bg-gray-100 text-blue-600"
                      title="Edit Content"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteContent(item.id)}
                      className="p-1 rounded hover:bg-gray-100 text-red-600"
                      title="Delete Content"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Mobile Card View */}
          <div className="lg:hidden space-y-4">
            {paginatedContent.map((item) => (
              <div
                key={item.id}
                className="border border-[#eaeaea] rounded-md p-4 bg-white"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    {getContentTypeIcon(item.type)}
                    <div>
                      <div className="font-semibold text-sm text-[#1e1e1e]">
                        {item.title}
                      </div>
                      <div className="text-xs text-[#606060]">
                        ID: {item.id.slice(-4)}
                      </div>
                    </div>
                  </div>
                  <div className="border border-[#eaeaea] rounded-md px-2 py-1 flex items-center gap-1.5 text-xs leading-[1.14] text-[#1e1e1e] text-center whitespace-nowrap">
                    <div
                      className={`w-2 h-2 rounded-full flex-shrink-0 ${item.status === "published" ||
                        item.status === "approved"
                        ? "bg-[#119c30]"
                        : item.status === "pending"
                          ? "bg-[#f59e0b]"
                          : "bg-[#ed1010]"
                        }`}
                    />
                    {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                  </div>
                </div>

                <div className="mb-3">
                  <div className="text-[#1e1e1e] text-sm leading-[1.2] mb-2">
                    {item.excerpt && item.excerpt.length > 100
                      ? item.excerpt.substring(0, 100) + "..."
                      : item.excerpt || "No excerpt available"}
                  </div>
                  <div className="text-[#606060] text-xs leading-[1.25]">
                    Type:{" "}
                    <span className="text-[#1e1e1e] capitalize">
                      {item.type}
                    </span>
                    <br />
                    Views:{" "}
                    <span className="text-[#1e1e1e]">{item.viewCount}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="text-xs text-[#606060]">
                    By:{" "}
                    <span className="text-[#1e1e1e] font-medium">
                      {item.author}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleToggleFeatured(item.id)}
                      className={`p-2 rounded hover:bg-gray-100 transition-colors ${item.isFeatured ? "text-yellow-500" : "text-gray-300"
                        }`}
                      title={item.isFeatured ? "Unfeature" : "Feature"}
                    >
                      <Star className={`h-4 w-4 ${item.isFeatured ? "fill-current" : ""}`} />
                    </button>
                    <button
                      onClick={() => handleViewContent(item)}
                      className="p-2 rounded hover:bg-gray-100 text-green-600"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleEditContent(item)}
                      className="p-2 rounded hover:bg-gray-100 text-blue-600"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteContent(item.id)}
                      className="p-2 rounded hover:bg-gray-100 text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Tablet View */}
          <div className="hidden md:block lg:hidden">
            {/* Header */}
            <div className="bg-[#f8f8f8] border border-[#eaeaea] rounded-t-md flex items-center px-4 py-3 text-sm font-semibold text-[#1e1e1e] leading-[1.14]">
              <div className="w-24 flex-shrink-0">ID</div>
              <div className="flex-1 min-w-0 pr-4">Content</div>
              <div className="w-28 flex-shrink-0 text-center">Status</div>
              <div className="w-32 flex-shrink-0 text-center">Actions</div>
            </div>

            {/* Rows */}
            <div className="border-l border-r border-[#eaeaea]">
              {paginatedContent.map((item, index) => (
                <div
                  key={item.id}
                  className={`border-b border-[#eaeaea] flex items-center px-4 py-3 text-sm text-[#1e1e1e] ${index === paginatedContent.length - 1 ? "rounded-b-md" : ""
                    }`}
                >
                  {/* ID */}
                  <div className="w-24 flex-shrink-0 font-semibold leading-[1.14]">
                    {item.id.slice(-4)}
                  </div>

                  {/* Content + Details */}
                  <div className="flex-1 min-w-0 pr-4">
                    <div className="text-[#1e1e1e] text-sm leading-[1.2] mb-1 flex items-center gap-2">
                      {getContentTypeIcon(item.type)}
                      {item.title}
                    </div>
                    <div className="text-[#606060] text-xs leading-[1.25] mb-1">
                      Type:{" "}
                      <span className="text-[#1e1e1e] capitalize">
                        {item.type}
                      </span>{" "}
                      • Views:{" "}
                      <span className="text-[#1e1e1e]">{item.viewCount}</span>
                    </div>
                    <div className="text-[#606060] text-xs">
                      By: <span className="text-[#1e1e1e]">{item.author}</span>
                    </div>
                  </div>

                  {/* Status */}
                  <div className="w-28 flex-shrink-0 flex justify-center">
                    <div className="border border-[#eaeaea] rounded-md px-2 py-1 flex items-center gap-1.5 text-sm leading-[1.14] text-[#1e1e1e] text-center whitespace-nowrap">
                      <div
                        className={`w-2 h-2 rounded-full flex-shrink-0 ${item.status === "published" ||
                          item.status === "approved"
                          ? "bg-[#119c30]"
                          : item.status === "pending"
                            ? "bg-[#f59e0b]"
                            : "bg-[#ed1010]"
                          }`}
                      />
                      {item.status.charAt(0).toUpperCase() +
                        item.status.slice(1)}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="w-32 flex-shrink-0 flex justify-center items-center gap-1">
                    <button
                      onClick={() => handleToggleFeatured(item.id)}
                      className={`p-1 rounded hover:bg-gray-100 transition-colors ${item.isFeatured ? "text-yellow-500" : "text-gray-300"
                        }`}
                      title={item.isFeatured ? "Unfeature" : "Feature"}
                    >
                      <Star className={`h-4 w-4 ${item.isFeatured ? "fill-current" : ""}`} />
                    </button>
                    <button
                      onClick={() => handleViewContent(item)}
                      className="p-1 rounded hover:bg-gray-100 text-green-600"
                      title="View Content"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleEditContent(item)}
                      className="p-1 rounded hover:bg-gray-100 text-blue-600"
                      title="Edit Content"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteContent(item.id)}
                      className="p-1 rounded hover:bg-gray-100 text-red-600"
                      title="Delete Content"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className={pagination.container}>
              <div className={pagination.info}>
                Showing {startIndex + 1} to{" "}
                {Math.min(startIndex + itemsPerPage, stats.total)} of{" "}
                {stats.total} content items
              </div>
              <div className={pagination.controls}>
                <button
                  onClick={() =>
                    setCurrentPage((prev) => Math.max(1, prev - 1))
                  }
                  disabled={currentPage === 1}
                  className={pagination.button}
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (page) => (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={
                        currentPage === page
                          ? pagination.activePageButton
                          : pagination.inactivePageButton
                      }
                    >
                      {page}
                    </button>
                  )
                )}
                <button
                  onClick={() =>
                    setCurrentPage((prev) => Math.min(totalPages, prev + 1))
                  }
                  disabled={currentPage === totalPages}
                  className={pagination.button}
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      {isCreateModalOpen && (
        <CreateContentModal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          onSuccess={handleContentCreated}
        />
      )}

      {isViewModalOpen && selectedContent && (
        <ViewContentModal
          isOpen={isViewModalOpen}
          onClose={closeViewModal}
          content={selectedContent}
        />
      )}

      {isEditModalOpen && selectedContent && (
        <EditContentModal
          isOpen={isEditModalOpen}
          onClose={closeEditModal}
          content={selectedContent}
          onSave={handleEditSave}
        />
      )}
    </div>
  );
}
