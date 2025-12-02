"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save, Calendar, Upload } from "lucide-react";
import { biovisionApi } from "@/lib/api-config";

export default function DataEntryPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [indicators, setIndicators] = useState<any[]>([]);
    const [formData, setFormData] = useState({
        indicatorId: "",
        value: "",
        date: new Date().toISOString().split('T')[0],
        notes: "",
        evidenceUrl: "",
    });

    useEffect(() => {
        const fetchIndicators = async () => {
            try {
                const response = await biovisionApi.getIndicators();
                if (response.success) {
                    setIndicators(response.data);
                }
            } catch (error) {
                console.error("Failed to fetch indicators:", error);
            }
        };
        fetchIndicators();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const payload = {
                ...formData,
                value: parseFloat(formData.value),
                date: new Date(formData.date).toISOString(),
            };

            const response = await biovisionApi.addIndicatorData(formData.indicatorId, payload);
            if (response.success) {
                router.push("/admin/indicators");
            }
        } catch (error) {
            console.error("Failed to submit data:", error);
        } finally {
            setLoading(false);
        }
    };

    const selectedIndicator = indicators.find(i => i.id === formData.indicatorId);

    return (
        <div className="p-6 max-w-4xl mx-auto">
            <button
                onClick={() => router.back()}
                className="flex items-center text-gray-500 hover:text-gray-700 mb-6"
            >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Indicators
            </button>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                <div className="p-6 border-b border-gray-200">
                    <h1 className="text-2xl font-bold text-gray-900">Record Indicator Data</h1>
                    <p className="text-gray-500 mt-1">Submit new data points for tracking</p>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    <div className="grid grid-cols-1 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Select Indicator *
                            </label>
                            <select
                                required
                                value={formData.indicatorId}
                                onChange={(e) => setFormData({ ...formData, indicatorId: e.target.value })}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                            >
                                <option value="">-- Choose Indicator --</option>
                                {indicators.map((indicator) => (
                                    <option key={indicator.id} value={indicator.id}>
                                        {indicator.name} ({indicator.unit})
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Value {selectedIndicator?.unit ? `(${selectedIndicator.unit})` : ''} *
                                </label>
                                <input
                                    type="number"
                                    required
                                    step="any"
                                    value={formData.value}
                                    onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                                    placeholder="0.00"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Date of Measurement *
                                </label>
                                <div className="relative">
                                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                                    <input
                                        type="date"
                                        required
                                        value={formData.date}
                                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                                    />
                                </div>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Evidence / Documentation URL
                            </label>
                            <div className="relative">
                                <Upload className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                                <input
                                    type="url"
                                    value={formData.evidenceUrl}
                                    onChange={(e) => setFormData({ ...formData, evidenceUrl: e.target.value })}
                                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                                    placeholder="https://drive.google.com/..."
                                />
                            </div>
                            <p className="text-xs text-gray-500 mt-1">Link to supporting documents, photos, or reports.</p>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Notes / Comments
                            </label>
                            <textarea
                                rows={3}
                                value={formData.notes}
                                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                                placeholder="Any additional context about this data point..."
                            />
                        </div>
                    </div>

                    <div className="flex justify-end gap-4 pt-4 border-t border-gray-200">
                        <button
                            type="button"
                            onClick={() => router.back()}
                            className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition flex items-center gap-2 disabled:opacity-50"
                        >
                            {loading ? (
                                <>
                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                    Submitting...
                                </>
                            ) : (
                                <>
                                    <Save className="w-4 h-4" />
                                    Submit Data
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
