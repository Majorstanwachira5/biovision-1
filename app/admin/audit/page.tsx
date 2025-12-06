"use client";

import { biovisionApi, dataUtils } from "@/lib/api-config";
import {
  AlertTriangle,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  Clock,
  Database,
  RefreshCw,
  Search,
  Shield,
  User,
  XCircle,
  Download,
  Trash2,
  Filter
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

interface AuditLog {
  id: string;
  userId: string;
  action: string;
  resource: string;
  resourceId: string;
  details: any;
  ipAddress: string;
  userAgent: string;
  createdAt: string;
  user?: {
    firstName: string;
    lastName: string;
    email: string;
  };
}

export default function AuditLogsPage() {
  const [loading, setLoading] = useState(true);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedResource, setSelectedResource] = useState<string>("all");
  const [selectedAction, setSelectedAction] = useState<string>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const itemsPerPage = 20;

  useEffect(() => {
    loadAuditData();
  }, [currentPage, selectedResource, selectedAction]);

  const loadAuditData = async () => {
    try {
      setLoading(true);
      const params: any = {
        page: currentPage,
        limit: itemsPerPage,
        sortBy: 'createdAt',
        sortOrder: 'desc'
      };

      if (selectedResource && selectedResource !== "all") {
        params.resource = selectedResource;
      }

      if (selectedAction && selectedAction !== "all") {
        params.action = selectedAction;
      }

      if (searchQuery) {
        params.search = searchQuery;
      }

      const response = await biovisionApi.getAuditLogs(params);

      if (response.success && response.data) {
        // Backend returns { data: [], meta: { total, page, limit, totalPages } }
        // @ts-ignore
        const data = response.data.data || response.data;
        // @ts-ignore
        const meta = response.data.meta;

        setAuditLogs(Array.isArray(data) ? data : []);
        if (meta) {
          setTotalPages(meta.totalPages || 1);
          setTotalItems(meta.total || 0);
        }
      } else {
        setAuditLogs([]);
      }
    } catch (error) {
      console.error("[AUDIT-LOGS] Failed to load data:", error);
      toast.error("Failed to load audit logs");
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => loadAuditData();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1);
    loadAuditData();
  };

  const handleExport = async () => {
    const toastId = toast.loading("Exporting audit logs...");
    try {
      const response = await biovisionApi.exportAuditLogs({
        format: 'csv',
        startDate: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString() // Default last 90 days
      });

      if (response.success) {
        // Create blob and download
        const blob = new Blob([response.data], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `audit-logs-${new Date().toISOString()}.csv`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        toast.dismiss(toastId);
        toast.success("Audit logs exported successfully");
      } else {
        toast.dismiss(toastId);
        toast.error("Export failed");
      }
    } catch (error) {
      toast.dismiss(toastId);
      toast.error("Failed to export logs");
      console.error(error);
    }
  };

  const handleCleanup = async () => {
    if (!confirm("Are you sure you want to delete audit logs older than 90 days? This action cannot be undone.")) {
      return;
    }

    try {
      const response = await biovisionApi.cleanupAuditLogs(90);
      if (response.success) {
        toast.success(response.message || "Cleanup successful");
        handleRefresh();
      } else {
        toast.error("Cleanup failed");
      }
    } catch (error) {
      toast.error("Cleanup failed");
      console.error(error);
    }
  };

  const getActionColor = (action: string) => {
    switch (action?.toUpperCase()) {
      case "POST":
      case "CREATE":
        return "bg-green-100 text-green-700";
      case "PUT":
      case "PATCH":
      case "UPDATE":
        return "bg-blue-100 text-blue-700";
      case "DELETE":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <div className="min-h-screen bg-admin-primary p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-[#2c2a29] flex items-center gap-2">
              <Shield className="h-8 w-8 text-green-700" />
              Audit Trail
            </h1>
            <p className="text-gray-600 mt-1">
              Monitor system activities and user actions
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleCleanup}
              className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              <Trash2 className="h-4 w-4" />
              Cleanup Old Logs
            </button>
            <button
              onClick={handleExport}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Download className="h-4 w-4" />
              Export CSV
            </button>
            <button
              onClick={handleRefresh}
              className="flex items-center gap-2 px-4 py-2 bg-[#2E7D32] text-white rounded-lg hover:bg-[#1B5E20] transition-colors"
            >
              <RefreshCw className="h-4 w-4" />
              Refresh
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg border border-gray-200 p-4 mb-6 shadow-sm">
          <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Search</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search details..."
                  className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Action</label>
              <select
                value={selectedAction}
                onChange={(e) => setSelectedAction(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2E7D32] outline-none"
              >
                <option value="all">All Actions</option>
                <option value="create">Create</option>
                <option value="update">Update</option>
                <option value="delete">Delete</option>
                <option value="login">Login</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Resource</label>
              <select
                value={selectedResource}
                onChange={(e) => setSelectedResource(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2E7D32] outline-none"
              >
                <option value="all">All Resources</option>
                <option value="users">Users</option>
                <option value="products">Products</option>
                <option value="orders">Orders</option>
                <option value="content">Content</option>
              </select>
            </div>
          </form>
        </div>

        {/* Table */}
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Warning</th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Time</th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">User</th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Action</th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Resource</th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Details</th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">IP Address</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="text-center py-12">
                      <div className="flex justify-center items-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#2E7D32]"></div>
                      </div>
                    </td>
                  </tr>
                ) : auditLogs.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-12 text-gray-500">
                      No audit logs found matching your criteria.
                    </td>
                  </tr>
                ) : (
                  auditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-gray-50 transition-colors">
                      <td className="py-3 px-4">
                        {/* Basic status indicator - assuming all logs are 'info' or successful for now */}
                        <CheckCircle className="w-4 h-4 text-green-500" />
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-600 whitespace-nowrap">
                        {dataUtils.formatDateTime(log.createdAt)}
                      </td>
                      <td className="py-3 px-4">
                        <div className="text-sm font-medium text-gray-900">
                          {log.user ? `${log.user.firstName} ${log.user.lastName}` : 'System/Unknown'}
                        </div>
                        <div className="text-xs text-gray-500">
                          {log.user?.email}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getActionColor(log.action)}`}>
                          {log.action.toUpperCase()}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-700">
                        {log.resource} <span className="text-gray-400 text-xs">({log.resourceId})</span>
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-500 max-w-xs truncate" title={JSON.stringify(log.details)}>
                        {log.details ?
                          (log.details.url ? log.details.url : JSON.stringify(log.details).substring(0, 30) + '...')
                          : '-'}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-500">
                        {log.ipAddress}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="border-t border-gray-200 px-4 py-3 flex items-center justify-between bg-gray-50">
            <div className="text-sm text-gray-700">
              Showing <span className="font-medium">{(currentPage - 1) * itemsPerPage + 1}</span> to{" "}
              <span className="font-medium">{Math.min(currentPage * itemsPerPage, totalItems)}</span> of{" "}
              <span className="font-medium">{totalItems}</span> results
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="p-2 border border-gray-300 rounded-md bg-white hover:bg-gray-50 disabled:opacity-50"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage >= totalPages}
                className="p-2 border border-gray-300 rounded-md bg-white hover:bg-gray-50 disabled:opacity-50"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
