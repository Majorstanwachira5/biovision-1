"use client";

import {
    AlertTriangle,
    ChevronLeft,
    ChevronRight,
    Edit2,
    Eye,
    Loader2,
    Mail,
    Plus,
    Search,
    Trash2,
} from "lucide-react";
import { useEffect, useState } from "react";

import AddNewsletterModal from "@/components/admin/modal/AddNewsletterModal";
import { biovisionApi, dataUtils } from "@/lib/api-config";
import {
    components,
    errorStates,
    getStatusBadgeClass,
    pagination,
    typography,
} from "@/lib/biovision5-design";

interface Newsletter {
  id: string;
  subject: string;
  body: string;
  status: "draft" | "sent" | "sending";
  createdAt: string;
  updatedAt: string;
  subscribers?: any[];
  logs?: any[];
  imageUrl?: string | null;
}

interface NewsletterStats {
  total: number;
  draft: number;
  sent: number;
  sending: number;
  totalSubscribers: number;
}

interface ApiResponse {
  data?: Newsletter[] | { data?: Newsletter[] };
  [key: string]: any;
}

const NewsletterPage = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [newsletters, setNewsletters] = useState<Newsletter[]>([]);
  const [debugData, setDebugData] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [showAddModal, setShowAddModal] = useState(false);

  // Modal state for AddNewsletterModal
  const [titleModal, setTitleModal] = useState("");
  const [description, setDescription] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  const itemsPerPage = 10;

  // Stats calculation
  const stats: NewsletterStats = {
    total: newsletters.length,
    draft: newsletters.filter((n) => n.status === "draft").length,
    sent: newsletters.filter((n) => n.status === "sent").length,
    sending: newsletters.filter((n) => n.status === "sending").length,
    totalSubscribers: newsletters.reduce(
      (acc, n) => acc + (n.subscribers?.length || 0),
      0
    ),
  };

  // Helper function to extract newsletter data from various response formats
  const extractNewsletterData = (response: any): Newsletter[] => {
    // If response is already an array
    if (Array.isArray(response)) {
      return response;
    }

    // If response has a data property that's an array
    if (response?.data && Array.isArray(response.data)) {
      return response.data;
    }

    // If response.data has a nested data property that's an array
    if (response?.data?.data && Array.isArray(response.data.data)) {
      return response.data.data;
    }

    // Fallback to empty array
    return [];
  };

  useEffect(() => {
    loadNewsletters();
  }, []);

  const loadNewsletters = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await biovisionApi.getNewsletters();
      setDebugData(response);

      // Handle nested data structure safely
      const newslettersData = extractNewsletterData(response);
      setNewsletters(newslettersData);
      console.log("[NEWSLETTER] Loaded newsletters:", newslettersData);
    } catch (err) {
      console.error("[NEWSLETTER] Error loading newsletters:", err);
      setError("Failed to load newsletters. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteNewsletter = async (newsletterId: string) => {
    if (!confirm("Are you sure you want to delete this newsletter?")) return;

    try {
      await biovisionApi.deleteNewsletter(newsletterId);
      setSuccessMessage("Newsletter deleted successfully!");
      loadNewsletters();
    } catch (err) {
      setError("Failed to delete newsletter");
    }
  };

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const resetModalState = () => {
    setTitleModal("");
    setDescription("");
    setSelectedTags([]);
  };

  const handleNewsletterCreated = (newsletterId: string) => {
    console.log("Newsletter created with ID:", newsletterId);
    loadNewsletters();
    setShowAddModal(false);
    resetModalState();
    setSuccessMessage("Newsletter created successfully!");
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

  // Filter and paginate newsletters
  const filteredNewsletters = newsletters.filter(
    (newsletter) =>
      !searchQuery ||
      newsletter.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      newsletter.body.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalPages = Math.ceil(filteredNewsletters.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedNewsletters = filteredNewsletters.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  // Loading state
  const loadingClasses = {
    page: "min-h-[200px] w-full flex items-center justify-center",
    spinner: "animate-spin h-8 w-8 mx-auto text-green-600",
    text: "text-xl font-medium mt-2",
  };

  if (loading) {
    return (
      <div className={loadingClasses.page}>
        <div className="text-center">
          <Loader2 className={loadingClasses.spinner} />
          <h2 className={loadingClasses.text}>
            Loading Newsletter Management...
          </h2>
          <p className="text-gray-600">Fetching newsletter data...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error && newsletters.length === 0) {
    return (
      <div className={errorStates.container}>
        <div className="text-center">
          <AlertTriangle className={errorStates.icon} />
          <h2 className={errorStates.title}>Error Loading Newsletters</h2>
          <p className={errorStates.message}>{error}</p>
          <button
            onClick={loadNewsletters}
            className={components.button.primary}
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex w-full min-h-screen flex-col items-start px-6 bg-admin-primary font-sans">
      {/* BioVision5 Elegant Header */}
      <section className="relative w-full flex items-center justify-between pt-6">
        <div className="flex flex-col">
          <h1 className={typography.pageTitle}>Newsletter Management</h1>
          <p className={typography.pageSubtitle}>
            Create and manage email campaigns to engage your community.
          </p>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <input
            type="text"
            placeholder="Search newsletters..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-96 pl-10 px-4 py-2 bg-white border-0 rounded-lg focus:ring-2 focus:ring-[#2E7D32] outline-none transition-all"
          />
        </div>
      </section>

      {/* Debug Data View */}
      {debugData && (
        <div className="w-full mb-6 p-4 bg-gray-100 rounded-lg border border-gray-300">
           <h3 className="text-sm font-bold mb-2">Debug API Response:</h3>
           <pre className="text-xs overflow-auto max-h-60 whitespace-pre-wrap">
             {JSON.stringify(debugData, null, 2)}
           </pre>
        </div>
      )}

      {/* Success/Error Messages */}
      {(error || successMessage) && (
        <div className="w-full mb-6">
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

      {/* BioVision5 Exact Stats Cards Design */}
      <div className="flex flex-col justify-center items-start w-full mb-6">
        <div className="flex flex-col lg:flex-row justify-between items-start w-full gap-[20px]">
          {/* Stats Cards */}
          <div className="flex flex-1 flex-col items-start gap-[10px] w-full">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-[20px] w-full min-w-0">
              <div className="flex w-full min-w-[200px] h-[160px] pt-0 px-[16px] pb-[24px] flex-col justify-center items-start gap-[18px] rounded-[10px] border border-[#2C2A29]/10 bg-[#FFFDF7]">
                <div className="text-[#2C2A29] font-helvetica text-[18px] font-medium leading-[28px]">
                  Newsletters
                </div>
                <div className="text-[#2C2A29] font-helvetica text-[36px] font-medium leading-[28px]">
                  {stats.total}
                </div>
                <div className="text-[#6BBF6F] font-helvetica text-[16px] font-normal leading-[24px]">
                  +2 this week
                </div>
              </div>

              <div className="flex w-full min-w-[200px] h-[160px] p-[16px_16px_24px] flex-col justify-center items-start gap-[18px] rounded-[10px] border border-[#2C2A29]/10 bg-[#F8FFEF]">
                <div className="text-[#2C2A29] font-helvetica text-[18px] font-medium leading-[28px]">
                  Sent
                </div>
                <div className="text-[#2C2A29] font-helvetica text-[36px] font-medium leading-[28px]">
                  {stats.sent}
                </div>
                <div className="text-[#6BBF6F] font-helvetica text-[16px] font-normal leading-[24px]">
                  this week
                </div>
              </div>

              <div className="flex w-full min-w-[200px] h-[160px] p-[16px_16px_24px] flex-col justify-center items-start gap-[18px] rounded-[10px] border border-[#2C2A29]/10 bg-[#DFF1FF]">
                <div className="text-[#2C2A29] font-helvetica text-[18px] font-medium leading-[28px]">
                  Drafts
                </div>
                <div className="text-[#2C2A29] font-helvetica text-[36px] font-medium leading-[28px]">
                  {stats.draft}
                </div>
                <div className="text-[#6BBF6F] font-helvetica text-[16px] font-normal leading-[24px]">
                  0 sent this week
                </div>
              </div>
            </div>
          </div>

          {/* Activity Card */}
          <div className="flex w-full lg:w-[506px] min-h-[160px] p-[24px] sm:p-[32px_50px] flex-col justify-center items-start gap-[12px] rounded-[10px] border border-[#2C2A29]/10 bg-[rgba(46,125,50,0.1)]">
            <div className="flex flex-col items-start w-full gap-[12px]">
              <div className="text-[#2C2A29] font-helvetica text-[18px] sm:text-[20px] font-medium leading-[28px]">
                Newsletter campaign ready
              </div>
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center w-full gap-[12px]">
                <div className="text-[#2C2A29] font-helvetica text-[14px] font-normal leading-normal">
                  Send to {stats.totalSubscribers} subscribers
                </div>
                <div className="text-white text-center font-helvetica text-[14px] font-medium leading-normal flex h-[38px] px-4 py-[10px] justify-center items-center gap-[10px] rounded-[20px] bg-[#2E7D32] whitespace-nowrap">
                  Send Newsletter
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Actions and Search Section */}
      <div className="w-full mb-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex w-full items-center">
            <div className={typography.sectionTitle}>All Newsletters</div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowAddModal(true)}
              className="text-white text-center font-helvetica text-[14px] font-medium leading-normal flex h-[38px] px-4 py-[10px] justify-center items-center gap-[10px] rounded-[20px] bg-[#2E7D32] whitespace-nowrap hover:bg-[#1B5E20] transition-colors"
            >
              <Plus className="h-4 w-4" />
              Create Newsletter
            </button>
          </div>
        </div>
      </div>

      {/* Newsletters Table */}
      <div className="w-full">
        <div className={components.table.container}>
          <table className="w-full">
            <thead className={components.table.header}>
              <tr>
                <th className={components.table.headerCell}>Subject</th>
                <th className={components.table.headerCell}>Status</th>
                <th className={components.table.headerCell}>Created</th>
                <th className={components.table.headerCell}>Updated</th>
                <th className={components.table.headerCell}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedNewsletters.map((newsletter) => (
                <tr key={newsletter.id} className={components.table.row}>
                  <td className={components.table.cellPrimary}>
                    <div>
                      <div className="font-medium">{newsletter.subject}</div>
                      <div className="text-xs text-gray-500 mt-1">
                        {newsletter.body.length > 50
                          ? newsletter.body.substring(0, 50) + "..."
                          : newsletter.body}
                      </div>
                    </div>
                  </td>
                  <td className={components.table.cell}>
                    <span className={getStatusBadgeClass(newsletter.status)}>
                      {newsletter.status.charAt(0).toUpperCase() +
                        newsletter.status.slice(1)}
                    </span>
                  </td>
                  <td className={components.table.cellSecondary}>
                    {dataUtils.formatDate(newsletter.createdAt)}
                  </td>
                  <td className={components.table.cellSecondary}>
                    {dataUtils.formatDate(newsletter.updatedAt)}
                  </td>
                  <td className={components.table.cell}>
                    <div className="flex items-center gap-2">
                      <button
                        className={`${components.button.icon} text-green-600 hover:bg-green-50`}
                        title="View Newsletter"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        className={`${components.button.icon} text-blue-600 hover:bg-blue-50`}
                        title="Edit Newsletter"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteNewsletter(newsletter.id)}
                        className={`${components.button.icon} text-red-600 hover:bg-red-50`}
                        title="Delete Newsletter"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {paginatedNewsletters.length === 0 && (
            <div className="p-8 text-center text-gray-500">
              <Mail className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>No newsletters found</p>
              {searchQuery && (
                <p className="text-sm mt-2">Try adjusting your search terms</p>
              )}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className={pagination.container}>
              <div className={pagination.info}>
                Showing {startIndex + 1} to{" "}
                {Math.min(
                  startIndex + itemsPerPage,
                  filteredNewsletters.length
                )}{" "}
                of {filteredNewsletters.length} newsletters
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

      {/* Add Newsletter Modal */}
      {showAddModal && (
        <AddNewsletterModal
          isOpen={showAddModal}
          onClose={() => {
            setShowAddModal(false);
            resetModalState();
          }}
          titleModal={titleModal}
          setTitleModal={setTitleModal}
          description={description}
          setDescription={setDescription}
          selectedTags={selectedTags}
          toggleTag={toggleTag}
          onNewsletterCreated={handleNewsletterCreated}
        />
      )}
    </div>
  );
};

export default NewsletterPage;
