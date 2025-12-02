"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Plus, Search, Filter, Activity, BarChart2, FileText, Upload } from "lucide-react";
import { biovisionApi } from "@/lib/api-config";

export default function IndicatorsPage() {
    const router = useRouter();
    const [indicators, setIndicators] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [typeFilter, setTypeFilter] = useState("ALL");

    useEffect(() => {
        fetchIndicators();
    }, [typeFilter]);

    const fetchIndicators = async () => {
        try {
            setLoading(true);
            const response = await biovisionApi.getIndicators({
                type: typeFilter !== "ALL" ? typeFilter : undefined,
            });
            if (response.success) {
                setIndicators(response.data);
            }
        } catch (error) {
            console.error("Failed to fetch indicators:", error);
        } finally {
            setLoading(false);
        }
    };

    const filteredIndicators = indicators.filter((indicator) =>
        indicator.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Indicators & M&E</h1>
                    <p className="text-gray-500">Track key performance indicators and impact metrics</p>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={() => router.push("/admin/indicators/data-entry")}
                        className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-gray-50 transition"
                    >
                        <FileText className="w-4 h-4" />
                        Data Entry
                    </button>
                    <button
                        onClick={() => router.push("/admin/indicators/create")}
                        className="bg-green-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-green-700 transition"
                    >
                        <Plus className="w-4 h-4" />
                        New Indicator
                    </button>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white p-4 rounded-lg shadow-sm mb-6 flex gap-4 items-center">
                <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                        type="text"
                        placeholder="Search indicators..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                </div>
                <div className="flex items-center gap-2">
                    <Filter className="w-4 h-4 text-gray-500" />
                    <select
                        value={typeFilter}
                        onChange={(e) => setTypeFilter(e.target.value)}
                        className="border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
                    >
                        <option value="ALL">All Types</option>
                        <option value="QUANTITATIVE">Quantitative</option>
                        <option value="QUALITATIVE">Qualitative</option>
                    </select>
                </div>
            </div>

            {/* Indicators Table */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 border-b border-gray-200">
                        <tr>
                            <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Indicator Name</th>
                            <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Type</th>
                            <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Frequency</th>
                            <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Target</th>
                            <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Project</th>
                            <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Data Points</th>
                            <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {loading ? (
                            <tr>
                                <td colSpan={7} className="px-6 py-12 text-center">
                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto"></div>
                                </td>
                            </tr>
                        ) : filteredIndicators.length === 0 ? (
                            <tr>
                                <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                                    No indicators found. Create one to get started.
                                </td>
                            </tr>
                        ) : (
                            filteredIndicators.map((indicator) => (
                                <tr key={indicator.id} className="hover:bg-gray-50 transition">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center">
                                            <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center mr-3 text-green-600">
                                                <Activity className="w-4 h-4" />
                                            </div>
                                            <div>
                                                <p className="font-medium text-gray-900">{indicator.name}</p>
                                                <p className="text-xs text-gray-500 truncate max-w-xs">{indicator.description}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${indicator.type === 'QUANTITATIVE' ? 'bg-blue-100 text-blue-800' : 'bg-purple-100 text-purple-800'
                                            }`}>
                                            {indicator.type}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-600">
                                        {indicator.frequency}
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-600">
                                        {indicator.target ? `${indicator.target} ${indicator.unit || ''}` : '-'}
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-600">
                                        {indicator.project?.title || 'General'}
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-600">
                                        {indicator._count?.data || 0} entries
                                    </td>
                                    <td className="px-6 py-4">
                                        <button className="text-green-600 hover:text-green-800 font-medium text-sm">
                                            View Data
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
