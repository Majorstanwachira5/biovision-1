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
} from "lucide-react";
import { useEffect, useState } from "react";

interface AuditLog {
  id: string;
  user_id: string;
  username: string;
  ip_address: string;
  service_name: string;
  status_code: number;
  session_id: string;
  user_email: string;
  event_type: string;
  event_description: string;
  entity_affected: string;
  entity_id: string;
  http_method: string;
  request_url: string;
  query_params: string;
  request_body: any;
  response_body: any;
  execution_time: number;
  location: string;
  user_agent: string;
  device_type: string;
  device_model: string;
  os: string;
  browser: string;
  auth_method: string;
  roles: string;
  permissions: string;
  is_successful: boolean;
  created_at?: string;
  timestamp?: string;
}

export default function AuditLogsPage() {
  const [loading, setLoading] = useState(true);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedService, setSelectedService] = useState<string>("all");
  const [selectedEventType, setSelectedEventType] = useState<string>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [realTimeMode, setRealTimeMode] = useState(false);
  const itemsPerPage = 20;

  useEffect(() => {
    // Temporarily comment out loadAuditData to test raw fetch
    // loadAuditData();
    testFetchAuditLogs();

    // Set up real-time updates
    if (realTimeMode) {
      const interval = setInterval(() => {
        loadAuditData();
      }, 30000); // Update every 30 seconds

      return () => clearInterval(interval);
    }
  }, [currentPage, selectedService, selectedEventType, realTimeMode, searchQuery]);

  const testFetchAuditLogs = async () => {
    try {
      console.log("[AUDIT-SERVICE-TEST] Initiating raw fetch test...");
      const baseUrl = "http://139.59.165.92:5001/api/auditservice/v1";
      const endpoint = "/audits";
      const url = `${baseUrl}${endpoint}?page=1&pageSize=10`;
      console.log(`[AUDIT-SERVICE-TEST] Fetching URL: ${url}`);

      const response = await fetch(url, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json",
          // "x-api-key": "", // API_KEY is empty, so not needed
        },
        mode: "cors",
        credentials: "omit",
        signal: AbortSignal.timeout(30000),
      });

      console.log(`[AUDIT-SERVICE-TEST] Raw response status: ${response.status}`);
      console.log(`[AUDIT-SERVICE-TEST] Raw response ok: ${response.ok}`);

      if (!response.ok) {
        const errorText = await response.text();
        console.error(`[AUDIT-SERVICE-TEST] Raw fetch failed: ${response.status} ${response.statusText}`, errorText);
        return;
      }

      const data = await response.json();
      console.log("[AUDIT-SERVICE-TEST] Raw fetch successful, data:", data);

    } catch (error) {
      console.error("[AUDIT-SERVICE-TEST] Raw fetch caught error:", error);
    }
  };

  const loadAuditData = async () => {
    try {
      setLoading(true);
      console.log("[AUDIT-LOGS] Loading audit trail data from API...");

              const params: any = {
              page: currentPage,
              pageSize: itemsPerPage, // Changed from limit to pageSize
            };
      if (selectedService && selectedService !== "all") {
        params.service_name = selectedService;
      }

      if (selectedEventType && selectedEventType !== "all") {
        params.event_type = selectedEventType;
      }

      const response = await biovisionApi.getAuditLogs(params);

      console.log("[AUDIT-LOGS] Received data:", response);

      if (response.success && response.data) {
        const logs = Array.isArray(response.data) ? response.data : [];
        setAuditLogs(logs);
      } else {
        setAuditLogs([]);
      }
    } catch (error) {
      console.error("[AUDIT-LOGS] Failed to load audit data:", error);
      setAuditLogs([]);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    loadAuditData();
  };

  // Calculate metrics from real data
  const metrics = {
    totalLogs: auditLogs.length,
    successfulActions: auditLogs.filter((log) => log.is_successful).length,
    failedActions: auditLogs.filter((log) => !log.is_successful).length,
    uniqueUsers: new Set(auditLogs.map((log) => log.user_id)).size,
    uniqueServices: new Set(auditLogs.map((log) => log.service_name)).size,
    avgExecutionTime:
      auditLogs.length > 0
        ? (
            auditLogs.reduce((sum, log) => sum + (log.execution_time || 0), 0) /
            auditLogs.length
          ).toFixed(2)
        : "0",
  };

  // Filter logs based on search
  const filteredLogs = auditLogs.filter((log) => {
    const searchLower = searchQuery.toLowerCase();
    return (
      !searchQuery ||
      log.user_email?.toLowerCase().includes(searchLower) ||
      log.username?.toLowerCase().includes(searchLower) ||
      log.event_type?.toLowerCase().includes(searchLower) ||
      log.service_name?.toLowerCase().includes(searchLower) ||
      log.event_description?.toLowerCase().includes(searchLower) ||
      log.ip_address?.toLowerCase().includes(searchLower)
    );
  });

  // Get unique services and event types for filters
  const services = [
    "all",
    ...Array.from(
      new Set(auditLogs.map((log) => log.service_name).filter(Boolean))
    ),
  ];
  const eventTypes = [
    "all",
    ...Array.from(
      new Set(auditLogs.map((log) => log.event_type).filter(Boolean))
    ),
  ];

  const getStatusIcon = (isSuccessful: boolean, statusCode: number) => {
    if (isSuccessful && statusCode >= 200 && statusCode < 300) {
      return <CheckCircle className="w-4 h-4 text-green-600" />;
    } else if (statusCode >= 400 && statusCode < 500) {
      return <AlertTriangle className="w-4 h-4 text-yellow-600" />;
    } else if (statusCode >= 500) {
      return <XCircle className="w-4 h-4 text-red-600" />;
    }
    return <Clock className="w-4 h-4 text-gray-600" />;
  };

  const getMethodColor = (method: string) => {
    switch (method?.toUpperCase()) {
      case "GET":
        return "bg-blue-100 text-blue-700";
      case "POST":
        return "bg-green-100 text-green-700";
      case "PUT":
        return "bg-yellow-100 text-yellow-700";
      case "PATCH":
        return "bg-orange-100 text-orange-700";
      case "DELETE":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const totalPages = Math.ceil(filteredLogs.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedLogs = filteredLogs.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-admin-primary flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#2E7D32] mx-auto mb-4"></div>
          <p className="text-gray-600">Loading audit logs...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-admin-primary p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-[#2c2a29] flex items-center gap-2">
                <Shield className="h-8 w-8" />
                Audit Trail
              </h1>
              <p className="text-gray-600 mt-1">
                Monitor all system activities and user actions
              </p>
            </div>
            <button
              onClick={handleRefresh}
              className="flex items-center gap-2 px-4 py-2 bg-[#2E7D32] text-white rounded-lg hover:bg-[#1B5E20] transition-colors"
            >
              <RefreshCw className="h-4 w-4" />
              Refresh
            </button>
          </div>
        </div>

        {/* Metrics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Logs</p>
                <p className="text-2xl font-bold text-gray-900">
                  {metrics.totalLogs}
                </p>
              </div>
              <Database className="h-8 w-8 text-blue-500" />
            </div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Successful</p>
                <p className="text-2xl font-bold text-green-600">
                  {metrics.successfulActions}
                </p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Failed</p>
                <p className="text-2xl font-bold text-red-600">
                  {metrics.failedActions}
                </p>
              </div>
              <XCircle className="h-8 w-8 text-red-500" />
            </div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Unique Users</p>
                <p className="text-2xl font-bold text-gray-900">
                  {metrics.uniqueUsers}
                </p>
              </div>
              <User className="h-8 w-8 text-purple-500" />
            </div>
          </div>
        </div>

        {/* Filters and Search */}
        <div className="bg-white rounded-lg border border-gray-200 p-4 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Search
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by user, event, IP..."
                  className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Service
              </label>
              <select
                value={selectedService}
                onChange={(e) => setSelectedService(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent"
              >
                {services.map((service) => (
                  <option key={service} value={service}>
                    {service === "all" ? "All Services" : service}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Event Type
              </label>
              <select
                value={selectedEventType}
                onChange={(e) => setSelectedEventType(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent"
              >
                {eventTypes.map((type) => (
                  <option key={type} value={type}>
                    {type === "all" ? "All Types" : type}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Audit Logs Table */}
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">
                    Status
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">
                    Time
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">
                    User
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">
                    Event
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">
                    Service
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">
                    Method
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">
                    IP Address
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">
                    Exec Time
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {paginatedLogs.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="text-center py-8 text-gray-500">
                      No audit logs found
                    </td>
                  </tr>
                ) : (
                  paginatedLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-gray-50">
                      <td className="py-3 px-4">
                        {getStatusIcon(log.is_successful, log.status_code)}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-900">
                        {log.created_at
                          ? dataUtils.formatDate(log.created_at)
                          : "N/A"}
                      </td>
                      <td className="py-3 px-4">
                        <div className="text-sm font-medium text-gray-900">
                          {log.username || "Unknown"}
                        </div>
                        <div className="text-xs text-gray-500">
                          {log.user_email || log.user_id}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="text-sm text-gray-900">
                          {log.event_type || "N/A"}
                        </div>
                        <div className="text-xs text-gray-500 max-w-xs truncate">
                          {log.event_description}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-900">
                        {log.service_name || "N/A"}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getMethodColor(
                            log.http_method
                          )}`}
                        >
                          {log.http_method || "N/A"}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-900">
                        {log.ip_address || "N/A"}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-900">
                        {log.execution_time || 0}ms
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="border-t border-gray-200 px-4 py-3 flex items-center justify-between">
              <div className="text-sm text-gray-700">
                Showing {startIndex + 1} to{" "}
                {Math.min(startIndex + itemsPerPage, filteredLogs.length)} of{" "}
                {filteredLogs.length} logs
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    setCurrentPage((prev) => Math.max(1, prev - 1))
                  }
                  disabled={currentPage === 1}
                  className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="text-sm text-gray-700">
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  onClick={() =>
                    setCurrentPage((prev) => Math.min(totalPages, prev + 1))
                  }
                  disabled={currentPage === totalPages}
                  className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
