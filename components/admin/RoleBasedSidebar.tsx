"use client";

import { authService } from "@/lib/api-config";
import {
  Activity,
  BarChart3,
  BookOpen,
  Calendar,
  FileText,
  Home,
  LogOut,
  Mail,
  Map,
  Package,
  PieChart,
  Settings,
  Shield,
  Users,
  Image,
  Star,
  MessageSquare,
  Folder,
  GraduationCap,
  Newspaper,
  PenTool,
  ClipboardList,
} from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import React from "react";
import RoleDisplay, { getRoleInfo } from "./RoleDisplay";

interface NavigationItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  permission: string;
  description?: string;
}

interface NavigationGroup {
  name: string;
  items: NavigationItem[];
}

export default function RoleBasedSidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const currentUser = authService.getCurrentUser();

  // Define all possible navigation items with their required permissions
  const navigationGroups: NavigationGroup[] = [
    {
      name: "Overview",
      items: [
        {
          name: "Dashboard",
          href: "/admin/dashboard",
          icon: Home,
          permission: "analytics:dashboard",
          description: "Main dashboard overview",
        },
        {
          name: "Analytics",
          href: "/admin/analytics",
          icon: BarChart3,
          permission: "analytics:view",
          description: "View analytics and reports",
        },
      ],
    },
    {
      name: "User Management",
      items: [
        {
          name: "Users",
          href: "/admin/users",
          icon: Users,
          permission: "users:view",
          description: "Manage user accounts",
        },
        {
          name: "Activity Logs",
          href: "/admin/activity",
          icon: Activity,
          permission: "users:view",
          description: "View user activity",
        },
        {
          name: "Directory",
          href: "/admin/directory",
          icon: Folder,
          permission: "users:view",
          description: "View user directory",
        },
      ],
    },
    {
      name: "Content Management",
      items: [
        {
          name: "Content",
          href: "/admin/content",
          icon: FileText,
          permission: "content:view",
          description: "Manage articles and posts",
        },
        {
          name: "Events",
          href: "/admin/events",
          icon: Calendar,
          permission: "events:view",
          description: "Manage events and activities",
        },
        {
          name: "Newsletters",
          href: "/admin/newsletter",
          icon: Mail,
          permission: "newsletters:view",
          description: "Manage newsletters and campaigns",
        },
        {
          name: "Media",
          href: "/admin/media",
          icon: Image,
          permission: "media:view",
          description: "Manage media files and assets",
        },
        {
          name: "News",
          href: "/admin/news",
          icon: Newspaper,
          permission: "content:view",
          description: "Manage news articles",
        },
        {
          name: "Stories",
          href: "/admin/stories",
          icon: PenTool,
          permission: "content:view",
          description: "Manage stories",
        },
        {
          name: "Learning",
          href: "/admin/learning",
          icon: GraduationCap,
          permission: "content:view",
          description: "Manage learning resources",
        },
      ],
    },
    {
      name: "Business Operations",
      items: [
        {
          name: "Products",
          href: "/admin/products",
          icon: Package,
          permission: "products:view",
          description: "Manage product catalog",
        },
        {
          name: "Outlets",
          href: "/admin/outlets",
          icon: Map,
          permission: "outlets:view",
          description: "Manage store locations",
        },
        {
          name: "Surveys",
          href: "/admin/surveys",
          icon: PieChart,
          permission: "surveys:view",
          description: "Manage surveys and feedback",
        },
        {
          name: "Survey Builder",
          href: "/admin/survey-builder",
          icon: ClipboardList,
          permission: "surveys:view",
          description: "Build new surveys",
        },
        {
          name: "Reviews",
          href: "/admin/reviews",
          icon: Star,
          permission: "products:view",
          description: "Manage product reviews",
        },
        {
          name: "Q&A",
          href: "/admin/questions",
          icon: MessageSquare,
          permission: "products:view",
          description: "Manage product questions",
        },
      ],
    },
    {
      name: "System",
      items: [
        {
          name: "Roles",
          href: "/admin/roles",
          icon: Shield,
          permission: "roles:view",
          description: "Manage roles and permissions (Super Admin only)",
        },
        {
          name: "Reports",
          href: "/admin/reports",
          icon: BookOpen,
          permission: "analytics:view",
          description: "Generate and view reports",
        },
        {
          name: "Audit Log",
          href: "/admin/audit",
          icon: FileText,
          permission: "audit:view",
          description: "View system audit logs",
        },
        {
          name: "Security",
          href: "/admin/security",
          icon: Shield,
          permission: "security:manage",
          description: "Security settings and monitoring",
        },
        {
          name: "Settings",
          href: "/admin/settings",
          icon: Settings,
          permission: "system:manage",
          description: "System configuration",
        },
      ],
    },
  ];

  // Filter navigation items based on user permissions
  const getFilteredNavigation = (): NavigationGroup[] => {
    if (!currentUser) return [];

    console.log(
      "[SIDEBAR] Current user:",
      currentUser.email,
      "role:",
      currentUser.role?.id
    );

    // If user is authenticated and in admin area, they should see all admin navigation
    // Since they can access the pages directly, they should see them in sidebar too
    const userPermissions = authService.getUserPermissions();

    console.log("[SIDEBAR] User permissions from database:", userPermissions);

    // Check each sidebar item's permission against actual user permissions
    const sidebarPermissions = navigationGroups.flatMap((g) =>
      g.items.map((i) => i.permission)
    );
    console.log("[SIDEBAR] Required sidebar permissions:", sidebarPermissions);

    // Debug: Check individual permissions more thoroughly
    navigationGroups.forEach((group) => {
      console.log(`[SIDEBAR DEBUG] Processing group: ${group.name}`);
      group.items.forEach((item) => {
        const hasPermission = authService.hasPermission(item.permission);
        const userHasExactPermission = userPermissions.includes(
          item.permission
        );
        console.log(`[SIDEBAR DEBUG] ${item.name}:`, {
          required: item.permission,
          hasPermission: hasPermission,
          userHasExactPermission: userHasExactPermission,
          authServiceCheck: hasPermission,
          directCheck: userHasExactPermission,
        });
      });
    });

    // Filter groups and items based on permissions
    const filteredGroups = navigationGroups
      .map((group) => {
        const filteredItems = group.items.filter((item) => {
          const hasPermission = authService.hasPermission(item.permission);
          return hasPermission;
        });
        return { ...group, items: filteredItems };
      })
      .filter((group) => group.items.length > 0);

    console.log("[SIDEBAR] Filtered groups:", filteredGroups.length);
    return filteredGroups;
  };

  const handleNavigation = (href: string) => {
    router.push(href);
  };

  const handleLogout = async () => {
    await authService.logout();
  };

  const filteredNavigation = getFilteredNavigation();

  // Debug the final result
  console.log(
    "[SIDEBAR FINAL] Filtered navigation:",
    filteredNavigation.map((g) => ({
      group: g.name,
      items: g.items.map((i) => i.name),
    }))
  );

  return (
    <div className="flex flex-col h-full bg-gray-900 text-white">
      {/* Header */}
      <div className="p-1 border-b border-gray-700">
        <div className="flex items-center space-x-1">
          <div className="w-5 h-5 bg-blue-600 rounded-lg flex items-center justify-center">
            <Shield className="w-3 h-3" />
          </div>
          <div>
            <h1 className="text-xs font-semibold">BioVision Admin</h1>
            <p className="text-xs text-gray-400">Console</p>
          </div>
        </div>
      </div>

      {/* User Info */}
      {currentUser && (
        <div className="p-1 border-b border-gray-700">
          <div className="flex items-center space-x-1">
            <div className="w-6 h-6 bg-gray-600 rounded-full flex items-center justify-center">
              <span className="text-xs font-medium">
                {currentUser.first_name?.charAt(0)}
                {currentUser.last_name?.charAt(0)}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium truncate">
                {currentUser.first_name} {currentUser.last_name}
              </p>
              <p className="text-xs text-gray-400 truncate">
                {currentUser.email}
              </p>
              <div className="mt-0.5">
                <RoleDisplay
                  roleId={currentUser.role?.id}
                  roleName={currentUser.role?.title || getRoleInfo(currentUser.role?.id)?.title}
                  compact={true}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto p-0.3 space-y-1">
        <div>
          {filteredNavigation.map((group) => (
            <div key={group.name} className="mb-0.5">
              <h3 className="px-0.5 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-0.5">
                {group.name}
              </h3>
              <div>
                {group.items.map((item) => {
                  const isActive = pathname === item.href;
                  return (
                    <button
                      key={item.name}
                      onClick={() => handleNavigation(item.href)}
                      className={`group flex items-center w-full px-0 py-0.5 text-xs font-medium rounded transition-colors ${isActive
                        ? "bg-blue-600 text-white"
                        : "text-gray-300 hover:bg-gray-700 hover:text-white"
                        }`}
                    >
                      <item.icon
                        className={`mr-0.4 h-3 w-3 ${isActive
                          ? "text-white"
                          : "text-gray-400 group-hover:text-white"
                          }`}
                      />
                      <span className="flex-1 text-left">{item.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </nav>

      {/* Footer */}
      <div className="p-1 border-t border-gray-700">
        <button
          onClick={handleLogout}
          className="group flex items-center w-full  py-0.5 text-xs font-medium text-gray-300 rounded hover:bg-gray-700 hover:text-white transition-colors"
        >
          <LogOut className="mr-0.5 h-3 w-3 text-gray-400 group-hover:text-white" />
          Sign out
        </button>
      </div>
    </div>
  );
}
