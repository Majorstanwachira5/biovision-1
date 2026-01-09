"use client";

import {
  AlertCircle,
  CheckCircle,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Edit,
  Eye,
  Loader2,
  Package,
  Plus,
  Search,
  ShieldAlert,
  ShieldCheck,
  ShieldX,
  Trash2,
  X,
  XCircle,
} from "lucide-react";
import { useEffect, useState } from "react";

import AddProductModal from "@/components/admin/modal/AddProductModal";
import EditProductModal from "@/components/admin/modal/EditProductModal";
import ViewProductModal from "@/components/admin/modal/ViewProductModal";
import AdminPageGuard from "@/components/auth/AdminPageGuard";
import { useGrowthRate } from "@/hooks/useGrowthRate";
import { biovisionApi, dataUtils } from "@/lib/api-config";
import { components, pagination, typography } from "@/lib/biovision5-design";

interface ProductItem {
  id: string;
  name: string;
  description: string;
  short_description: string;
  certification_status:
  | "Certified"
  | "Pending"
  | "Rejected"
  | "Expired"
  | "string";
  certification_body: string;
  certification_id: string;
  certification_valid_until: string;
  created_at: string;
  updated_at: string;
  categoryId?: string;
  price?: number;
  image_url?: string;
}

interface ProductStats {
  total: number;
  certified: number;
  pending: number;
  rejected: number;
  expired: number;
}

