"use client";

import { authService, statsService } from "@/lib/services";
import { PlatformStats } from "@/types/api";
import {
    Activity,
    AlertTriangle,
    ArrowDownRight,
    ArrowUpRight,
    BarChart3,
    Calendar,
    FileText,
    Loader2,
    Mail,
    MapPin,
    Package,
    Settings,
    Shield,
    TrendingUp,
    Users
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface StatsCard {
  name: string;
  value: number;
  icon: any;
  change?: string;
  changeType?: 'increase' | 'decrease';
  href: string;
  color: string;
}

export default function EnhancedAdminDashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [stats, setStats] = useState<PlatformStats | null>(null);

  // Load dashboard data
  const loadDashboardData = async () => {
    setLoading(true);
    setError(null);

    try {
      const user = authService.getCurrentUser();
      const token = authService.getToken();

      if (!user || !token) {
        router.push("/auth/signin");
        return;
      }

      setCurrentUser(user);
      console.log("[DASHBOARD] Current user:", user);

      // Fetch platform stats from new API
      try {
        const statsResponse = await statsService.getStats();
        console.log("[DASHBOARD] Raw stats response:", statsResponse);
        console.log("[DASHBOARD] Stats type:", typeof statsResponse);
        console.log("[DASHBOARD] Stats keys:", Object.keys(statsResponse || {}));

        // Handle different response structures
        const statsData = (statsResponse as any).data || statsResponse;
        console.log("[DASHBOARD] Processed stats:", statsData);

        setStats(statsData as PlatformStats);
      } catch (statsError) {
        console.error("[DASHBOARD] Error fetching stats:", statsError);
        // Set mock data for testing
        setStats({
          total_users: 150,
          total_farmers: 45,
          total_products: 320,
          total_outlets: 28,
          total_events: 12,
          total_content: 89,
          total_surveys: 15,
          total_newsletters: 24,
        });
      }
    } catch (err) {
      console.error("[DASHBOARD] Error loading dashboard:", err);
      setError("Failed to load dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, [router]);

  const getRoleDisplayName = (user: any): string => {
    const roleNames: Record<string, string> = {
      USER: "User",
      FARMER: "Farmer",
      ADMIN: "Administrator",
      SUPER_ADMIN: "Super Admin",
      CONTENT_MANAGER: "Content Manager",
    };

    // Handle role as string or object
    const roleValue = typeof user.role === 'string' ? user.role : user.role_id;
    return roleNames[roleValue] || "User";
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <div className="relative">
            <Loader2 className="h-16 w-16 animate-spin text-blue-600 mx-auto" />
            <div className="absolute inset-0 blur-xl bg-blue-400 opacity-20 animate-pulse" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mt-6 mb-2">
            Loading Dashboard...
          </h2>
          <p className="text-gray-600">Fetching your latest stats...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
          <div className="inline-flex p-4 bg-red-100 rounded-full mb-4">
            <AlertTriangle className="h-12 w-12 text-red-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Dashboard Error
          </h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={loadDashboardData}
            className="w-full inline-flex justify-center items-center px-6 py-3 border border-transparent text-base font-medium rounded-xl text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 transform hover:scale-105 transition-all shadow-lg"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // Helper to get stat value with fallback
  const getStatValue = (key: keyof PlatformStats): number => {
    if (!stats) return 0;
    return stats[key] || 0;
  };

  const statsCards: StatsCard[] = [
    {
      name: "Total Users",
      value: getStatValue('total_users'),
      icon: Users,
      change: "+12%",
      changeType: "increase",
      href: "/admin/users",
      color: "from-blue-500 to-blue-600",
    },
    {
      name: "Products",
      value: getStatValue('total_products'),
      icon: Package,
      change: "+8%",
      changeType: "increase",
      href: "/admin/products",
      color: "from-green-500 to-green-600",
    },
    {
      name: "Outlets",
      value: getStatValue('total_outlets'),
      icon: MapPin,
      change: "+5%",
      changeType: "increase",
      href: "/admin/outlets",
      color: "from-purple-500 to-purple-600",
    },
    {
      name: "Content",
      value: getStatValue('total_content'),
      icon: FileText,
      change: "+15%",
      changeType: "increase",
      href: "/admin/content",
      color: "from-orange-500 to-orange-600",
    },
    {
      name: "Events",
      value: getStatValue('total_events'),
      icon: Calendar,
      change: "+3%",
      changeType: "increase",
      href: "/admin/events",
      color: "from-pink-500 to-pink-600",
    },
    {
      name: "Farmers",
      value: getStatValue('total_farmers'),
      icon: Shield,
      change: "+10%",
      changeType: "increase",
      href: "/admin/users?role=FARMER",
      color: "from-teal-500 to-teal-600",
    },
  ];

  const quickActions = [
    {
      name: "Users Management",
      icon: Users,
      href: "/admin/users",
      description: "Manage user accounts and permissions",
      color: "bg-blue-500",
    },
    {
      name: "Content Hub",
      icon: FileText,
      href: "/admin/content",
      description: "Create and manage content",
      color: "bg-purple-500",
    },
    {
      name: "Products",
      icon: Package,
      href: "/admin/products",
      description: "Manage product catalog",
      color: "bg-green-500",
    },
    {
      name: "Events",
      icon: Calendar,
      href: "/admin/events",
      description: "Plan and track events",
      color: "bg-orange-500",
    },
    {
      name: "Newsletters",
      icon: Mail,
      href: "/admin/newsletters",
      description: "Send email campaigns",
      color: "bg-pink-500",
    },
    {
      name: "Analytics",
      icon: BarChart3,
      href: "/admin/analytics",
      description: "View detailed reports",
      color: "bg-indigo-500",
    },
    {
      name: "Outlets",
      icon: MapPin,
      href: "/admin/outlets",
      description: "Manage outlet locations",
      color: "bg-teal-500",
    },
    {
      name: "Settings",
      icon: Settings,
      href: "/admin/settings",
      description: "Configure system settings",
      color: "bg-gray-500",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50">
      {/* Premium Header with Gradient */}
      <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 shadow-2xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-8">
            <div>
              <h1 className="text-3xl font-bold text-white flex items-center gap-3">
                <Activity className="h-8 w-8" />
                Admin Dashboard
              </h1>
              {currentUser && (
                <p className="mt-2 text-blue-100">
                  Welcome back,{" "}
                  <strong className="text-white">
                    {currentUser.firstName || currentUser.first_name || "Admin"}
                  </strong>
                  <span className="ml-3 inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-white/20 text-white backdrop-blur-sm">
                    {getRoleDisplayName(currentUser)}
                  </span>
                </p>
              )}
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={() => loadDashboardData()}
                className="inline-flex items-center px-4 py-2 border border-white/30 text-sm font-medium rounded-lg text-white bg-white/10 hover:bg-white/20 backdrop-blur-sm transition-all"
              >
                <TrendingUp className="h-4 w-4 mr-2" />
                Refresh
              </button>
              <button
                onClick={() => authService.logout()}
                className="inline-flex items-center px-4 py-2 border border-white/30 text-sm font-medium rounded-lg text-white bg-white/10 hover:bg-white/20 backdrop-blur-sm transition-all"
              >
                Sign out
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {/* Premium Stats Grid */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 mb-8">
          {statsCards.map((stat) => (
            <Link
              key={stat.name}
              href={stat.href}
              className="group relative bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden transform hover:-translate-y-1"
            >
              {/* Gradient Background */}
              <div className={`absolute inset-0 bg-gradient-to-br ${stat.color} opacity-0 group-hover:opacity-10 transition-opacity`} />

              <div className="p-6 relative">
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-3 rounded-xl bg-gradient-to-br ${stat.color} shadow-lg`}>
                    <stat.icon className="h-6 w-6 text-white" />
                  </div>
                  {stat.change && (
                    <div className={`flex items-center text-sm font-semibold ${
                      stat.changeType === 'increase' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {stat.changeType === 'increase' ? (
                        <ArrowUpRight className="h-4 w-4 mr-1" />
                      ) : (
                        <ArrowDownRight className="h-4 w-4 mr-1" />
                      )}
                      {stat.change}
                    </div>
                  )}
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">
                    {stat.name}
                  </p>
                  <p className="text-3xl font-bold text-gray-900">
                    {stat.value.toLocaleString()}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Quick Actions Grid */}
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Quick Actions</h2>
            <p className="text-sm text-gray-500">Access key features quickly</p>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {quickActions.map((action) => (
              <Link
                key={action.name}
                href={action.href}
                className="group relative bg-gradient-to-br from-gray-50 to-gray-100 p-4 rounded-xl hover:from-white hover:to-gray-50 border border-gray-200 hover:border-blue-300 transition-all duration-300 hover:shadow-lg"
              >
                <div className="flex items-start space-x-3">
                  <div className={`flex-shrink-0 p-2 rounded-lg ${action.color} shadow-md group-hover:scale-110 transition-transform`}>
                    <action.icon className="h-5 w-5 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                      {action.name}
                    </h3>
                    <p className="mt-1 text-xs text-gray-500">
                      {action.description}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Recent Activity Placeholder */}
        <div className="bg-white rounded-2xl shadow-xl p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Recent Activity</h2>
          <div className="text-center py-12">
            <Activity className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">Activity tracking coming soon...</p>
          </div>
        </div>
      </div>
    </div>
  );
}
