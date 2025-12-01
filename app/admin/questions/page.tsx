
"use client";

import { useState, useEffect } from "react";
import { MessageCircle, Loader2, Send } from "lucide-react";
import { API_CONFIG, authService } from "@/lib/api-config";

export default function QuestionsPage() {
    const [questions, setQuestions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [replyContent, setReplyContent] = useState({});

    useEffect(() => {
        fetchQuestions();
    }, []);

    const fetchQuestions = async () => {
        try {
            const response = await fetch(`${API_CONFIG.BASE_URL}/questions`, {
                headers: {
                    'Authorization': `Bearer ${authService.getToken()}`
                }
            });
            if (response.ok) {
                setQuestions(await response.json());
            }
        } catch (error) {
            console.error("Failed to fetch questions", error);
        } finally {
            setLoading(false);
        }
    };

    const handleReply = async (questionId) => {
        const content = replyContent[questionId];
        if (!content) return;

        try {
            const response = await fetch(`${API_CONFIG.BASE_URL}/questions/${questionId}/answers`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${authService.getToken()}`
                },
                body: JSON.stringify({ content })
            });

            if (response.ok) {
                alert("Reply posted!");
                setReplyContent(prev => ({ ...prev, [questionId]: '' }));
                fetchQuestions(); // Refresh
            }
        } catch (error) {
            alert("Failed to post reply");
        }
    };

    if (loading) return <div className="p-8 flex justify-center"><Loader2 className="animate-spin" /></div>;

    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold mb-6 flex items-center gap-2">
                <MessageCircle className="text-blue-500" /> Product Q&A Management
            </h1>

            <div className="space-y-4">
                {questions.map((q) => (
                    <div key={q.id} className="bg-white p-6 rounded-lg shadow">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <h3 className="font-semibold text-lg text-gray-800">{q.product?.name}</h3>
                                <p className="text-gray-600 mt-1"><span className="font-bold text-blue-600">Q:</span> {q.content}</p>
                                <p className="text-xs text-gray-400 mt-1">Asked by {q.user?.firstName} on {new Date(q.createdAt).toLocaleDateString()}</p>
                            </div>
                        </div>

                        <div className="ml-6 space-y-3 border-l-2 border-gray-100 pl-4">
                            {q.answers?.map((a) => (
                                <div key={a.id} className="bg-gray-50 p-3 rounded">
                                    <p className="text-sm"><span className="font-bold text-green-600">A:</span> {a.content}</p>
                                    <p className="text-xs text-gray-400 mt-1">By {a.user?.firstName}</p>
                                </div>
                            ))}
                        </div>

                        <div className="mt-4 flex gap-2">
                            <input
                                type="text"
                                placeholder="Write an answer..."
                                className="flex-1 border rounded px-3 py-2 text-sm"
                                value={replyContent[q.id] || ''}
                                onChange={(e) => setReplyContent(prev => ({ ...prev, [q.id]: e.target.value }))}
                            />
                            <button
                                onClick={() => handleReply(q.id)}
                                className="bg-blue-600 text-white px-4 py-2 rounded text-sm font-medium hover:bg-blue-700 flex items-center gap-2"
                            >
                                <Send size={16} /> Reply
                            </button>
                        </div>
                    </div>
                ))}
                {questions.length === 0 && <p className="text-center text-gray-500 py-8">No questions found.</p>}
            </div>
        </div>
    );
}
