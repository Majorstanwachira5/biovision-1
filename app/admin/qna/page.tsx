"use client";

import Card from "@/components/admin/shared/Card";
import PageWrapper from "@/components/admin/shared/PageWrapper";
import {
    ChevronDown,
    ChevronUp,
    Edit,
    Eye,
    EyeOff,
    MessageCircle,
    Plus,
    Search,
    Trash2,
} from "lucide-react";
import { useEffect, useState } from "react";

interface QnA {
  id: string;
  question: string;
  answer: string;
  category: string;
  isPublished: boolean;
  views: number;
  helpful: number;
  createdAt: string;
  updatedAt: string;
}

export default function QnAPage() {
  const [qnas, setQnas] = useState<QnA[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);

  useEffect(() => {
    loadQnAs();
  }, []);

  const loadQnAs = async () => {
    try {
      // Mock data - replace with actual API call
      const mockQnAs: QnA[] = [
        {
          id: "1",
          question: "How do I register as a producer?",
          answer:
            "To register as a producer, go to the registration page, select 'Producer' as your role, and fill in the required information including your farm details and certifications.",
          category: "Registration",
          isPublished: true,
          views: 145,
          helpful: 23,
          createdAt: "2024-11-15",
          updatedAt: "2024-11-20",
        },
        {
          id: "2",
          question: "What are the certification requirements?",
          answer:
            "Products must meet organic certification standards. You'll need to provide documentation from recognized certification bodies.",
          category: "Certification",
          isPublished: true,
          views: 98,
          helpful: 15,
          createdAt: "2024-11-10",
          updatedAt: "2024-11-18",
        },
        {
          id: "3",
          question: "How do I list my products?",
          answer:
            "Once registered, navigate to the Products section in your dashboard, click 'Add Product', and fill in the product details including images, pricing, and availability.",
          category: "Products",
          isPublished: false,
          views: 67,
          helpful: 8,
          createdAt: "2024-11-05",
          updatedAt: "2024-11-12",
        },
      ];
      setQnas(mockQnAs);
    } catch (error) {
      console.error("[QNA] Error loading:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleTogglePublish = (id: string) => {
    setQnas((prev) =>
      prev.map((qna) =>
        qna.id === id ? { ...qna, isPublished: !qna.isPublished } : qna
      )
    );
  };

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this Q&A?")) {
      setQnas((prev) => prev.filter((qna) => qna.id !== id));
    }
  };

  const categories = ["all", "Registration", "Certification", "Products", "Payments", "Shipping"];

  const filteredQnAs = qnas.filter((qna) => {
    const matchesSearch =
      qna.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      qna.answer.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === "all" || qna.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const stats = {
    total: qnas.length,
    published: qnas.filter((q) => q.isPublished).length,
    draft: qnas.filter((q) => !q.isPublished).length,
    totalViews: qnas.reduce((sum, q) => sum + q.views, 0),
  };

  if (loading) {
    return (
      <PageWrapper title="Q&A Management" description="Manage frequently asked questions">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <MessageCircle className="w-8 h-8 animate-spin text-green-600 mx-auto mb-2" />
            <p className="text-gray-600">Loading Q&A...</p>
          </div>
        </div>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper
      title="Q&A Management"
      description="Manage frequently asked questions and answers"
      actions={
        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2 bg-[#2E7D32] text-white rounded-lg hover:bg-[#1B5E20] transition-colors flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Add Q&A
        </button>
      }
    >
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <div className="text-sm text-gray-600 mb-1">Total Q&As</div>
          <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
        </Card>
        <Card>
          <div className="text-sm text-gray-600 mb-1">Published</div>
          <div className="text-2xl font-bold text-green-600">{stats.published}</div>
        </Card>
        <Card>
          <div className="text-sm text-gray-600 mb-1">Draft</div>
          <div className="text-2xl font-bold text-orange-600">{stats.draft}</div>
        </Card>
        <Card>
          <div className="text-sm text-gray-600 mb-1">Total Views</div>
          <div className="text-2xl font-bold text-blue-600">{stats.totalViews}</div>
        </Card>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search questions..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent outline-none"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent outline-none"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat === "all" ? "All Categories" : cat}
              </option>
            ))}
          </select>
        </div>
      </Card>

      {/* Q&A List */}
      <div className="space-y-4">
        {filteredQnAs.map((qna) => (
          <Card key={qna.id}>
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <button
                    onClick={() => setExpandedId(expandedId === qna.id ? null : qna.id)}
                    className="p-1 hover:bg-gray-100 rounded"
                  >
                    {expandedId === qna.id ? (
                      <ChevronUp className="w-5 h-5 text-gray-600" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-gray-600" />
                    )}
                  </button>
                  <h3 className="font-semibold text-gray-900 flex-1">{qna.question}</h3>
                  <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                    {qna.category}
                  </span>
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-medium ${
                      qna.isPublished
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {qna.isPublished ? "Published" : "Draft"}
                  </span>
                </div>

                {expandedId === qna.id && (
                  <div className="ml-9 mt-3 p-4 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-700 mb-3">{qna.answer}</p>
                    <div className="flex items-center gap-4 text-xs text-gray-500">
                      <span>{qna.views} views</span>
                      <span>•</span>
                      <span>{qna.helpful} found helpful</span>
                      <span>•</span>
                      <span>Updated {new Date(qna.updatedAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 ml-4">
                <button
                  onClick={() => handleTogglePublish(qna.id)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  title={qna.isPublished ? "Unpublish" : "Publish"}
                >
                  {qna.isPublished ? (
                    <Eye className="w-5 h-5 text-green-600" />
                  ) : (
                    <EyeOff className="w-5 h-5 text-gray-600" />
                  )}
                </button>
                <button
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  title="Edit"
                >
                  <Edit className="w-5 h-5 text-blue-600" />
                </button>
                <button
                  onClick={() => handleDelete(qna.id)}
                  className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                  title="Delete"
                >
                  <Trash2 className="w-5 h-5 text-red-600" />
                </button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {filteredQnAs.length === 0 && (
        <Card>
          <div className="text-center py-12">
            <MessageCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Q&As found</h3>
            <p className="text-gray-600 mb-4">
              {searchQuery || categoryFilter !== "all"
                ? "Try adjusting your filters"
                : "Get started by adding your first Q&A"}
            </p>
            <button
              onClick={() => setShowAddModal(true)}
              className="px-4 py-2 bg-[#2E7D32] text-white rounded-lg hover:bg-[#1B5E20] transition-colors"
            >
              Add Q&A
            </button>
          </div>
        </Card>
      )}
    </PageWrapper>
  );
}
