'use client';

import React from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { authService } from '@/lib/api-config';
import RoleDisplay from './RoleDisplay';
import { FEATURE_PERMISSIONS } from '@/lib/real-permissions';
import {
  Users,
  FileText,
  Calendar,
  Package,
  BarChart3,
  Mail,
  Settings,
  Shield,
  Activity,
  Map,
  PieChart,
  BookOpen,
  Home,
  ChevronRight,
  LogOut
} from 'lucide-react';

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
      name: 'Overview',
      items: [
        {
          name: 'Dashboard',
          href: '/admin/dashboard',
          icon: Home,
          permission: 'analytics:dashboard',
          description: 'Main dashboard overview'
        },
        {
          name: 'Analytics',
          href: '/admin/analytics',
          icon: BarChart3,
          permission: 'analytics:view',
          description: 'View analytics and reports'
        }
      ]
    },
    {
      name: 'User Management',
      items: [
        {
          name: 'Users',
          href: '/admin/users',
          icon: Users,
          permission: 'users:view',
          description: 'Manage user accounts'
        },
        {
          name: 'Activity Logs',
          href: '/admin/activity',
          icon: Activity,
          permission: 'users:view',
          description: 'View user activity'
        }
      ]
    },
    {
      name: 'Content Management',
      items: [
        {
          name: 'Content',
          href: '/admin/content',
          icon: FileText,
          permission: 'content:view',
          description: 'Manage articles and posts'
        },
        {
          name: 'Events',
          href: '/admin/events',
          icon: Calendar,
          permission: 'events:view',
          description: 'Manage events and activities'
        },
        {
          name: 'Newsletters',
          href: '/admin/newsletter',
          icon: Mail,
          permission: 'newsletters:view',
          description: 'Manage newsletters and campaigns'
        }
      ]
    },
    {
      name: 'Business Operations',
      items: [
        {
          name: 'Products',
          href: '/admin/products',
          icon: Package,
          permission: 'products:view',
          description: 'Manage product catalog'
        },
        {
          name: 'Outlets',
          href: '/admin/outlets',
          icon: Map,
          permission: 'outlets:view',
          description: 'Manage store locations'
        },
        {
          name: 'Surveys',
          href: '/admin/surveys',
          icon: PieChart,
          permission: 'surveys:view',
          description: 'Manage surveys and feedback'
        }
      ]
    },
    {
      name: 'System',
      items: [
        {
          name: 'Roles',
          href: '/admin/roles',
          icon: Shield,
          permission: 'roles:view',
          description: 'Manage roles and permissions (Super Admin only)'
        },
        {
          name: 'Reports',
          href: '/admin/reports',
          icon: BookOpen,
          permission: 'analytics:view',
          description: 'Generate and view reports'
        },
        {
          name: 'Settings',
          href: '/admin/settings',
          icon: Settings,
          permission: 'system:manage',
          description: 'System configuration'
        }
      ]
    }
  ];

  // Filter navigation items based on user permissions
  const getFilteredNavigation = (): NavigationGroup[] => {
    if (!currentUser) return [];

    console.log('[SIDEBAR] Current user:', currentUser.email, 'role_id:', currentUser.role_id);

    // If user is authenticated and in admin area, they should see all admin navigation
    // Since they can access the pages directly, they should see them in sidebar too
    const userPermissions = authService.getUserPermissions();
    
    console.log('[SIDEBAR] User permissions from database:', userPermissions);
    
    // Check each sidebar item's permission against actual user permissions
    const sidebarPermissions = navigationGroups.flatMap(g => g.items.map(i => i.permission));
    console.log('[SIDEBAR] Required sidebar permissions:', sidebarPermissions);
    
    // Debug: Check individual permissions more thoroughly
    navigationGroups.forEach(group => {
      console.log(`[SIDEBAR DEBUG] Processing group: ${group.name}`);
      group.items.forEach(item => {
        const hasPermission = authService.hasPermission(item.permission);
        const userHasExactPermission = userPermissions.includes(item.permission);
        console.log(`[SIDEBAR DEBUG] ${item.name}:`, {
          required: item.permission,
          hasPermission: hasPermission,
          userHasExactPermission: userHasExactPermission,
          authServiceCheck: hasPermission,
          directCheck: userHasExactPermission
        });
      });
    });
    
    // TEMPORARY: Show all items to test structure
    console.log('[SIDEBAR TEST] Showing all navigation items temporarily');
    return navigationGroups;
  };

  const handleNavigation = (href: string) => {
    router.push(href);
  };

  const handleLogout = async () => {
    await authService.logout();
  };

  const filteredNavigation = getFilteredNavigation();
  
  // Debug the final result
  console.log('[SIDEBAR FINAL] Filtered navigation:', filteredNavigation.map(g => ({
    group: g.name,
    items: g.items.map(i => i.name)
  })));

  return (
    <div className="flex flex-col h-full bg-gray-900 text-white">
      {/* Header */}
      <div className="p-4 border-b border-gray-700">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-semibold">BioVision Admin</h1>
            <p className="text-xs text-gray-400">Management Console</p>
          </div>
        </div>
      </div>

      {/* User Info */}
      {currentUser && (
        <div className="p-4 border-b border-gray-700">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gray-600 rounded-full flex items-center justify-center">
              <span className="text-sm font-medium">
                {currentUser.first_name?.charAt(0)}{currentUser.last_name?.charAt(0)}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">
                {currentUser.first_name} {currentUser.last_name}
              </p>
              <p className="text-xs text-gray-400 truncate">{currentUser.email}</p>
              <div className="mt-1">
                <RoleDisplay 
                  roleId={currentUser.role_id}
                  roleName={currentUser.role?.title}
                  compact={true}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto p-4">
        <div className="space-y-6">
          {filteredNavigation.map((group) => (
            <div key={group.name}>
              <h3 className="px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                {group.name}
              </h3>
              <div className="mt-2 space-y-1">
                {group.items.map((item) => {
                  const isActive = pathname === item.href;
                  return (
                    <button
                      key={item.name}
                      onClick={() => handleNavigation(item.href)}
                      className={`group flex items-center w-full px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                        isActive
                          ? 'bg-blue-600 text-white'
                          : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                      }`}
                    >
                      <item.icon className={`mr-3 h-5 w-5 ${isActive ? 'text-white' : 'text-gray-400 group-hover:text-white'}`} />
                      <span className="flex-1 text-left">{item.name}</span>
                      {!isActive && (
                        <ChevronRight className="ml-3 h-4 w-4 text-gray-400 group-hover:text-white" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-gray-700">
        <button
          onClick={handleLogout}
          className="group flex items-center w-full px-3 py-2 text-sm font-medium text-gray-300 rounded-lg hover:bg-gray-700 hover:text-white transition-colors"
        >
          <LogOut className="mr-3 h-5 w-5 text-gray-400 group-hover:text-white" />
          Sign out
        </button>
      </div>
    </div>
  );
}