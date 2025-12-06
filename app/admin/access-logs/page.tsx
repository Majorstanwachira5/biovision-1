"use client";

import { biovisionApi, dataUtils } from "@/lib/api-config";
import {
    Activity,
    AlertTriangle,
    CheckCircle,
    ChevronLeft,
    ChevronRight,
    Clock,
    Database,
    RefreshCw,
    Search,
    Shield,
    Trash2,
    XCircle,
    BarChart2,
    User
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

interface AccessLog {
    id: string;
    userId?: string;
    method: string;
    url: string;
    statusCode: number;
    duration: number;
    ipAddress?: string;
    userAgent?: string;
    createdAt: string;
    user?: {
        email: string;
    };
}

interface Stats {
    totalRequests: number;
    uniqueUsers: number;
    errorRate: number;
    avgDuration: number;
}

export default function AccessLogsPage() {
    const [loading, setLoading] = useState(true);
    const [logs, setLogs] = useState<AccessLog[]>([]);
    const [stats, setStats] = useState<Stats | null>(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedMethod, setSelectedMethod] = useState<string>("all");
    const [selectedStatus, setSelectedStatus] = useState<string>("all");
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalItems, setTotalItems] = useState(0);
    const itemsPerPage = 20;

    useEffect(() => {
        loadData();
        loadStats();
    }, [currentPage, selectedMethod, selectedStatus]);

    const loadData = async () => {
        try {
            setLoading(true);
            const params: any = {
                page: currentPage,
                limit: itemsPerPage,
            };

            if (selectedMethod && selectedMethod !== "all") {
                params.method = selectedMethod;
            }

            if (selectedStatus && selectedStatus !== "all") {
                const [min, max] = selectedStatus.split('-').map(Number);
                if (max) {
                    // Backend might not support range directly, but let's assume exact for now or implement client side if needed
                    // Actually backend DTO has single statusCode.
                    // For now let's support exact codes common for filters: 200, 201, 400, 401, 403, 404, 500
                    if (min < 1000) params.statusCode = min;
                } else if (selectedStatus === 'error') {
                    // Custom logic might be needed, or we just filter by specific common error codes if API allows multiple
                }
            }

            if (searchQuery) {
                // Primitive search detection: URL contains query or IP matches
                // The DTO supports URL and IP, but not "search".
                // Use url for now as generic search placeholder if backend supports partial match on URL
                params.url = searchQuery;
            }

            const response = await biovisionApi.getAccessLogs(params);

            if (response.success && response.data) {
                // @ts-ignore
                const data = response.data.data || response.data;
                // @ts-ignore
                const meta = response.data.meta;

                setLogs(Array.isArray(data) ? data : []);
                if (meta) {
                    setTotalPages(meta.totalPages || 1);
                    setTotalItems(meta.total || 0);
                }
            } else {
                setLogs([]);
            }
        } catch (error) {
            console.error("[ACCESS-LOGS] Failed to load data:", error);
            toast.error("Failed to load access logs");
        } finally {
            setLoading(false);
        }
    };

    const loadStats = async () => {
        try {
            const response = await biovisionApi.getAccessLogStats(7); // Last 7 days
            if (response.success) {
                setStats(response.data);
            }
        } catch (error) {
            console.error("Failed to load stats", error);
        }
    }

    const handleRefresh = () => {
        loadData();
        loadStats();
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        setCurrentPage(1);
        loadData();
    };

    const handleCleanup = async () => {
        if (!confirm("Are you sure you want to delete access logs older than 30 days?")) {
            return;
        }

        try {
            const response = await biovisionApi.cleanupAccessLogs(30);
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

    const getMethodColor = (method: string) => {
        switch (method?.toUpperCase()) {
            case "GET": return "bg-blue-100 text-blue-700";
            case "POST": return "bg-green-100 text-green-700";
            case "PUT": return "bg-orange-100 text-orange-700";
            case "PATCH": return "bg-orange-100 text-orange-700";
            case "DELETE": return "bg-red-100 text-red-700";
            default: return "bg-gray-100 text-gray-700";
        }
    };

    const getStatusColor = (code: number) => {
        if (code >= 200 && code < 300) return "text-green-600";
        if (code >= 300 && code < 400) return "text-blue-600";
        if (code >= 400 && code < 500) return "text-orange-600";
        if (code >= 500) return "text-red-600";
        return "text-gray-600";
    };

    return (
        <div className="min-h-screen bg-admin-primary p-6">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-[#2c2a29] flex items-center gap-2">
                            <Activity className="h-8 w-8 text-blue-700" />
                            Access Logs
                        </h1>
                        <p className="text-gray-600 mt-1">
                            Monitor API traffic and system access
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
                            onClick={handleRefresh}
                            className="flex items-center gap-2 px-4 py-2 bg-[#2E7D32] text-white rounded-lg hover:bg-[#1B5E20] transition-colors"
                        >
                            <RefreshCw className="h-4 w-4" />
                            Refresh
                        </button>
                    </div>
                </div>

                {/* Stats */}
                {stats && (
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                        <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">Total Requests (7d)</p>
                                <p className="text-2xl font-bold">{dataUtils.formatNumber(stats.totalRequests)}</p>
                            </div>
                            <Database className="h-8 w-8 text-blue-500 opacity-20" />
                        </div>
                        <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">Unique Users</p>
                                <p className="text-2xl font-bold">{dataUtils.formatNumber(stats.uniqueUsers)}</p>
                            </div>
                            <User className="h-8 w-8 text-purple-500 opacity-20" />
                        </div>
                        <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">Error Rate</p>
                                <p className={`text-2xl font-bold ${stats.errorRate > 5 ? 'text-red-500' : 'text-green-500'}`}>
                                    {stats.errorRate.toFixed(1)}%
                                </p>
                            </div>
                            <AlertTriangle className={`h-8 w-8 opacity-20 ${stats.errorRate > 5 ? 'text-red-500' : 'text-green-500'}`} />
                        </div>
                        <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">Avg Duration</p>
                                <p className="text-2xl font-bold">{Math.round(stats.avgDuration)}ms</p>
                            </div>
                            <Clock className="h-8 w-8 text-orange-500 opacity-20" />
                        </div>
                    </div>
                )}

                {/* Filters */}
                <div className="bg-white rounded-lg border border-gray-200 p-4 mb-6 shadow-sm">
                    <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Search URL</label>
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Search URL path..."
                                    className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent outline-none"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Method</label>
                            <select
                                value={selectedMethod}
                                onChange={(e) => setSelectedMethod(e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2E7D32] outline-none"
                            >
                                <option value="all">All Methods</option>
                                <option value="GET">GET</option>
                                <option value="POST">POST</option>
                                <option value="PUT">PUT</option>
                                <option value="PATCH">PATCH</option>
                                <option value="DELETE">DELETE</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Status Code</label>
                            <select
                                value={selectedStatus}
                                onChange={(e) => setSelectedStatus(e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2E7D32] outline-none"
                            >
                                <option value="all">All Statuses</option>
                                <option value="200">200 OK</option>
                                <option value="201">201 Created</option>
                                <option value="400">400 Bad Request</option>
                                <option value="401">401 Unauthorized</option>
                                <option value="403">403 Forbidden</option>
                                <option value="404">404 Not Found</option>
                                <option value="500">500 Server Error</option>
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
                                    <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Status</th>
                                    <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Time</th>
                                    <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">User</th>
                                    <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Method</th>
                                    <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">URL</th>
                                    <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Duration</th>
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
                                ) : logs.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="text-center py-12 text-gray-500">
                                            No access logs found matching your criteria.
                                        </td>
                                    </tr>
                                ) : (
                                    logs.map((log) => (
                                        <tr key={log.id} className="hover:bg-gray-50 transition-colors">
                                            <td className="py-3 px-4 font-mono font-medium">
                                                <span className={`${getStatusColor(log.statusCode)}`}>
                                                    {log.statusCode}
                                                </span>
                                            </td>
                                            <td className="py-3 px-4 text-sm text-gray-600 whitespace-nowrap">
                                                {dataUtils.formatDateTime(log.createdAt)}
                                            </td>
                                            <td className="py-3 px-4 text-sm">
                                                {log.userId ? (log.user?.email || log.userId) : '-'}
                                            </td>
                                            <td className="py-3 px-4">
                                                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getMethodColor(log.method)}`}>
                                                    {log.method}
                                                </span>
                                            </td>
                                            <td className="py-3 px-4 text-sm text-gray-700 font-mono max-w-xs truncate" title={log.url}>
                                                {log.url}
                                            </td>
                                            <td className="py-3 px-4 text-sm text-gray-600">
                                                {log.duration}ms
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
