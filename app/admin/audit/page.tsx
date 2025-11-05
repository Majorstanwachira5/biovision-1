"use client";

import { useAdminUser } from "@/components/admin/AdminUserContext";
import {
  auditLogger,
  auditService,
  type AuditLog,
} from "@/lib/api/externalApiService";
import {
  Activity,
  ChevronLeft,
  ChevronRight,
  Filter,
  RefreshCw,
  Search,
  Shield,
} from "lucide-react";
import { useEffect, useState } from "react";

const AuditSecurityPage = () => {
  const { user } = useAdminUser();
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState({
    severity: "",
    action: "",
    startDate: "",
    endDate: "",
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
  });

  useEffect(() => {
    if (user) {
      fetchAuditLogs();
      // Log audit page access
      auditLogger.logAction("AUDIT_PAGE_ACCESS", "audit", {
        userId: user.id,
        timestamp: new Date().toISOString(),
      });
    }
  }, [user, pagination.page]);

  const fetchAuditLogs = async () => {
    setLoading(true);
    try {
      const response = await auditService.getLogs({
        page: pagination.page,
        limit: pagination.limit,
        ...filters,
        ...(searchTerm && { userId: searchTerm }),
      });

      setAuditLogs(response.logs);
      setPagination((prev) => ({
        ...prev,
        total: response.total,
      }));
    } catch (error) {
      console.error("Failed to fetch audit logs:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    setPagination((prev) => ({ ...prev, page: 1 }));
    fetchAuditLogs();
  };

  const handleFilterChange = (key: string, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleString();
  };

  const getSeverityColor = (severity: string) => {
    switch (severity?.toLowerCase()) {
      case "critical":
        return "text-red-600 bg-red-50 border-red-200";
      case "high":
        return "text-orange-600 bg-orange-50 border-orange-200";
      case "medium":
        return "text-yellow-600 bg-yellow-50 border-yellow-200";
      case "low":
        return "text-green-600 bg-green-50 border-green-200";
      default:
        return "text-gray-600 bg-gray-50 border-gray-200";
    }
  };

  const totalPages = Math.ceil(pagination.total / pagination.limit);

  return (
    <div className="flex w-full flex-col items-start gap-5 p-4 md:p-6 lg:p-5 bg-white font-sans max-w-[1338px] mx-auto">
      {/* Header */}
      <section className="mb-8">
        <h1 className="text-3xl font-bold text-[#2c2a29] mb-2 flex items-center gap-2">
          <Shield className="w-8 h-8 text-blue-600" />
          Audit & Security Logs
        </h1>
        <p className="text-[#666666]">
          Review admin activity, login attempts, and sensitive changes in
          real-time
        </p>
      </section>

      {/* Filters and Search */}
      <div className="w-full bg-white rounded-xl border border-gray-300 p-6 mb-6">
        <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
          <Filter className="w-5 h-5" />
          Filters & Search
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
          <div>
            <label className="text-sm font-medium mb-1 block">
              Search User
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Enter user ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-3 py-2 border rounded-lg w-full"
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-medium mb-1 block">Severity</label>
            <select
              value={filters.severity}
              onChange={(e) => handleFilterChange("severity", e.target.value)}
              className="w-full p-2 border rounded-lg"
            >
              <option value="">All Severities</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </div>

          <div>
            <label className="text-sm font-medium mb-1 block">Start Date</label>
            <input
              type="date"
              value={filters.startDate}
              onChange={(e) => handleFilterChange("startDate", e.target.value)}
              className="w-full p-2 border rounded-lg"
            />
          </div>

          <div>
            <label className="text-sm font-medium mb-1 block">End Date</label>
            <input
              type="date"
              value={filters.endDate}
              onChange={(e) => handleFilterChange("endDate", e.target.value)}
              className="w-full p-2 border rounded-lg"
            />
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={handleSearch}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            <Search className="w-4 h-4" />
            Search
          </button>
          <button
            onClick={fetchAuditLogs}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Audit Logs */}
      <div className="w-full bg-white rounded-xl border border-gray-300">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <Activity className="w-5 h-5" />
            Recent Audit Activity ({pagination.total} total)
          </h2>
        </div>
        <div className="p-6">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p className="text-gray-600">Loading audit logs...</p>
              </div>
            </div>
          ) : auditLogs.length === 0 ? (
            <div className="text-center py-12">
              <Activity className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No audit logs found</p>
            </div>
          ) : (
            <div className="space-y-4">
              {auditLogs.map((log, index) => (
                <div
                  key={log.id || index}
                  className="p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="font-medium text-lg">
                          {log.action}
                        </span>
                        <span
                          className={`px-2 py-1 text-xs rounded-full border ${getSeverityColor(
                            log.severity
                          )}`}
                        >
                          {log.severity}
                        </span>
                      </div>
                      <div className="text-sm text-gray-600 mb-2">
                        <span className="font-medium">Resource:</span>{" "}
                        {log.resource}
                      </div>
                      <div className="text-sm text-gray-600 mb-2">
                        <span className="font-medium">User ID:</span>{" "}
                        {log.userId}
                      </div>
                      {log.details && (
                        <div className="text-sm text-gray-600 mb-2">
                          <span className="font-medium">Details:</span>{" "}
                          {typeof log.details === "string"
                            ? log.details
                            : JSON.stringify(log.details)}
                        </div>
                      )}
                      <div className="text-sm text-gray-500">
                        <span className="font-medium">IP:</span> {log.ipAddress}{" "}
                        |<span className="font-medium"> Time:</span>{" "}
                        {formatTimestamp(log.timestamp)}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-6 pt-4 border-t">
              <div className="text-sm text-gray-600">
                Showing {(pagination.page - 1) * pagination.limit + 1} to{" "}
                {Math.min(pagination.page * pagination.limit, pagination.total)}{" "}
                of {pagination.total} entries
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() =>
                    setPagination((prev) => ({ ...prev, page: prev.page - 1 }))
                  }
                  disabled={pagination.page === 1}
                  className="flex items-center gap-1 px-3 py-1 border rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Previous
                </button>
                <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded">
                  Page {pagination.page} of {totalPages}
                </span>
                <button
                  onClick={() =>
                    setPagination((prev) => ({ ...prev, page: prev.page + 1 }))
                  }
                  disabled={pagination.page === totalPages}
                  className="flex items-center gap-1 px-3 py-1 border rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AuditSecurityPage;
