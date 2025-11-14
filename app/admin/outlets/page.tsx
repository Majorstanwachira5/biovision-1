"use client";

import {
  ChevronLeft,
  ChevronRight,
  Edit2,
  Eye,
  Mail,
  MapPin,
  Phone,
  Plus,
  Search,
  Store,
  Trash2,
} from "lucide-react";
import React, { useEffect, useState } from "react";

import AddOutletModal from "@/components/admin/modal/AddOutletModal";
import EditOutletModal from "@/components/admin/modal/EditOutletModal";
import ViewOutletModal from "@/components/admin/modal/ViewOutletModal";
import { useGrowthRate } from "@/hooks/useGrowthRate";
import { biovisionApi, dataUtils } from "@/lib/api-config";
import {
  components,
  loading as loadingStyles,
  pagination,
  typography,
} from "@/lib/biovision5-design";
import {
  advancedSearch,
  paginateItems,
  searchConfigs,
  sortItems,
} from "@/lib/search-utils";

interface Outlet {
  id: string;
  name: string;
  address?: string;
  latitude?: number;
  longitude?: number;
  phone?: string;
  email?: string;
  website?: string;
  description?: string;
  operating_hours?: any;
  createdAt: string;
  updatedAt: string;
  status?: "active" | "pending" | "inactive";
  type?: string;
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

export default function OutletManagementPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [outlets, setOutlets] = useState<Outlet[]>([]);
  const [dashboardStats, setDashboardStats] = useState<DashboardStats | null>(
    null
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilters, setActiveFilters] = useState<Record<string, any>>({});
  const [activeSortField, setActiveSortField] = useState("");
  const [activeSortDirection, setActiveSortDirection] = useState<
    "asc" | "desc"
  >("asc");
  const [activeTab, setActiveTab] = useState("All Outlets");
  const [currentPage, setCurrentPage] = useState(1);
  const [showAddModal, setShowAddModal] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedOutlet, setSelectedOutlet] = useState<Outlet | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const itemsPerPage = 10;

  // Form state for add outlet modal
  const [titleModal, setTitleModal] = useState("");
  const [description, setDescription] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [formData, setFormData] = useState({
    name: "",
    address: "",
    phone: "",
    email: "",
    website: "",
    description: "",
    latitude: "",
    longitude: "",
    type: "restaurant",
    status: "active",
  });

  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    try {
      setLoading(true);
      setError(null);

      console.log("[OUTLETS] Loading comprehensive data from all APIs...");

      // Load data from multiple endpoints in parallel including users
      const [productsRes, outletsRes, newslettersRes, surveysRes, usersRes] =
        await Promise.allSettled([
          biovisionApi.getProducts(),
          biovisionApi.getOutlets(),
          biovisionApi.getNewsletters(),
          biovisionApi.getSurveys(),
          biovisionApi.getUsers(), // Add real user data
        ]);

      // Extract data safely
      const products =
        productsRes.status === "fulfilled" ? productsRes.value.data : [];
      const outletData =
        outletsRes.status === "fulfilled" ? outletsRes.value.data : [];
      const newsletters =
        newslettersRes.status === "fulfilled"
          ? (newslettersRes.value.data as { data?: any[] })?.data ??
            (newslettersRes.value.data as any[]) ??
            []
          : [];
      const surveys =
        surveysRes.status === "fulfilled" ? surveysRes.value.data : [];
      const users = usersRes.status === "fulfilled" ? usersRes.value.data : [];

      console.log("[OUTLETS] Loaded data:", {
        products: products.length,
        outlets: outletData.length,
        newsletters: newsletters.length,
        surveys: surveys.length,
        users: users.length,
      });

      // Use real outlet data - NO MOCK DATA
      setOutlets(outletData);

      // Use real dashboard stats - ALL REAL DATA
      const stats: DashboardStats = {
        totalUsers: users.length, // Real user count from User Service API
        totalOutlets: outletData.length, // Real outlet count
        totalProducts: products.length, // Real product count
        usersGrowth:
          users.length > 0 ? `${users.length} active users` : "No data",
        outletsGrowth:
          outletData.length > 0 ? `${outletData.length} outlets` : "No data",
        productsGrowth:
          products.length > 0 ? `${products.length} products` : "No data",
        surveyParticipation: surveys.length, // Real survey count
        newsletterGrowth: newsletters.length, // Real newsletter count
      };

      setDashboardStats(stats);
    } catch (err) {
      console.error("[OUTLETS] Error loading data:", err);
      setError("Failed to load outlet data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteOutlet = async (outletId: string) => {
    if (!confirm("Are you sure you want to delete this outlet?")) return;

    try {
      console.log(`[OUTLETS] Deleting outlet ${outletId}`);
      await biovisionApi.deleteOutlet(outletId);
      await loadAllData();
    } catch (err) {
      console.error("[OUTLETS] Delete error:", err);
      setError("Failed to delete outlet");
    }
  };

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleOutletCreated = (outletId: string) => {
    console.log("Outlet created with ID:", outletId);
    loadAllData(); // Refresh the outlets list
    setShowAddModal(false);
    setTitleModal("");
    setDescription("");
    setSelectedTags([]);
  };

  const handleViewOutlet = (outlet: Outlet) => {
    setSelectedOutlet(outlet);
    setIsViewModalOpen(true);
  };

  const handleEditOutlet = (outlet: Outlet) => {
    setSelectedOutlet(outlet);
    setIsEditModalOpen(true);
  };

  const handleEditSave = (updatedOutlet: Partial<Outlet>) => {
    if (selectedOutlet) {
      // Update the outlet in the state
      setOutlets((prev) =>
        prev.map((item) =>
          item.id === selectedOutlet.id
            ? { ...item, ...updatedOutlet, updatedAt: new Date().toISOString() }
            : item
        )
      );
      setSuccessMessage("Outlet updated successfully!");
    }
  };

  const closeViewModal = () => {
    setIsViewModalOpen(false);
    setSelectedOutlet(null);
  };

  const closeEditModal = () => {
    setIsEditModalOpen(false);
    setSelectedOutlet(null);
  };

  // Clear messages after delay
  const clearMessagesAfterDelay = () => {
    if (error || successMessage) {
      const timer = setTimeout(() => {
        setError(null);
        setSuccessMessage(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  };

  React.useEffect(() => {
    clearMessagesAfterDelay();
  }, [error, successMessage]);

  const resetForm = () => {
    setFormData({
      name: "",
      address: "",
      phone: "",
      email: "",
      website: "",
      description: "",
      latitude: "",
      longitude: "",
      type: "restaurant",
      status: "active",
    });
  };

  // Search and filter handlers
  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setCurrentPage(1); // Reset to first page on search
  };

  const handleFilter = (filters: Record<string, any>) => {
    setActiveFilters(filters);
    setCurrentPage(1); // Reset to first page on filter
  };

  const handleSort = (field: string, direction: "asc" | "desc") => {
    setActiveSortField(field);
    setActiveSortDirection(direction);
    setCurrentPage(1); // Reset to first page on sort
  };

  // Apply search, filters, and sorting
  let filteredOutlets = advancedSearch(
    outlets,
    searchQuery,
    activeFilters,
    searchConfigs.outlets
  );

  if (activeSortField) {
    filteredOutlets = sortItems(
      filteredOutlets,
      activeSortField,
      activeSortDirection
    );
  }

  // Get paginated results
  const paginationResult = paginateItems(
    filteredOutlets,
    currentPage,
    itemsPerPage
  );
  const {
    paginatedItems: paginatedOutlets,
    totalPages,
    startIndex,
    endIndex,
    totalItems,
  } = paginationResult;

  // Filter outlets by status for stats
  const activeOutlets = outlets.filter(
    (outlet) => outlet.status === "active" || !outlet.status
  );
  const pendingOutlets = outlets.filter(
    (outlet) => outlet.status === "pending"
  );
  const inactiveOutlets = outlets.filter(
    (outlet) => outlet.status === "inactive"
  );

  // Calculate growth rates
  const outletsGrowth = useGrowthRate(outlets, "createdAt");
  const activeGrowth = useGrowthRate(activeOutlets, "createdAt");
  const pendingGrowth = useGrowthRate(pendingOutlets, "createdAt");

  if (loading) {
    return (
      <div className={loadingStyles.page}>
        <div className="text-center">
          <div className={loadingStyles.spinner}></div>
          <h2 className={loadingStyles.text}>Loading Outlet Management...</h2>
          <p className="text-gray-600">Fetching outlet data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex w-full min-h-screen flex-col items-start gap-3 px-6 bg-admin-primary font-sans">
      {/* BioVision5 Elegant Header */}
      <section className="relative w-full flex items-center justify-between pt-6">
        <div className="flex flex-col">
          <h1 className={typography.pageTitle}>Outlet Management</h1>
          <p className={typography.pageSubtitle}>
            Manage vendor listings shown on the interactive map.
          </p>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <input
            type="text"
            placeholder="Search outlets..."
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            className="w-96 pl-10 px-4 py-2 bg-white border-0 rounded-lg focus:ring-2 focus:ring-[#2E7D32] outline-none transition-all"
          />
        </div>
      </section>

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
      {dashboardStats && (
        <div className="flex flex-col justify-center items-start gap-[20px] w-full">
          <div className="flex flex-col lg:flex-row justify-between items-start w-full gap-[20px]">
            {/* Stats Cards */}
            <div className="flex flex-1 flex-col items-start gap-[10px] w-full">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-[20px] w-full min-w-0">
                <div className="flex w-full min-w-[200px] h-[160px] p-[16px_16px_24px] flex-col justify-center items-start gap-[18px] rounded-[10px] border border-[#2C2A29]/10 bg-[#FFFDF7]">
                  <div className="text-[#2C2A29] font-helvetica text-[18px] font-medium leading-[28px]">
                    Outlets
                  </div>
                  <div className="text-[#2C2A29] font-helvetica text-[36px] font-medium leading-[28px]">
                    {dashboardStats.totalOutlets}
                  </div>
                  <div className="text-[#6BBF6F] font-helvetica text-[16px] font-normal leading-[24px]">
                    {outletsGrowth.growthRate}% growth today
                  </div>
                </div>

                <div className="flex w-full min-w-[200px] h-[160px] p-[16px_16px_24px] flex-col justify-center items-start gap-[18px] rounded-[10px] border border-[#2C2A29]/10 bg-[#F8FFEF]">
                  <div className="text-[#2C2A29] font-helvetica text-[18px] font-medium leading-[28px]">
                    Active
                  </div>
                  <div className="text-[#2C2A29] font-helvetica text-[36px] font-medium leading-[28px]">
                    {activeOutlets.length}
                  </div>
                  <div className="text-[#6BBF6F] font-helvetica text-[16px] font-normal leading-[24px]">
                    {activeGrowth.growthRate}% growth today
                  </div>
                </div>

                <div className="flex w-full min-w-[200px] h-[160px] p-[16px_16px_24px] flex-col justify-center items-start gap-[18px] rounded-[10px] border border-[#2C2A29]/10 bg-[#DFF1FF]">
                  <div className="text-[#2C2A29] font-helvetica text-[18px] font-medium leading-[28px]">
                    Pending
                  </div>
                  <div className="text-[#2C2A29] font-helvetica text-[36px] font-medium leading-[28px]">
                    {pendingOutlets.length}
                  </div>
                  <div className="text-[#6BBF6F] font-helvetica text-[16px] font-normal leading-[24px]">
                    {pendingGrowth.growthRate}% growth today
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Actions and Search Section */}
      <div className="w-full mb-3">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex w-full items-center">
            <div className={typography.sectionTitle}>All Outlets</div>
          </div>
          <div className="flex items-center gap-3">
            <select
              value={activeFilters.status || "all"}
              onChange={(e) =>
                handleFilter({ ...activeFilters, status: e.target.value })
              }
              className="px-4 py-2 bg-white border-0 rounded-lg focus:ring-2 focus:ring-[#2E7D32] outline-none transition-all text-sm"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="pending">Pending</option>
              <option value="inactive">Inactive</option>
            </select>
            <select
              value={activeFilters.type || "all"}
              onChange={(e) =>
                handleFilter({ ...activeFilters, type: e.target.value })
              }
              className="px-4 py-2 bg-white border-0 rounded-lg focus:ring-2 focus:ring-[#2E7D32] outline-none transition-all text-sm"
            >
              <option value="all">All Types</option>
              <option value="restaurant">Restaurant</option>
              <option value="store">Store</option>
              <option value="market">Market</option>
              <option value="farm">Farm</option>
              <option value="other">Other</option>
            </select>
            <button
              onClick={() => setShowAddModal(true)}
              className="text-white text-center font-helvetica text-[14px] font-medium leading-normal flex h-[38px] px-4 py-[10px] justify-center items-center gap-[10px] rounded-[20px] bg-[#2E7D32] whitespace-nowrap hover:bg-[#1B5E20] transition-colors"
            >
              <Plus className="h-4 w-4" />
              Add Outlet
            </button>
          </div>
        </div>
      </div>

      {/* Outlets Table */}
      <div className="w-full mb-8 pb-8">
        <div className="w-full bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full">
            <thead className={components.table.header}>
              <tr>
                <th className={`${components.table.headerCell} w-16`}>#</th>
                <th className={components.table.headerCell}>Outlet</th>
                <th className={components.table.headerCell}>Contact</th>
                <th className={components.table.headerCell}>Location</th>
                <th className={components.table.headerCell}>Status</th>
                <th className={components.table.headerCell}>Created</th>
                <th className={components.table.headerCell}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedOutlets.map((outlet, index) => (
                <tr key={outlet.id} className={components.table.row}>
                  <td
                    className={`${components.table.cell} text-gray-500 font-medium`}
                  >
                    {startIndex + index + 1}
                  </td>
                  <td className={components.table.cellPrimary}>
                    <div>
                      <div className="font-medium flex items-center gap-2">
                        <Store className="h-4 w-4" />
                        {outlet.name}
                      </div>
                      {outlet.description && (
                        <div className="text-xs text-gray-500 mt-1">
                          {outlet.description.length > 60
                            ? outlet.description.substring(0, 60) + "..."
                            : outlet.description}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className={components.table.cellSecondary}>
                    <div className="space-y-1">
                      {outlet.phone && (
                        <div className="flex items-center text-sm">
                          <Phone className="h-3 w-3 mr-1" />
                          {outlet.phone}
                        </div>
                      )}
                      {outlet.email && (
                        <div className="flex items-center text-sm">
                          <Mail className="h-3 w-3 mr-1" />
                          {outlet.email}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className={components.table.cellSecondary}>
                    {outlet.address ? (
                      <div className="flex items-start">
                        <MapPin className="h-3 w-3 mt-0.5 mr-1" />
                        <span className="text-xs">
                          {outlet.address.length > 40
                            ? outlet.address.substring(0, 40) + "..."
                            : outlet.address}
                        </span>
                      </div>
                    ) : (
                      "Not specified"
                    )}
                  </td>
                  <td className={components.table.cell}>
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        outlet.status === "active" || !outlet.status
                          ? "bg-green-100 text-green-800"
                          : outlet.status === "pending"
                          ? "bg-yellow-100 text-yellow-800"
                          : "bg-red-100 text-red-800"
                      }`}
                    >
                      {outlet.status || "active"}
                    </span>
                  </td>
                  <td className={components.table.cellSecondary}>
                    {dataUtils.formatDate(outlet.createdAt)}
                  </td>
                  <td className={components.table.cell}>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleViewOutlet(outlet)}
                        className={`${components.button.icon} text-green-600 hover:bg-green-50`}
                        title="View Outlet"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleEditOutlet(outlet)}
                        className={`${components.button.icon} text-blue-600 hover:bg-blue-50`}
                        title="Edit Outlet"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteOutlet(outlet.id)}
                        className={`${components.button.icon} text-red-600 hover:bg-red-50`}
                        title="Delete Outlet"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {paginatedOutlets.length === 0 && (
            <div className="p-8 text-center text-gray-500">
              <Store className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>No outlets found</p>
              {(searchQuery || Object.keys(activeFilters).length > 0) && (
                <p className="text-sm mt-2">
                  Try adjusting your search terms or filters
                </p>
              )}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className={pagination.container}>
              <div className={pagination.info}>
                Showing {startIndex + 1} to{" "}
                {Math.min(startIndex + itemsPerPage, totalItems)} of{" "}
                {totalItems} outlets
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

      {/* Add Outlet Modal */}
      <AddOutletModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        titleModal={titleModal}
        setTitleModal={setTitleModal}
        description={description}
        setDescription={setDescription}
        selectedTags={selectedTags}
        toggleTag={toggleTag}
        onOutletCreated={handleOutletCreated}
      />

      {/* View Outlet Modal */}
      {selectedOutlet && (
        <ViewOutletModal
          isOpen={isViewModalOpen}
          onClose={closeViewModal}
          outlet={selectedOutlet}
        />
      )}

      {/* Edit Outlet Modal */}
      {selectedOutlet && (
        <EditOutletModal
          isOpen={isEditModalOpen}
          onClose={closeEditModal}
          outlet={selectedOutlet}
          onSave={handleEditSave}
        />
      )}
    </div>
  );
}
