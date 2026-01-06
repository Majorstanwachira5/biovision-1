/**
 * Navigation permissions configuration
 * Maps each navigation item to required permissions
 */

export interface NavigationItem {
  id: string;
  label: string;
  href: string;
  icon: string;
  requiredPermissions: string[]; // User must have AT LEAST ONE of these permissions
  requiredAllPermissions?: string[]; // User must have ALL of these permissions
  adminOnly?: boolean; // Only admins can see this item
  children?: NavigationItem[];
}

// Define the complete navigation structure with permission requirements
export const NAVIGATION_CONFIG: NavigationItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    href: '/admin',
    icon: 'Home',
    requiredPermissions: [], // Everyone can see dashboard
  },
  {
    id: 'users',
    label: 'User Management',
    href: '/admin/users',
    icon: 'Users',
    requiredPermissions: ['users:view'],
  },
  {
    id: 'content',
    label: 'Content Management',
    href: '/admin/content',
    icon: 'FileText',
    requiredPermissions: ['content:view'],
  },
  {
    id: 'products',
    label: 'Shop',
    href: '/admin/products',
    icon: 'ShoppingCart',
    requiredPermissions: ['products:view'],
  },
  {
    id: 'outlets',
    label: 'Outlet Management',
    href: '/admin/outlets',
    icon: 'Store',
    requiredPermissions: ['outlets:view'],
  },
  {
    id: 'surveys',
    label: 'Survey Builder',
    href: '/admin/surveys',
    icon: 'ClipboardList',
    requiredPermissions: ['surveys:view'],
  },
  {
    id: 'events',
    label: 'Events',
    href: '/admin/events',
    icon: 'Calendar',
    requiredPermissions: ['events:view'],
  },
  {
    id: 'newsletters',
    label: 'Newsletter',
    href: '/admin/newsletters',
    icon: 'Mail',
    requiredPermissions: ['newsletters:view'],
  },
  {
    id: 'media',
    label: 'Media Library',
    href: '/admin/media',
    icon: 'Image',
    requiredPermissions: ['media:view'], // Media management permission
  },
  // {
  //   id: 'reports',
  //   label: 'Reports',
  //   href: '/admin/reports',
  //   icon: 'FileBarChart',
  //   requiredPermissions: ['reports:read'],
  // },
  // {
  //   id: 'activity',
  //   label: 'Recent Activity',
  //   href: '/admin/activity',
  //   icon: 'Activity',
  //   requiredPermissions: ['analytics:read'],
  // },
  {
    id: 'settings',
    label: 'Settings',
    href: '/admin/settings',
    icon: 'Settings',
    adminOnly: true, // Only admins can access settings
    requiredPermissions: ['system:manage'],
  },
  {
    id: 'audit',
    label: 'Audit Logs & Security',
    href: '/admin/audit',
    icon: 'Server',
    adminOnly: true, // Only admins can access audit logs
    requiredPermissions: ['system:manage'],
  },
  {
    id: 'categories',
    label: 'Categories',
    href: '/admin/categories',
    icon: 'Tag',
    requiredPermissions: ['products:view'],
  },
  {
    id: 'orders',
    label: 'Orders',
    href: '/admin/orders',
    icon: 'ShoppingBag',
    requiredPermissions: ['orders:view'],
  },

  {
    id: 'reviews',
    label: 'Reviews',
    href: '/admin/reviews',
    icon: 'Star',
    requiredPermissions: ['products:view'],
  },
  {
    id: 'inventory',
    label: 'Inventory',
    href: '/admin/inventory',
    icon: 'Package',
    requiredPermissions: ['inventory:view'],
  },
  {
    id: 'qna',
    label: 'Q&A',
    href: '/admin/qna',
    icon: 'MessageSquare',
    requiredPermissions: ['content:view'],
  },
  {
    id: 'directory',
    label: 'Directory',
    href: '/admin/directory',
    icon: 'Folder',
    requiredPermissions: ['users:view'],
  },
  {
    id: 'news',
    label: 'News',
    href: '/admin/news',
    icon: 'Newspaper',
    requiredPermissions: ['content:view'],
  },
  {
    id: 'stories',
    label: 'Stories',
    href: '/admin/stories',
    icon: 'PenTool',
    requiredPermissions: ['content:view'],
  },
  {
    id: 'learning',
    label: 'Learning',
    href: '/admin/learning',
    icon: 'GraduationCap',
    requiredPermissions: ['content:view'],
  },
  {
    id: 'projects',
    label: 'Project Management',
    href: '/admin/projects',
    icon: 'Folder',
    requiredPermissions: [], // Everyone can see projects
  },
  {
    id: 'analytics',
    label: 'Analytics',
    href: '/admin/analytics',
    icon: 'BarChart3',
    requiredPermissions: ['analytics:view'],
  },
  {
    id: 'indicators',
    label: 'Indicators',
    href: '/admin/indicators',
    icon: 'Activity',
    requiredPermissions: [], // Everyone can see indicators
  },
  {
    id: 'forum',
    label: 'Community Forum',
    href: '/admin/forum',
    icon: 'MessageSquare',
    requiredPermissions: ['content:view'],
  }
];

