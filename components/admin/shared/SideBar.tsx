"use client";

import { useAdminUser } from '@/components/admin/AdminUserContext';
import { useAuth } from '@/hooks/useAuth';
import { components } from '@/lib/biovision5-design';
import { getFilteredNavigation } from '@/lib/navigation-permissions';
import { usePathname } from "next/navigation";

import {
    Activity,
    BarChart3,
    Calendar,
    ChevronLeft,
    ChevronRight,
    ClipboardList,
    FileBarChart,
    FileText,
    Folder,
    GraduationCap,
    Home,
    Image,
    LogOut,
    Mail,
    MessageSquare,
    Newspaper,
    Package,
    PenTool,
    Server,
    Settings,
    ShoppingCart,
    Star,
    Store,
    Users,
} from "lucide-react";
import Link from "next/link";

// Icon mapping for navigation items
const iconMap: Record<string, any> = {
  'Home': Home,
  'BarChart3': BarChart3,
  'Users': Users,
  'Package': Package,
  'FileText': FileText,
  'Calendar': Calendar,
  'ClipboardList': ClipboardList,
  'Mail': Mail,
  'Store': Store,
  'Image': Image,
  'FileBarChart': FileBarChart,
  'Activity': Activity,
  'Settings': Settings,
  'ShoppingCart': ShoppingCart,
  'Server': Server,
  'Star': Star,
  'MessageSquare': MessageSquare,
  'Folder': Folder,
  'Newspaper': Newspaper,
  'PenTool': PenTool,
  'GraduationCap': GraduationCap,
};