const ProductsManagement = () => {
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState(false); // Never show loading
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [categories, setCategories] = useState<{ id: string; name: string }[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<ProductItem | null>(
    null
  );
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // Modal state for AddProductModal
  const [titleModal, setTitleModal] = useState("");
  const [description, setDescription] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  // Multiple selection state
  const [selectedProducts, setSelectedProducts] = useState<Set<string>>(
    new Set()
  );
  const [isSelectAll, setIsSelectAll] = useState(false);
  const [isSelectionMode, setIsSelectionMode] = useState(false);

  const itemsPerPage = 10;

  // Calculate growth rates
  const productsGrowth = useGrowthRate(products, "created_at");
  const certifiedProducts = products.filter(
    (p) => p.certification_status === "Certified"
  );
  const certifiedGrowth = useGrowthRate(certifiedProducts, "created_at");
  const pendingProducts = products.filter(
    (p) =>
      p.certification_status === "Pending" ||
      p.certification_status === "string" ||
      !p.certification_status
  );
  const pendingGrowth = useGrowthRate(pendingProducts, "created_at");

  // Calculate stats
  const stats: ProductStats = {
    total: products.length,
    certified: certifiedProducts.length,
    pending: pendingProducts.length,
    rejected: products.filter((p) => p.certification_status === "Rejected")
      .length,
    expired: products.filter((p) => p.certification_status === "Expired")
      .length,
  };

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setError(null);
      console.log("[PRODUCTS] Fetching products from database...");

      const response = await biovisionApi.getProducts();
      const productData = response.data || [];
      console.log("[PRODUCTS] Retrieved products:", productData.length);

      setProducts(productData);

      // Fetch categories
      const categoriesRes = await biovisionApi.getProductCategories();
      setCategories(categoriesRes.data || []);
    } catch (err) {
      console.error("Error fetching products:", err);
      setError("Failed to load products. Please try again.");
    }
  };

  const handleDeleteProduct = async () => {
    if (!selectedProduct) return;

    try {
      setIsDeleting(true);
      console.log(`[PRODUCTS] Deleting product ${selectedProduct.id}`);

      const response = await biovisionApi.deleteProduct(selectedProduct.id);

      if (response.success) {
        setProducts((prev) =>
          prev.filter((item) => item.id !== selectedProduct.id)
        );
        setSuccessMessage("Product deleted successfully!");
        setShowDeleteModal(false);
        setSelectedProduct(null);
      } else {
        throw new Error(response.message || "Failed to delete product");
      }
    } catch (err) {
      console.error("[PRODUCTS] Delete error:", err);
      setError(err instanceof Error ? err.message : "Failed to delete product");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleStatusChange = async (
    productId: string,
    newStatus: "Certified" | "Pending" | "Rejected"
  ) => {
    try {
      console.log(
        `[PRODUCTS] Changing status for ${productId} to ${newStatus}`
      );

      const response = await biovisionApi.updateProduct(productId, {
        certification_status: newStatus,
      });

      if (response.success) {
        setProducts((prev) =>
          prev.map((item) =>
            item.id === productId
              ? { ...item, certification_status: newStatus }
              : item
          )
        );
        setSuccessMessage(`Product status updated to ${newStatus}!`);
      } else {
        throw new Error(response.message || "Failed to update product status");
      }
    } catch (err) {
      console.error("[PRODUCTS] Status change error:", err);
      setError(err instanceof Error ? err.message : "Failed to update product status");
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

  const handleProductCreated = (productId: string) => {
    console.log("Product created with ID:", productId);
    loadData();
    setShowAddModal(false);
    resetModalState();
    setSuccessMessage("Product created successfully!");
  };

  const handleViewProduct = (product: ProductItem) => {
    setSelectedProduct(product);
    setIsViewModalOpen(true);
  };

  const handleEditProduct = (product: ProductItem) => {
    setSelectedProduct(product);
    setIsEditModalOpen(true);
  };

  const handleEditSave = (updatedProduct: Partial<ProductItem>) => {
    if (selectedProduct) {
      // Update the product in the state
      setProducts((prev) =>
        prev.map((item) =>
          item.id === selectedProduct.id
            ? {
              ...item,
              ...updatedProduct,
              updated_at: new Date().toISOString(),
            }
            : item
        )
      );
      setSuccessMessage("Product updated successfully!");
    }
  };

  const closeViewModal = () => {
    setIsViewModalOpen(false);
    setSelectedProduct(null);
  };

  const closeEditModal = () => {
    setIsEditModalOpen(false);
    setSelectedProduct(null);
  };

  // Multiple selection functions
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedProducts(
        new Set(paginatedProducts.map((product) => product.id))
      );
      setIsSelectAll(true);
    } else {
      setSelectedProducts(new Set());
      setIsSelectAll(false);
    }
  };

  const handleSelectProduct = (productId: string, checked: boolean) => {
    const newSelected = new Set(selectedProducts);
    if (checked) {
      newSelected.add(productId);
    } else {
      newSelected.delete(productId);
      setIsSelectAll(false);
    }
    setSelectedProducts(newSelected);

    if (newSelected.size === paginatedProducts.length) {
      setIsSelectAll(true);
    }
  };

  const handleBulkStatusChange = async (
    newStatus: "Certified" | "Pending" | "Rejected"
  ) => {
    if (selectedProducts.size === 0) return;

    try {
      console.log(
        `[PRODUCTS] Changing status for ${selectedProducts.size} products to ${newStatus}`
      );

      // Update each product via API
      const updatePromises = Array.from(selectedProducts).map((productId) =>
        biovisionApi.updateProduct(productId, { certification_status: newStatus })
      );

      const results = await Promise.allSettled(updatePromises);
      const successCount = results.filter((r) => r.status === "fulfilled" && (r.value as any).success).length;
      const failCount = results.length - successCount;

      // Update local state for successful updates
      setProducts((prev) =>
        prev.map((item) =>
          selectedProducts.has(item.id)
            ? { ...item, certification_status: newStatus }
            : item
        )
      );
      setSelectedProducts(new Set());
      setIsSelectAll(false);

      if (failCount > 0) {
        setSuccessMessage(`${successCount} products updated, ${failCount} failed.`);
      } else {
        setSuccessMessage(`${successCount} products updated to ${newStatus}!`);
      }
    } catch (err) {
      console.error("[PRODUCTS] Bulk status change error:", err);
      setError(err instanceof Error ? err.message : "Failed to update selected products");
    }
  };

  const handleBulkDelete = async () => {
    if (selectedProducts.size === 0) return;

    if (
      !confirm(
        `Are you sure you want to delete ${selectedProducts.size} selected products? This action cannot be undone.`
      )
    ) {
      return;
    }

    try {
      console.log(`[PRODUCTS] Deleting ${selectedProducts.size} products`);

      // Delete each product via API
      const deletePromises = Array.from(selectedProducts).map((productId) =>
        biovisionApi.deleteProduct(productId)
      );

      const results = await Promise.allSettled(deletePromises);
      const successCount = results.filter((r) => r.status === "fulfilled" && (r.value as any).success).length;
      const failCount = results.length - successCount;

      // Remove successfully deleted products from local state
      setProducts((prev) =>
        prev.filter((item) => !selectedProducts.has(item.id))
      );
      setSelectedProducts(new Set());
      setIsSelectAll(false);

      if (failCount > 0) {
        setSuccessMessage(`${successCount} products deleted, ${failCount} failed.`);
      } else {
        setSuccessMessage(`${successCount} products deleted successfully!`);
      }
    } catch (err) {
      console.error("[PRODUCTS] Bulk delete error:", err);
      setError(err instanceof Error ? err.message : "Failed to delete selected products");
    }
  };

  // Handle selection mode toggle
  const toggleSelectionMode = () => {
    if (isSelectionMode) {
      // Exiting selection mode - clear selections
      setSelectedProducts(new Set());
      setIsSelectAll(false);
    }
    setIsSelectionMode(!isSelectionMode);
  };

  const clearFilters = () => {
    setSearchQuery("");
    setStatusFilter("");
    setCategoryFilter("");
    setCurrentPage(1);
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

  // Filter and paginate products
  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      !searchQuery ||
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.certification_body
        .toLowerCase()
        .includes(searchQuery.toLowerCase());

    const matchesStatus =
      statusFilter === "all" ||
      !statusFilter ||
      product.certification_status.toLowerCase() === statusFilter.toLowerCase();

    const matchesCategory =
      categoryFilter === "all" ||
      !categoryFilter ||
      product.categoryId === categoryFilter;

    return matchesSearch && matchesStatus && matchesCategory;
  });

  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedProducts = filteredProducts.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  // Helper functions
  const getCertificationIcon = (status: string) => {
    switch (status) {
      case "Certified":
        return <ShieldCheck className="h-4 w-4 text-green-600" />;
      case "Pending":
      case "string":
      case "":
        return <ShieldAlert className="h-4 w-4 text-yellow-600" />;
      case "Rejected":
      case "Expired":
        return <ShieldX className="h-4 w-4 text-red-600" />;
      default:
        return <ShieldAlert className="h-4 w-4 text-gray-600" />;
    }
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case "Certified":
        return components.badge.success;
      case "Pending":
      case "string":
      case "":
        return components.badge.warning;
      case "Rejected":
      case "Expired":
        return components.badge.error;
      default:
        return components.badge.neutral;
    }
  };

  // No loading state - page shows immediately

  return (
    <div className="flex w-full min-h-screen flex-col items-start px-6 bg-admin-primary font-sans">
      {/* BioVision5 Elegant Header */}
      <section className="relative w-full flex items-center justify-between pt-6">
        <div className="flex flex-col">
          <h1 className={typography.pageTitle}>Product Management</h1>
          <p className={typography.pageSubtitle}>
            Manage product certifications and catalog across your platform.
          </p>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <input
            type="text"
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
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
      <div className="flex flex-col justify-center items-start w-full mb-6">
        <div className="flex flex-col lg:flex-row justify-between items-start w-full gap-[20px]">
          {/* Stats Cards */}
          <div className="flex  flex-col items-start gap-[10px] w-full">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-[20px] w-full min-w-0">
              <div className="flex w-full min-w-[200px] h-[160px] pt-0 px-[16px] pb-[24px] flex-col justify-center items-start gap-[18px] rounded-[10px] border border-[#2C2A29]/10 bg-[#FFFDF7]">
                <div className="text-[#2C2A29] font-helvetica text-[18px] font-medium leading-[28px]">
                  Listed Products
                </div>
                <div className="text-[#2C2A29] font-helvetica text-[36px] font-medium leading-[28px]">
                  {stats.total}
                </div>
                <div className="text-[#6BBF6F] font-helvetica text-[16px] font-normal leading-[24px]">
                  {productsGrowth.growthRate}% growth today
                </div>
              </div>

              <div className="flex w-full min-w-[200px] h-[160px] p-[16px_16px_24px] flex-col justify-center items-start gap-[18px] rounded-[10px] border border-[#2C2A29]/10 bg-[#F8FFEF]">
                <div className="text-[#2C2A29] font-helvetica text-[18px] font-medium leading-[28px]">
                  New Products
                </div>
                <div className="text-[#2C2A29] font-helvetica text-[36px] font-medium leading-[28px]">
                  {stats.certified}
                </div>
                <div className="text-[#6BBF6F] font-helvetica text-[16px] font-normal leading-[24px]">
                  {certifiedGrowth.growthRate}% growth today
                </div>
              </div>

              <div className="flex w-full min-w-[200px] h-[160px] p-[16px_16px_24px] flex-col justify-center items-start gap-[18px] rounded-[10px] border border-[#2C2A29]/10 bg-[#DFF1FF]">
                <div className="text-[#2C2A29] font-helvetica text-[18px] font-medium leading-[28px]">
                  Outlet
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

      {/* Bulk Actions */}
      {isSelectionMode && selectedProducts.size > 0 && (
        <div className="w-full mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-blue-900">
                {selectedProducts.size} product
                {selectedProducts.size > 1 ? "s" : ""} selected
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => handleBulkStatusChange("Certified")}
                className="px-3 py-1 text-sm bg-green-600 text-white rounded hover:bg-green-700"
              >
                Certify
              </button>
              <button
                onClick={() => handleBulkStatusChange("Pending")}
                className="px-3 py-1 text-sm bg-yellow-600 text-white rounded hover:bg-yellow-700"
              >
                Mark Pending
              </button>
              <button
                onClick={() => handleBulkStatusChange("Rejected")}
                className="px-3 py-1 text-sm bg-red-600 text-white rounded hover:bg-red-700"
              >
                Reject
              </button>
              <button
                onClick={handleBulkDelete}
                className="px-3 py-1 text-sm bg-red-600 text-white rounded hover:bg-red-700"
              >
                Delete Selected
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Actions and Search Section */}
      <div className="w-full mb-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex w-full items-center">
            <div className={typography.sectionTitle}>All Products</div>
          </div>
          <div className="flex items-center gap-3">
            <select
              value={statusFilter}
              name="statusFilter"
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 bg-white border-0 rounded-lg focus:ring-2 focus:ring-[#2E7D32] outline-none transition-all text-sm"
            >
              <option value="all">All Status</option>
              <option value="certified">Certified</option>
              <option value="pending">Pending</option>
              <option value="rejected">Rejected</option>
              <option value="expired">Expired</option>
            </select>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-4 py-2 bg-white border-0 rounded-lg focus:ring-2 focus:ring-[#2E7D32] outline-none transition-all text-sm"
            >
              <option value="all">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
            {/* {(searchQuery || statusFilter) && (
              <button
                onClick={clearFilters}
                className="flex items-center gap-2 px-3 py-2 text-sm text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                title="Clear all filters"
              >
                <RotateCcw className="h-4 w-4" />
                Clear
              </button>
            )} */}
            {!isSelectionMode ? (
              <>
                <button
                  onClick={toggleSelectionMode}
                  className="text-gray-700 text-center font-helvetica text-[14px] font-medium leading-normal flex h-[38px] px-4 py-[10px] justify-center items-center gap-[10px] rounded-lg bg-white border-0 whitespace-nowrap hover:bg-gray-50 transition-colors focus:ring-2 focus:ring-[#2E7D32] outline-none"
                >
                  <CheckSquare className="h-4 w-4" />
                  Select
                </button>
                <button
                  onClick={() => setShowAddModal(true)}
                  className="text-white text-center font-helvetica text-[14px] font-medium leading-normal flex h-[38px] px-4 py-[10px] justify-center items-center gap-[10px] rounded-[20px] bg-[#2E7D32] whitespace-nowrap hover:bg-[#1B5E20] transition-colors"
                >
                  <Plus className="h-4 w-4" />
                  Add Product
                </button>
              </>
            ) : (
              <button
                onClick={toggleSelectionMode}
                className="text-white text-center font-helvetica text-[14px] font-medium leading-normal flex h-[38px] px-4 py-[10px] justify-center items-center gap-[10px] rounded-[20px] bg-gray-600 whitespace-nowrap hover:bg-gray-700 transition-colors"
              >
                <X className="h-4 w-4" />
                Cancel
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Products Table */}
      <div className="w-full">
        <div className={`${components.table.container} table-enhanced`}>
          <table className="w-full">
            <thead className={components.table.header}>
              <tr className="table-header">
                <th className={`${components.table.headerCell} w-16`}>
                  {isSelectionMode ? (
                    <input
                      type="checkbox"
                      className="h-4 w-4 text-[#2E7D32] border-gray-300 rounded focus:ring-[#2E7D32]"
                      checked={isSelectAll}
                      onChange={(e) => handleSelectAll(e.target.checked)}
                    />
                  ) : (
                    "#"
                  )}
                </th>
                <th className={components.table.headerCell}>Product</th>
                <th className={components.table.headerCell}>Status</th>
                <th className={components.table.headerCell}>
                  Certification Body
                </th>
                <th className={components.table.headerCell}>Valid Until</th>
                <th className={components.table.headerCell}>Created</th>
                <th className={components.table.headerCell}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedProducts.map((product, index) => (
                <tr
                  key={product.id}
                  className={`${components.table.row} table-row-hover`}
                  data-table-row
                >
                  <td
                    className={`${components.table.cell} text-gray-500 font-medium`}
                  >
                    {isSelectionMode ? (
                      <input
                        type="checkbox"
                        className="h-4 w-4 text-[#2E7D32] border-gray-300 rounded focus:ring-[#2E7D32]"
                        checked={selectedProducts.has(product.id)}
                        onChange={(e) =>
                          handleSelectProduct(product.id, e.target.checked)
                        }
                      />
                    ) : (
                      startIndex + index + 1
                    )}
                  </td>
                  <td className={components.table.cellPrimary}>
                    <div>
                      <div className="font-medium flex items-center gap-2">
                        <Package className="h-4 w-4" />
                        {product.name}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        {product.short_description ||
                          product.description?.substring(0, 50) + "..."}
                      </div>
                    </div>
                  </td>
                  <td className={components.table.cell}>
                    <div className="flex items-center gap-2">
                      {getCertificationIcon(product.certification_status)}
                      <span
                        className={getStatusBadgeClass(
                          product.certification_status
                        )}
                      >
                        {product.certification_status === "string" ||
                          !product.certification_status
                          ? "Pending"
                          : product.certification_status}
                      </span>
                    </div>
                  </td>
                  <td className={components.table.cellSecondary}>
                    {product.certification_body || "Not specified"}
                  </td>
                  <td className={components.table.cellSecondary}>
                    {product.certification_valid_until
                      ? dataUtils.formatDate(product.certification_valid_until)
                      : "Not set"}
                  </td>
                  <td className={components.table.cellSecondary}>
                    {dataUtils.formatDate(product.created_at)}
                  </td>
                  <td className={components.table.cell}>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleViewProduct(product)}
                        className={`${components.button.icon} text-green-600 hover:bg-green-50`}
                        title="View Product"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleEditProduct(product)}
                        className={`${components.button.icon} text-blue-600 hover:bg-blue-50`}
                        title="Edit Product"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      {(product.certification_status === "Pending" ||
                        product.certification_status === "string" ||
                        !product.certification_status) && (
                          <>
                            <button
                              onClick={() =>
                                handleStatusChange(product.id, "Certified")
                              }
                              className={`${components.button.icon} text-green-600 hover:bg-green-50`}
                              title="Certify Product"
                            >
                              <CheckCircle className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() =>
                                handleStatusChange(product.id, "Rejected")
                              }
                              className={`${components.button.icon} text-red-600 hover:bg-red-50`}
                              title="Reject Product"
                            >
                              <XCircle className="h-4 w-4" />
                            </button>
                          </>
                        )}
                      <button
                        onClick={() => {
                          setSelectedProduct(product);
                          setShowDeleteModal(true);
                        }}
                        className={`${components.button.icon} text-red-600 hover:bg-red-50`}
                        title="Delete Product"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {paginatedProducts.length === 0 && (
            <div className="p-8 text-center text-gray-500">
              <Package className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>No products found</p>
              {(searchQuery || statusFilter) && (
                <p className="text-sm mt-2">
                  Try adjusting your search or filter criteria
                </p>
              )}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className={pagination.container}>
              <div className={pagination.info}>
                Showing {startIndex + 1} to{" "}
                {Math.min(startIndex + itemsPerPage, filteredProducts.length)}{" "}
                of {filteredProducts.length} products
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

      {/* Delete Confirmation Modal */}
      {showDeleteModal && selectedProduct && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center mb-4">
              <AlertCircle className="w-6 h-6 text-red-600 mr-3" />
              <h3 className="text-lg font-semibold text-gray-900">
                Confirm Delete
              </h3>
            </div>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete "{selectedProduct.name}"? This
              action cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setSelectedProduct(null);
                }}
                className={components.button.secondary}
                disabled={isDeleting}
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteProduct}
                disabled={isDeleting}
                className={`${components.button.danger} disabled:opacity-50 flex items-center gap-2`}
              >
                {isDeleting && <Loader2 className="h-4 w-4 animate-spin" />}
                {isDeleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Product Modal */}
      {showAddModal && (
        <AddProductModal
          isOpen={showAddModal}
          onClose={() => {
            setShowAddModal(false);
            resetModalState();
          }}
          onProductCreated={handleProductCreated}
        />
      )}

      {/* View Product Modal */}
      {isViewModalOpen && selectedProduct && (
        <ViewProductModal
          isOpen={isViewModalOpen}
          onClose={closeViewModal}
          product={selectedProduct}
        />
      )}

      {/* Edit Product Modal */}
      {isEditModalOpen && selectedProduct && (
        <EditProductModal
          isOpen={isEditModalOpen}
          onClose={closeEditModal}
          product={selectedProduct}
          onSave={handleEditSave}
        />
      )}
    </div>
  );
};

// Wrap with permission guard
const ProtectedProductsManagement = () => {
  return (
    <AdminPageGuard
      requiredPermissions={["products:view", "products:list"]}
      pageName="Product Management"
      description="You need product management permissions to view and manage products."
    >
      <ProductsManagement />
    </AdminPageGuard>
  );
};

export default ProtectedProductsManagement;