// Define which navigation items are visible to each role
export const ROLE_NAVIGATION_MAP: Record<string, string[]> = {
  super_admin: [
    'dashboard', 'analytics', 'users', 'content', 'products', 'categories', 'orders', 'inventory', 'outlets',
    'surveys', 'events', 'newsletters', 'media', 'settings', 'audit',
    'reviews', 'qna', 'directory', 'news', 'stories', 'learning', 'projects', 'indicators', 'forum'
  ],
  admin: [
    'dashboard', 'analytics', 'users', 'content', 'products', 'categories', 'orders', 'inventory', 'outlets',
    'surveys', 'events', 'newsletters', 'media', 'settings', 'audit',
    'reviews', 'qna', 'directory', 'news', 'stories', 'learning', 'projects', 'indicators', 'forum'
  ],
  content_manager: [
    'dashboard', 'analytics', 'content', 'events', 'newsletters', 'media', 'projects', 'forum'
  ],
  producer: [
    'dashboard', 'products', 'content', 'media', 'outlets', 'surveys', 'projects'
  ],
  organizer: [
    'dashboard', 'events', 'content', 'newsletters', 'media', 'projects'
  ],
  analyst: [
    'dashboard', 'analytics', 'surveys', 'users', 'products',
    'events', 'content', 'projects', 'indicators'
  ],
  researcher: [
    'dashboard', 'surveys', 'analytics', 'content', 'media', 'projects', 'indicators'
  ],
  consumer: [
    'dashboard', 'products', 'content', 'events'
  ],
  outlet_manager: [
    'dashboard', 'outlets', 'products', 'analytics'
  ],
  farmer: [
    'dashboard', 'products', 'content', 'media', 'outlets', 'newsletters', 'projects'
  ]
};

// Helper function to check if a user can access a navigation item
export const canAccessNavigation = (
  navItem: NavigationItem,
  userRole: string | null,
  isAdmin: boolean,
  hasPermission: (permission: string) => boolean,
  hasAnyPermission: (permissions: string[]) => boolean,
  hasAllPermissions: (permissions: string[]) => boolean
): boolean => {
  // If admin only and user is not admin, deny access
  if (navItem.adminOnly && !isAdmin) {
    return false;
  }

  // If no permissions required, allow access
  if (navItem.requiredPermissions.length === 0 && !navItem.requiredAllPermissions) {
    return true;
  }

  // Check if user has all required permissions (if specified)
  if (navItem.requiredAllPermissions && navItem.requiredAllPermissions.length > 0) {
    if (!hasAllPermissions(navItem.requiredAllPermissions)) {
      return false;
    }
  }

  // Check if user has at least one of the required permissions
  if (navItem.requiredPermissions.length > 0) {
    return hasAnyPermission(navItem.requiredPermissions);
  }

  return true;
};

// Get filtered navigation based on user permissions
export const getFilteredNavigation = (
  userRole: string | null,
  isAdmin: boolean,
  hasPermission: (permission: string) => boolean,
  hasAnyPermission: (permissions: string[]) => boolean,
  hasAllPermissions: (permissions: string[]) => boolean
): NavigationItem[] => {
  return NAVIGATION_CONFIG.filter(navItem =>
    canAccessNavigation(navItem, userRole, isAdmin, hasPermission, hasAnyPermission, hasAllPermissions)
  );
};

// Quick access to role-specific navigation (fallback method)
export const getRoleNavigation = (roleId: string): string[] => {
  return ROLE_NAVIGATION_MAP[roleId] || ROLE_NAVIGATION_MAP.consumer;
};