export function Sidebar({
  isCollapsed,
  setIsCollapsed,
}: {
  isCollapsed: boolean;
  setIsCollapsed: (isCollapsed: boolean) => void;
}) {
  const pathname = usePathname();
  const { user, logout } = useAdminUser();
  const {
    role,
    isAdmin,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    getRoleName,
    getUserInitials
  } = useAuth();

  // Get filtered navigation based on user permissions
  const allowedNavigation = getFilteredNavigation(
    user?.role?.id || null,
    isAdmin(),
    hasPermission,
    hasAnyPermission,
    hasAllPermissions
  );

  // Debug logging - Enhanced
  console.log('[SIDEBAR DEBUG] User structure:', {
    user: user,
    roleId: user?.role?.id,
    hasRoleObject: !!user?.role,
    hasPermissionsArray: Array.isArray(user?.role?.permissions),
    permissionCount: user?.role?.permissions?.length || 0,
    permissions: user?.role?.permissions,
    isAdminResult: isAdmin(),
  });

  console.log('[SIDEBAR DEBUG] Permission tests:', {
    hasUsersView: hasPermission('users:view'),
    hasContentView: hasPermission('content:view'),
    hasProductsView: hasPermission('products:view'),
    hasSystemManage: hasPermission('system:manage'),
    hasAnalyticsView: hasPermission('analytics:view'),
  });

  console.log('[SIDEBAR DEBUG] Navigation:', {
    totalNavItems: getFilteredNavigation.length,
    allowedCount: allowedNavigation.length,
    allowedItems: allowedNavigation.map(n => n.id),
  });

  return (
    <div className={`bg-white border-r border-gray-200 flex flex-col ${isCollapsed ? 'w-16' : 'w-64'} transition-all duration-300 h-screen`}>
      {/* Logo */}
      <div className={`pt-2 pb-2 px-2 flex justify-center flex-shrink-0 ${isCollapsed ? "px-1" : ""}`}>
        <img
          src="https://api.builder.io/api/v1/image/assets/TEMP/d2f677a766ed6af023da94e48e832c1d54358e5b?width=338"
          alt="Biovision Africa Trust"
          className={`${isCollapsed ? 'h-6 w-auto' : 'h-8 w-auto'} transition-all duration-300`}
        />
      </div>

      {/* Navigation Menu - Role-based filtering with smooth scrolling */}
      <nav className={`flex-1 overflow-y-auto overflow-x-hidden ${isCollapsed ? "px-1" : "px-2"} scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100 hover:scrollbar-thumb-gray-400`}>
        <div className="flex flex-col space-y-0.5">
          {allowedNavigation.length > 0 ? (
            allowedNavigation.map((navItem) => {
              const isActive = pathname === navItem.href;
              const Icon = iconMap[navItem.icon] || Home;

              return (
                <Link
                  key={navItem.id}
                  href={navItem.href}
                  title={isCollapsed ? navItem.label : undefined}
                  className={`${components.sidebar.navItem} ${isCollapsed ? "justify-center px-2 py-2" : "px-2 py-1"} ${isActive
                    ? components.sidebar.navItemActive
                    : components.sidebar.navItemInactive
                    }`}
                >
                  <Icon
                    className={`w-4 h-4 ${isActive ? "text-green-primary" : "text-text-primary"
                      }`}
                  />
                  {!isCollapsed && <span className="leading-5">{navItem.label}</span>}
                </Link>
              );
            })
          ) : (
            <div className="text-center py-8 text-gray-500">
              <p className="text-sm">No accessible pages</p>
              <p className="text-xs mt-1">Contact admin for access</p>
            </div>
          )}
        </div>

        {/* Role indicator */}
        {!isCollapsed && role && (
          <div className="mt-2 px-2">
            <div className="bg-gray-50 rounded-lg p-2 border">
              <div className="flex items-center gap-2 mb-1">
                <div className={`w-2 h-2 rounded-full ${isAdmin() ? 'bg-red-500' : 'bg-blue-500'
                  }`}></div>
                <span className="text-xs font-medium text-gray-700">
                  {getRoleName()}
                </span>
                {isAdmin() && (
                  <span className="text-xs bg-red-100 text-red-700 px-1 py-0.5 rounded font-medium">
                    ADMIN
                  </span>
                )}
              </div>
              <div className="text-xs text-gray-500">
                {allowedNavigation.length} pages accessible
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* Collapse Menu */}
      <div className={`${isCollapsed ? "px-2" : "px-4"} py-2 flex-shrink-0 border-t border-gray-100`}>
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className={`flex items-center ${isCollapsed ? "justify-center px-3 py-2" : "gap-3"} text-text-primary text-sm font-helvetica hover:bg-surface-light rounded-xl transition-colors w-full`}
          title={isCollapsed ? "Expand menu" : "Collapse menu"}
        >
          {isCollapsed ? (
            <ChevronRight className="w-6 h-6" />
          ) : (
            <>
              <ChevronLeft className="w-6 h-6" />
              <span>Collapse menu</span>
            </>
          )}
        </button>
      </div>

      {/* User Profile Section */}
      <div className="px-2 pb-4 flex-shrink-0 border-t border-gray-100">
        {isCollapsed ? (
          <div className="flex flex-col items-center gap-2 pt-2 mt-2 border-t border-gray-200">
            <div className="w-8 h-8 rounded-full overflow-hidden bg-green-100 flex items-center justify-center">
              <span className="text-green-600 font-bold text-xs">
                {getUserInitials()}
              </span>
            </div>
            <button
              onClick={logout}
              className="flex items-center justify-center p-2 text-red-logout rounded-xl hover:bg-surface-light transition-colors"
              title="Log out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-3 px-3 py-2 mt-2 border-t border-gray-200">
              <div className="w-8 h-8 rounded-full overflow-hidden bg-green-100 flex items-center justify-center">
                <span className="text-green-600 font-bold text-sm">
                  {getUserInitials()}
                </span>
              </div>
              <div className="flex-1">
                <div className="text-sm font-inter text-black-text leading-5 tracking-[-0.25px]">
                  {user?.first_name || 'User'} {user?.last_name || ''}
                </div>
                <div className={`inline-flex items-center justify-center px-1.5 py-0 rounded-full ${isAdmin() ? 'bg-red-100' : 'bg-blue-100'
                  }`}>
                  <span className={`text-[10px] font-inter leading-4 tracking-[-0.5px] ${isAdmin() ? 'text-red-600' : 'text-blue-600'
                    }`}>
                    {getRoleName()}
                  </span>
                </div>
              </div>
            </div>

            {/* Logout */}
            <div className="px-3 pb-2">
              <button
                onClick={logout}
                className="flex items-center gap-3 text-red-logout text-sm font-inter leading-5 tracking-[-0.25px] hover:bg-surface-light rounded-xl p-2 transition-colors w-full"
              >
                <LogOut className="w-4 h-4" />
                <span>Log out</span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
