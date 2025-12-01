
"use client";

import { useState, useEffect } from "react";
import { Star, Trash2, Loader2, MessageSquare } from "lucide-react";
import { API_CONFIG, authService } from "@/lib/api-config";

export default function ReviewsPage() {
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchReviews();
    }, []);

    const fetchReviews = async () => {
        try {
            const response = await fetch(`${API_CONFIG.BASE_URL}/reviews`, {
                headers: {
                    'Authorization': `Bearer ${authService.getToken()}`
                }
            });
            if (response.ok) {
                setReviews(await response.json());
            }
        } catch (error) {
            console.error("Failed to fetch reviews", error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!confirm("Delete this review?")) return;
        try {
            await fetch(`${API_CONFIG.BASE_URL}/reviews/${id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${authService.getToken()}`
                }
            });
            setReviews(prev => prev.filter(r => r.id !== id));
        } catch (error) {
            alert("Failed to delete review");
        }
    };

    if (loading) return <div className="p-8 flex justify-center"><Loader2 className="animate-spin" /></div>;

    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold mb-6 flex items-center gap-2">
                <Star className="text-yellow-500" /> Reviews Management
            </h1>

            <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 border-b">
                        <tr>
                            <th className="p-4 font-semibold text-gray-600">Product</th>
                            <th className="p-4 font-semibold text-gray-600">User</th>
                            <th className="p-4 font-semibold text-gray-600">Rating</th>
                            <th className="p-4 font-semibold text-gray-600">Comment</th>
                            <th className="p-4 font-semibold text-gray-600">Date</th>
                            <th className="p-4 font-semibold text-gray-600">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y">
                        {reviews.map((review) => (
                            <tr key={review.id} className="hover:bg-gray-50">
                                <td className="p-4">
                                    <div className="flex items-center gap-2">
                                        <img src={review.product?.images?.[0] || "/placeholder.png"} className="w-8 h-8 rounded object-cover" />
                                        <span className="font-medium">{review.product?.name}</span>
                                    </div>
                                </td>
                                <td className="p-4">
                                    {review.user?.firstName} {review.user?.lastName}
                                </td>
                                <td className="p-4">
                                    <div className="flex text-yellow-400">
                                        {[...Array(5)].map((_, i) => (
                                            <Star key={i} size={14} fill={i < review.rating ? "currentColor" : "none"} />
                                        ))}
                                    </div>
                                </td>
                                <td className="p-4 text-gray-600 max-w-xs truncate">{review.comment}</td>
                                <td className="p-4 text-gray-500 text-sm">
                                    {new Date(review.createdAt).toLocaleDateString()}
                                </td>
                                <td className="p-4">
                                    <button
                                        onClick={() => handleDelete(review.id)}
                                        className="text-red-500 hover:bg-red-50 p-2 rounded"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {reviews.length === 0 && (
                            <tr>
                                <td colSpan={6} className="p-8 text-center text-gray-500">No reviews found.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
