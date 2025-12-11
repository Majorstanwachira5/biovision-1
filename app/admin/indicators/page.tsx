"use client";

import Card from "@/components/admin/shared/Card";
import PageWrapper from "@/components/admin/shared/PageWrapper";
import { biovisionApi } from "@/lib/api-config";
import {
    Activity,
    Calendar,
    Edit,
    Eye,
    FileText,
    Mail,
    Package,
    Plus,
    ShoppingCart,
    Trash2,
    TrendingDown,
    TrendingUp,
    Users,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface Indicator {
  id: string;
  title: string;
  value: number;
  change: number;
  trend: "up" | "down";
  icon: string;
  color: string;
  category: string;
}

export default function IndicatorsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [indicators, setIndicators] = useState<Indicator[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("all");

  const iconMap: Record<string, any> = {
    Users,
    Package,
    ShoppingCart,
    FileText,
    Calendar,
    Mail,
    Activity,
  };

  useEffect(() => {
    loadIndicators();
  }, []);

  const loadIndicators = async () => {
    try {
      setLoading(true);

      // Load data with proper error handling - don't fail if some APIs are down
      const loadApiData = async (apiCall: () => Promise<any>, name: string) => {
        try {
          const response = await apiCall();
          console.log(`[INDICATORS] ${name} API success:`, response?.data?.length || 'N/A');
          return response?.data || [];
        } catch (error) {
          console.warn(`[INDICATORS] ${name} API failed:`, error);
          return []; // Return empty array instead of failing
        }
      };

      // Load all data with individual error handling
      const [users, products, outlets, content, events, newsletters] = await Promise.all([
        loadApiData(() => biovisionApi.getUsers(), 'Users'),
        loadApiData(() => biovisionApi.getProducts(), 'Products'),
        loadApiData(() => biovisionApi.getOutlets(), 'Outlets'),
        loadApiData(() => biovisionApi.getContent(), 'Content'),
        loadApiData(() => biovisionApi.getEvents(), 'Events'),
        loadApiData(() => biovisionApi.getNewsletters(), 'Newsletters'),
      ]);

      // Ensure all data is arrays
      const safeUsers = Array.isArray(users) ? users : [];
      const safeProducts = Array.isArray(products) ? products : [];
      const safeOutlets = Array.isArray(outlets) ? outlets : [];
      const safeContent = Array.isArray(content) ? content : [];
      const safeEvents = Array.isArray(events) ? events : [];
      const safeNewsletters = Array.isArray(newsletters) ? newsletters : [];

      // Calculate growth rates
      const calculateGrowth = (items: any[], dateField: string) => {
        const now = new Date();
        const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
        const thisMonthCount = items.filter((item) => new Date(item[dateField]) >= lastMonth).length;
        const growth = items.length > 0 ? ((thisMonthCount / items.length) * 100).toFixed(1) : 0;
        return Number(growth);
      };

      const indicatorsData: Indicator[] = [
        {
          id: "1",
          title: "Total Users",
          value: safeUsers.length,
          change: calculateGrowth(safeUsers, "created_at"),
          trend: "up",
          icon: "Users",
          color: "bg-blue-100 text-blue-600",
          category: "users",
        },
        {
          id: "2",
          title: "Active Products",
          value: safeProducts.length,
          change: calculateGrowth(safeProducts, "created_at"),
          trend: "up",
          icon: "Package",
          color: "bg-green-100 text-green-600",
          category: "products",
        },
        {
          id: "3",
          title: "Total Outlets",
          value: safeOutlets.length,
          change: calculateGrowth(safeOutlets, "createdAt"),
          trend: "up",
          icon: "ShoppingCart",
          color: "bg-purple-100 text-purple-600",
          category: "outlets",
        },
        {
          id: "4",
          title: "Content Items",
          value: safeContent.length,
          change: calculateGrowth(safeContent, "createdAt"),
          trend: "up",
          icon: "FileText",
          color: "bg-orange-100 text-orange-600",
          category: "content",
        },
        {
          id: "5",
          title: "Upcoming Events",
          value: safeEvents.length,
          change: calculateGrowth(safeEvents, "createdAt"),
          trend: "up",
          icon: "Calendar",
          color: "bg-pink-100 text-pink-600",
          category: "events",
        },
        {
          id: "6",
          title: "Newsletters Sent",
          value: safeNewsletters.filter((n: any) => n.status === "sent").length,
          change: calculateGrowth(safeNewsletters, "createdAt"),
          trend: "up",
          icon: "Mail",
          color: "bg-indigo-100 text-indigo-600",
          category: "newsletters",
        },
      ];

      setIndicators(indicatorsData);
    } catch (error) {
      console.error("[INDICATORS] Error loading data:", error);
    } finally {
      setLoading(false);
    }
  };

  const categories = [
    { id: "all", label: "All Indicators" },
    { id: "users", label: "Users" },
    { id: "products", label: "Products" },
    { id: "outlets", label: "Outlets" },
    { id: "content", label: "Content" },
    { id: "events", label: "Events" },
    { id: "newsletters", label: "Newsletters" },
  ];

  const filteredIndicators =
    selectedCategory === "all"
      ? indicators
      : indicators.filter((ind) => ind.category === selectedCategory);

  if (loading) {
    return (
      <PageWrapper title="Indicators" description="Track key performance metrics">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <Activity className="w-8 h-8 animate-spin text-green-600 mx-auto mb-2" />
            <p className="text-gray-600">Loading indicators...</p>
          </div>
        </div>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper
      title="Indicators"
      description="Track key performance metrics across the platform"
      actions={
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.push("/admin/indicators/approval")}
            className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center gap-2"
          >
            <Activity className="w-4 h-4" />
            Approval Queue
          </button>
          <button
            onClick={() => router.push("/admin/indicators/create")}
            className="px-4 py-2 bg-[#2E7D32] text-white rounded-lg hover:bg-[#1B5E20] transition-colors flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Create Indicator
          </button>
        </div>
      }
    >
      {/* Category Filter */}
      <Card className="mb-6">
        <div className="flex items-center gap-2 overflow-x-auto">
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                selectedCategory === category.id
                  ? "bg-[#2E7D32] text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {category.label}
            </button>
          ))}
        </div>
      </Card>

      {/* Indicators Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredIndicators.map((indicator) => {
          const Icon = iconMap[indicator.icon] || Activity;
          return (
            <Card key={indicator.id} hover>
              <div className="flex items-start justify-between mb-4">
                <div className={`p-3 rounded-lg ${indicator.color}`}>
                  <Icon className="w-6 h-6" />
                </div>
                <div className="flex items-center gap-1">
                  <button className="p-1 hover:bg-gray-100 rounded">
                    <Eye className="w-4 h-4 text-gray-600" />
                  </button>
                  <button className="p-1 hover:bg-gray-100 rounded">
                    <Edit className="w-4 h-4 text-gray-600" />
                  </button>
                  <button className="p-1 hover:bg-gray-100 rounded">
                    <Trash2 className="w-4 h-4 text-red-600" />
                  </button>
                </div>
              </div>

              <h3 className="text-sm font-medium text-gray-600 mb-2">
                {indicator.title}
              </h3>
              <div className="flex items-end justify-between">
                <div className="text-3xl font-bold text-gray-900">
                  {indicator.value.toLocaleString()}
                </div>
                <div
                  className={`flex items-center gap-1 text-sm font-medium ${
                    indicator.trend === "up" ? "text-green-600" : "text-red-600"
                  }`}
                >
                  {indicator.trend === "up" ? (
                    <TrendingUp className="w-4 h-4" />
                  ) : (
                    <TrendingDown className="w-4 h-4" />
                  )}
                  {indicator.change}%
                </div>
              </div>
              <p className="text-xs text-gray-500 mt-2">vs last month</p>
            </Card>
          );
        })}
      </div>

      {filteredIndicators.length === 0 && (
        <Card>
          <div className="text-center py-12">
            <Activity className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No indicators found
            </h3>
            <p className="text-gray-600 mb-4">
              Get started by adding your first indicator
            </p>
            <button className="px-4 py-2 bg-[#2E7D32] text-white rounded-lg hover:bg-[#1B5E20] transition-colors">
              Add Indicator
            </button>
          </div>
        </Card>
      )}
    </PageWrapper>
  );
}
