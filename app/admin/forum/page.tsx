"use client";

import { useState, useEffect } from "react";
import { MessageSquare, Search, Trash2, Lock, Unlock, Eye, RefreshCw, AlertTriangle } from "lucide-react";
import { authService, biovisionApi } from "@/lib/api-config";
import AdminPageGuard from "@/components/auth/AdminPageGuard";

interface Topic {
    id: string;
    title: string;
    content: string;
    author: {
        firstName: string;
        lastName: string;
        email: string;
    };
    createdAt: string;
    updatedAt: string;
    isLocked: boolean;
    isPinned: boolean;
    views: number;
    _count?: { posts: number };
}

export default function ForumPage() {
    const [topics, setTopics] = useState<Topic[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [isProcessing, setIsProcessing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        loadTopics();
    }, [currentPage, searchQuery]);

    const loadTopics = async () => {
        setLoading(true);
        try {
            const response = await biovisionApi.getForumTopics({
                page: currentPage,
                limit: 10,
                search: searchQuery
            });
            if (response.success && response.data) {
                setTopics(response.data);
            }
        } catch (err) {
            console.error(err);
            setError("Failed to load topics");
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure you want to delete this topic?")) return;
        setIsProcessing(true);
        try {
            await biovisionApi.deleteForumTopic(id);
            setTopics(topics.filter(t => t.id !== id));
        } catch (err) {
            alert("Failed to delete topic");
        } finally {
            setIsProcessing(false);
        }
    };

    const handleLock = async (id: string, currentStatus: boolean) => {
        setIsProcessing(true);
        try {
            await biovisionApi.toggleForumTopicLock(id, !currentStatus);
            setTopics(topics.map(t => t.id === id ? { ...t, isLocked: !currentStatus } : t));
        } catch (err) {
            alert("Failed to update lock status");
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <AdminPageGuard requiredPermissions={["content:view"]}>
            <div className="p-6 max-w-7xl mx-auto space-y-6">
                <div className="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                            <MessageSquare className="text-green-600" />
                            Forum Management
                        </h1>
                        <p className="text-gray-500 mt-1">Moderate community discussions</p>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                            <input
                                type="text"
                                placeholder="Search topics..."
                                className="pl-10 pr-4 py-2 border rounded-xl focus:ring-2 focus:ring-green-500 outline-none w-64"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                        <button onClick={loadTopics} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                            <RefreshCw size={20} className="text-gray-600" />
                        </button>
                    </div>
                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    {loading ? (
                        <div className="p-12 flex justify-center text-gray-400">Loading...</div>
                    ) : topics.length === 0 ? (
                        <div className="p-12 text-center text-gray-500 flex flex-col items-center">
                            <MessageSquare size={48} className="mb-4 text-gray-200" />
                            <p>No topics found.</p>
                        </div>
                    ) : (
                        <table className="w-full text-left text-sm">
                            <thead className="bg-gray-50 text-gray-500 font-medium border-b border-gray-100">
                                <tr>
                                    <th className="px-6 py-4">Title</th>
                                    <th className="px-6 py-4">Author</th>
                                    <th className="px-6 py-4">Status</th>
                                    <th className="px-6 py-4">Stats</th>
                                    <th className="px-6 py-4">Created</th>
                                    <th className="px-6 py-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {topics.map((topic) => (
                                    <tr key={topic.id} className="hover:bg-gray-50/50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="font-semibold text-gray-900">{topic.title}</div>
                                            <div className="text-gray-500 text-xs truncate max-w-xs">{topic.content}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="font-medium text-gray-900">{topic.author.firstName} {topic.author.lastName}</div>
                                            <div className="text-gray-400 text-xs">{topic.author.email}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-wrap gap-2">
                                                {topic.isPinned && (
                                                    <span className="bg-blue-50 text-blue-600 px-2 py-0.5 rounded text-xs font-medium">Pinned</span>
                                                )}
                                                {topic.isLocked && (
                                                    <span className="bg-red-50 text-red-600 px-2 py-0.5 rounded text-xs font-medium flex items-center gap-1">
                                                        <Lock size={10} /> Locked
                                                    </span>
                                                )}
                                                {!topic.isLocked && !topic.isPinned && (
                                                    <span className="bg-green-50 text-green-600 px-2 py-0.5 rounded text-xs font-medium">Active</span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-gray-500">
                                            <div className="flex items-center gap-3">
                                                <span className="flex items-center gap-1" title="Views">
                                                    <Eye size={14} /> {topic.views}
                                                </span>
                                                <span className="flex items-center gap-1" title="Posts">
                                                    <MessageSquare size={14} /> {topic._count?.posts || 0}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-gray-500">
                                            {new Date(topic.createdAt).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex justify-end gap-2">
                                                <button
                                                    onClick={() => handleLock(topic.id, topic.isLocked)}
                                                    className={`p-2 rounded-lg transition-colors ${topic.isLocked ? "bg-red-50 text-red-600 hover:bg-red-100" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}
                                                    title={topic.isLocked ? "Unlock Topic" : "Lock Topic"}
                                                    disabled={isProcessing}
                                                >
                                                    {topic.isLocked ? <Unlock size={16} /> : <Lock size={16} />}
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(topic.id)}
                                                    className="bg-red-50 text-red-600 p-2 rounded-lg hover:bg-red-100 transition-colors"
                                                    title="Delete Topic"
                                                    disabled={isProcessing}
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </AdminPageGuard>
    );
}
