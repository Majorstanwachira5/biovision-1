"use client";

import AllResourcesSection from "@/components/admin/analytics/AllResourcesSection";
import AnalyticsSection from "@/components/admin/analytics/AnalyticsSection";
import ResourceManagement from "@/components/admin/analytics/ResourceManagement";
import { API_CONFIG, authService } from "@/lib/api-config";
import dashboardLayouts from "@/app/data/dashboard-layouts.json";
import {
  AlertTriangle,
  BarChart3,
  Calendar,
  FileText,
  Loader2,
  Mail,
  Package,
  Settings,
  Shield,
  UserCheck,
  Users,
  Layout,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";

interface User {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  role_id: string;
  account_status: string;
  is_verified: boolean;
  last_login: string;
  created_at: string;
}

interface DashboardStats {
  totalUsers: number;
  activeUsers: number;
  usersByRole: Record<string, number>;
}

export default function AdminDashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [stats, setStats] = useState<DashboardStats>({
    totalUsers: 0,
    activeUsers: 0,
    usersByRole: {},
  });
  const [visibleWidgets, setVisibleWidgets] = useState<string[]>([]);
  const [widgetConfigs, setWidgetConfigs] = useState<any>({}); // New state

  // Role-based navigation items
  const getNavigationItems = (userRole: string) => {
    const allItems = [
      {
        name: "Users",
        icon: Users,
        href: "/admin/users",
        permission: "users:read",
      },
      {
        name: "Content",
        icon: FileText,
        href: "/admin/content",
        permission: "content:read",
      },
      {
        name: "Events",
        icon: Calendar,
        href: "/admin/events",
        permission: "events:read",
      },
      {
        name: "Products",
        icon: Package,
        href: "/admin/products",
        permission: "products:read",
      },
      {
        name: "Reports",
        icon: BarChart3,
        href: "/admin/analytics",
        permission: "analytics:read",
      },
      {
        name: "Newsletters",
        icon: Mail,
        href: "/admin/newsletter",
        permission: "newsletters:read",
      },
      {
        name: "Settings",
        icon: Settings,
        href: "/admin/settings",
        permission: "admin:settings",
      },
    ];

    // Filter items based on user permissions
    return allItems.filter((item) =>
      authService.hasPermission(item.permission)
    );
  };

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

      // @ts-ignore
      const layout = dashboardLayouts[user.role_id] || dashboardLayouts.default;
      setVisibleWidgets(layout.widgets);
      setWidgetConfigs(layout.widgetConfig || {}); // Set widget configs

      // Fetch users from Unified API Service
      const response = await fetch(
        `${API_CONFIG.API_SERVICE.BASE_URL}${API_CONFIG.ENDPOINTS.USERS}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            "x-api-key": API_CONFIG.API_SERVICE.API_KEY,
            Authorization: `Bearer ${token}`,
          },
          mode: "cors",
        }
      );

      if (response.ok) {
        const userData = await response.json();
        const userList = userData.users || userData.data || userData || [];

        console.log("[DASHBOARD] Fetched users:", userList.length);
        setUsers(userList);

        // Calculate stats
        const activeUsers = userList.filter(
          (u: User) => u.account_status === "active"
        ).length;
        const usersByRole: Record<string, number> = {};

        userList.forEach((u: User) => {
          const role = u.role_id || "unknown";
          usersByRole[role] = (usersByRole[role] || 0) + 1;
        });

        setStats({
          totalUsers: userList.length,
          activeUsers,
          usersByRole,
        });
      } else {
        console.error("[DASHBOARD] Failed to fetch users:", response.status);
        setError("Failed to load user data. Please check your permissions.");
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

  const getRoleDisplayName = (roleId: string): string => {
    const roleNames: Record<string, string> = {
      "550e8400-e29b-41d4-a716-446655440000": "Super Admin",
      admin: "Administrator",
      content_manager: "Content Manager",
      data_analyst: "Data Analyst",
      consumer: "Consumer",
      client: "Client",
    };
    return (
      roleNames[roleId] || roleId.charAt(0).toUpperCase() + roleId.slice(1)
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600 mx-auto mb-4" />
          <h2 className="text-lg font-semibold text-gray-900 mb-2">
            Loading Dashboard...
          </h2>
          <p className="text-gray-600">Connecting to User Service...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertTriangle className="h-16 w-16 text-red-600 mx-auto mb-4" />
          <h2 className="text-lg font-semibold text-gray-900 mb-2">
            Dashboard Error
          </h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={loadDashboardData}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const navigationItems = currentUser
    ? getNavigationItems(currentUser.role_id)
    : [];

  const canCustomize = currentUser && (currentUser.role_id === 'super_admin' || currentUser.role_id === 'admin');

  return (
    <div className="min-h-screen bg-gray-50 w-full">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="w-full px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Admin Dashboard
              </h1>
              {currentUser && (
                <p className="mt-1 text-sm text-gray-600">
                  Welcome back,{" "}
                  <strong>
                    {currentUser.first_name} {currentUser.last_name}
                  </strong>
                  <span className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                    {getRoleDisplayName(currentUser.role_id)}
                  </span>
                </p>
              )}
            </div>
            <div className="flex items-center space-x-4">
              {canCustomize && (
                <Link href="/admin/dashboard/customize" className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">
                  <Layout className="h-5 w-5 mr-2" />
                  Customize Layout
                </Link>
              )}
              <button
                onClick={() => authService.logout()}
                className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
              >
                Sign out
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="w-full py-6 px-4 sm:px-6 lg:px-8">
        {/* Stats Grid */}
        {visibleWidgets.includes('StatsGrid') && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3 mb-8 w-full">
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <Users className="h-6 w-6 text-gray-400" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Total Users
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">
                        {stats.totalUsers}
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <UserCheck className="h-6 w-6 text-green-400" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Active Users
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">
                        {stats.activeUsers}
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <Shield className="h-6 w-6 text-blue-400" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Roles
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">
                        {Object.keys(stats.usersByRole).length}
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Role-Based Navigation */}
        {visibleWidgets.includes('RoleBasedNavigation') && (
          <div className="bg-white shadow rounded-lg mb-6 w-full">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                Available Actions (based on your role)
              </h3>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                {navigationItems.map((item) => (
                  <button
                    key={item.name}
                    onClick={() => router.push(item.href)}
                    className="relative group bg-white p-4 focus-within:ring-2 focus-within:ring-inset focus-within:ring-blue-500 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div>
                      <span className="rounded-lg inline-flex p-2 bg-blue-50 text-blue-600 group-hover:bg-blue-100">
                        <item.icon className="h-5 w-5" />
                      </span>
                    </div>
                    <div className="mt-4">
                      <h3 className="text-sm font-medium text-gray-900">
                        <span className="absolute inset-0" aria-hidden="true" />
                        {item.name}
                      </h3>
                      <p className="mt-1 text-xs text-gray-500">
                        Access {item.name.toLowerCase()}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Enhanced Analytics and Resource Management */}
        {visibleWidgets.includes('AnalyticsSection') && <AnalyticsSection />}
        {visibleWidgets.includes('ResourceManagement') && <ResourceManagement />}
        {visibleWidgets.includes('AllResourcesSection') && (
          <AllResourcesSection
            onNavigate={(section) => router.push(`/admin/${section}`)}
          />
        )}
      </div>
    </div>
  );
}
