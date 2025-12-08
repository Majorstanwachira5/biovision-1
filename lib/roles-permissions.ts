/**
 * BioVision Comprehensive Roles and Permissions System
 * 9 distinct user roles with 67 permissions across 13 modules
 */

export interface Permission {
  id: string;
  name: string;
  description: string;
  module: string;
}

export interface Role {
  id: string;
  name: string;
  displayName: string;
  priority: number;
  isAdmin: boolean;
  description: string;
  permissions: string[];
}

export interface PermissionModule {
  id: string;
  name: string;
  description: string;
  icon: string;
  permissions: Permission[];
}

// 🧩 All 67 Permissions organized by 13 modules
export const PERMISSION_MODULES: PermissionModule[] = [
  {
    id: 'system',
    name: 'System Administration',
    description: 'Core system administration and configuration',
    icon: '🧩',
    permissions: [
      {
        id: 'system:admin',
        name: 'System Administration',
        description: 'Full system administration privileges',
        module: 'system'
      },
      {
        id: 'system:config',
        name: 'System Configuration',
        description: 'Configure system settings and parameters',
        module: 'system'
      },
      {
        id: 'system:monitoring',
        name: 'System Monitoring',
        description: 'Monitor system performance and health',
        module: 'system'
      }
    ]
  },
  {
    id: 'users',
    name: 'User Management',
    description: 'Manage users, roles, and permissions',
    icon: '👥',
    permissions: [
      {
        id: 'users:view',
        name: 'View Users',
        description: 'View user profiles and information',
        module: 'users'
      },
      {
        id: 'users:create',
        name: 'Create Users',
        description: 'Create new user accounts',
        module: 'users'
      },
      {
        id: 'users:update',
        name: 'Update Users',
        description: 'Update user profiles and information',
        module: 'users'
      },
      {
        id: 'users:delete',
        name: 'Delete Users',
        description: 'Delete user accounts (admin only)',
        module: 'users'
      },
      {
        id: 'users:manage_roles',
        name: 'Manage User Roles',
        description: 'Assign and manage user roles',
        module: 'users'
      }
    ]
  },
  {
    id: 'products',
    name: 'Product Management',
    description: 'Manage products, variants, and catalogs',
    icon: '🌾',
    permissions: [
      {
        id: 'products:view',
        name: 'View Products',
        description: 'View product listings and details',
        module: 'products'
      },
      {
        id: 'products:create',
        name: 'Create Products',
        description: 'Add new products to the catalog',
        module: 'products'
      },
      {
        id: 'products:update',
        name: 'Update Products',
        description: 'Edit existing product information',
        module: 'products'
      },
      {
        id: 'products:delete',
        name: 'Delete Products',
        description: 'Remove products from catalog (admin only)',
        module: 'products'
      },
      {
        id: 'products:manage_variants',
        name: 'Manage Product Variants',
        description: 'Create and manage product variations',
        module: 'products'
      }
    ]
  },
  {
    id: 'content',
    name: 'Content Management',
    description: 'Create and manage website content',
    icon: '📰',
    permissions: [
      {
        id: 'content:view',
        name: 'View Content',
        description: 'View published content and articles',
        module: 'content'
      },
      {
        id: 'content:create',
        name: 'Create Content',
        description: 'Create new articles and content',
        module: 'content'
      },
      {
        id: 'content:update',
        name: 'Update Content',
        description: 'Edit existing content and articles',
        module: 'content'
      },
      {
        id: 'content:delete',
        name: 'Delete Content',
        description: 'Remove content and articles (admin only)',
        module: 'content'
      },
      {
        id: 'content:publish',
        name: 'Publish Content',
        description: 'Publish and unpublish content',
        module: 'content'
      },
      {
        id: 'content:moderate',
        name: 'Moderate Content',
        description: 'Review and moderate user-generated content',
        module: 'content'
      }
    ]
  },
  {
    id: 'events',
    name: 'Event Management',
    description: 'Organize and manage events',
    icon: '🎟️',
    permissions: [
      {
        id: 'events:view',
        name: 'View Events',
        description: 'View event listings and details',
        module: 'events'
      },
      {
        id: 'events:create',
        name: 'Create Events',
        description: 'Create new events and activities',
        module: 'events'
      },
      {
        id: 'events:update',
        name: 'Update Events',
        description: 'Edit event information and settings',
        module: 'events'
      },
      {
        id: 'events:delete',
        name: 'Delete Events',
        description: 'Cancel and remove events (admin only)',
        module: 'events'
      },
      {
        id: 'events:manage',
        name: 'Manage Events',
        description: 'Full event management capabilities',
        module: 'events'
      },
      {
        id: 'events:register',
        name: 'Register for Events',
        description: 'Register and sign up for events',
        module: 'events'
      }
    ]
  },
  {
    id: 'surveys',
    name: 'Survey System',
    description: 'Create and analyze surveys',
    icon: '📋',
    permissions: [
      {
        id: 'surveys:view',
        name: 'View Surveys',
        description: 'View available surveys and questions',
        module: 'surveys'
      },
      {
        id: 'surveys:create',
        name: 'Create Surveys',
        description: 'Create new surveys and questionnaires',
        module: 'surveys'
      },
      {
        id: 'surveys:update',
        name: 'Update Surveys',
        description: 'Edit survey questions and settings',
        module: 'surveys'
      },
      {
        id: 'surveys:delete',
        name: 'Delete Surveys',
        description: 'Remove surveys and responses (admin only)',
        module: 'surveys'
      },
      {
        id: 'surveys:respond',
        name: 'Respond to Surveys',
        description: 'Participate in surveys and questionnaires',
        module: 'surveys'
      },
      {
        id: 'surveys:analyze',
        name: 'Analyze Survey Results',
        description: 'View and analyze survey responses',
        module: 'surveys'
      }
    ]
  },
  {
    id: 'newsletters',
    name: 'Newsletter Management',
    description: 'Create and send newsletters',
    icon: '🗞️',
    permissions: [
      {
        id: 'newsletters:view',
        name: 'View Newsletters',
        description: 'View newsletter content and archives',
        module: 'newsletters'
      },
      {
        id: 'newsletters:create',
        name: 'Create Newsletters',
        description: 'Create newsletter campaigns',
        module: 'newsletters'
      },
      {
        id: 'newsletters:send',
        name: 'Send Newsletters',
        description: 'Send newsletters to subscribers',
        module: 'newsletters'
      },
      {
        id: 'newsletters:manage_subscribers',
        name: 'Manage Subscribers',
        description: 'Manage newsletter subscription lists',
        module: 'newsletters'
      },
      {
        id: 'newsletters:analytics',
        name: 'Newsletter Analytics',
        description: 'View newsletter performance analytics',
        module: 'newsletters'
      }
    ]
  },
  {
    id: 'analytics',
    name: 'Analytics & Reporting',
    description: 'View analytics and generate reports',
    icon: '📊',
    permissions: [
      {
        id: 'analytics:view',
        name: 'View Analytics',
        description: 'Access analytics dashboard and data',
        module: 'analytics'
      },
      {
        id: 'analytics:export',
        name: 'Export Analytics',
        description: 'Export analytics data and reports',
        module: 'analytics'
      },
      {
        id: 'analytics:dashboard',
        name: 'Analytics Dashboard',
        description: 'Access comprehensive analytics dashboard',
        module: 'analytics'
      },
      {
        id: 'analytics:reports',
        name: 'Generate Reports',
        description: 'Generate custom analytics reports',
        module: 'analytics'
      }
    ]
  },
  {
    id: 'orders',
    name: 'E-commerce / Orders',
    description: 'Manage orders and transactions',
    icon: '💳',
    permissions: [
      {
        id: 'orders:view',
        name: 'View Orders',
        description: 'View order history and details',
        module: 'orders'
      },
      {
        id: 'orders:create',
        name: 'Create Orders',
        description: 'Place new orders and purchases',
        module: 'orders'
      },
      {
        id: 'orders:update',
        name: 'Update Orders',
        description: 'Modify order status and details (admin only)',
        module: 'orders'
      },
      {
        id: 'orders:manage',
        name: 'Manage Orders',
        description: 'Full order management capabilities (admin only)',
        module: 'orders'
      },
      {
        id: 'orders:refund',
        name: 'Process Refunds',
        description: 'Process refunds and returns (admin only)',
        module: 'orders'
      },
      {
        id: 'cart:manage',
        name: 'Manage Shopping Cart',
        description: 'Add/remove items from shopping cart',
        module: 'orders'
      }
    ]
  },
  {
    id: 'messaging',
    name: 'Messaging & Notifications',
    description: 'Communication and messaging features',
    icon: '💬',
    permissions: [
      {
        id: 'messages:send',
        name: 'Send Messages',
        description: 'Send messages to other users',
        module: 'messaging'
      },
      {
        id: 'messages:receive',
        name: 'Receive Messages',
        description: 'Receive and read messages',
        module: 'messaging'
      },
      {
        id: 'messages:moderate',
        name: 'Moderate Messages',
        description: 'Review and moderate user messages (admin only)',
        module: 'messaging'
      },
      {
        id: 'notifications:send',
        name: 'Send Notifications',
        description: 'Send system notifications (admin only)',
        module: 'messaging'
      },
      {
        id: 'notifications:manage',
        name: 'Manage Notifications',
        description: 'Configure notification settings (admin only)',
        module: 'messaging'
      }
    ]
  },
  {
    id: 'media',
    name: 'Media Management',
    description: 'Upload and manage media files',
    icon: '🖼️',
    permissions: [
      {
        id: 'media:upload',
        name: 'Upload Media',
        description: 'Upload images, videos, and documents',
        module: 'media'
      },
      {
        id: 'media:manage',
        name: 'Manage Media',
        description: 'Organize and categorize media files',
        module: 'media'
      },
      {
        id: 'media:delete',
        name: 'Delete Media',
        description: 'Remove media files (admin only)',
        module: 'media'
      }
    ]
  },
  {
    id: 'search',
    name: 'Search Functions',
    description: 'Search and discovery features',
    icon: '🔍',
    permissions: [
      {
        id: 'search:basic',
        name: 'Basic Search',
        description: 'Perform basic search queries',
        module: 'search'
      },
      {
        id: 'search:advanced',
        name: 'Advanced Search',
        description: 'Access advanced search filters',
        module: 'search'
      },
      {
        id: 'search:admin',
        name: 'Admin Search',
        description: 'Admin-level search functions (admin only)',
        module: 'search'
      }
    ]
  },
  {
    id: 'outlets',
    name: 'Outlet Management & Inventory',
    description: 'Manage outlets and inventory',
    icon: '🏪',
    permissions: [
      {
        id: 'outlets:view',
        name: 'View Outlets',
        description: 'View outlet listings and information',
        module: 'outlets'
      },
      {
        id: 'outlets:create',
        name: 'Create Outlets',
        description: 'Add new outlets to the network',
        module: 'outlets'
      },
      {
        id: 'outlets:update',
        name: 'Update Outlets',
        description: 'Edit outlet information and settings',
        module: 'outlets'
      },
      {
        id: 'outlets:manage',
        name: 'Manage Outlets',
        description: 'Full outlet management capabilities',
        module: 'outlets'
      },
      {
        id: 'inventory:view',
        name: 'View Inventory',
        description: 'View inventory levels and stock',
        module: 'outlets'
      },
      {
        id: 'inventory:manage',
        name: 'Manage Inventory',
        description: 'Update inventory and stock levels',
        module: 'outlets'
      },
      {
        id: 'inventory:local',
        name: 'Manage Local Inventory',
        description: 'Manage inventory for specific outlets',
        module: 'outlets'
      }
    ]
  }
];

// 🧩 9 Distinct User Roles with hierarchy and permissions
export const USER_ROLES: Role[] = [
  {
    id: 'SUPER_ADMIN',
    name: 'SUPER_ADMIN',
    displayName: 'Super Admin',
    priority: 1000,
    isAdmin: true,
    description: 'Full system control with all permissions',
    permissions: ['*'] // All permissions
  },
  {
    id: 'ADMIN',
    name: 'ADMIN',
    displayName: 'Admin',
    priority: 900,
    isAdmin: true,
    description: 'Platform management and user oversight',
    permissions: [
      // System (limited)
      'system:config', 'system:monitoring',
      // User Management (full)
      'users:view', 'users:create', 'users:update', 'users:delete', 'users:manage_roles',
      // Product Management (full)
      'products:view', 'products:create', 'products:update', 'products:delete', 'products:manage_variants',
      // Content Management (full)
      'content:view', 'content:create', 'content:update', 'content:delete', 'content:publish', 'content:moderate',
      // Event Management (full)
      'events:view', 'events:create', 'events:update', 'events:delete', 'events:manage', 'events:register',
      // Survey System (full)
      'surveys:view', 'surveys:create', 'surveys:update', 'surveys:delete', 'surveys:respond', 'surveys:analyze',
      // Newsletter (full)
      'newsletters:view', 'newsletters:create', 'newsletters:send', 'newsletters:manage_subscribers', 'newsletters:analytics',
      // Analytics (full)
      'analytics:view', 'analytics:export', 'analytics:dashboard', 'analytics:reports',
      // E-commerce (full admin)
      'orders:view', 'orders:create', 'orders:update', 'orders:manage', 'orders:refund', 'cart:manage',
      // Messaging (admin)
      'messages:send', 'messages:receive', 'messages:moderate', 'notifications:send', 'notifications:manage',
      // Media (full)
      'media:upload', 'media:manage', 'media:delete',
      // Search (admin)
      'search:basic', 'search:advanced', 'search:admin',
      // Outlets (full)
      'outlets:view', 'outlets:create', 'outlets:update', 'outlets:manage', 'inventory:view', 'inventory:manage', 'inventory:local'
    ]
  },
  {
    id: 'CONTENT_MANAGER',
    name: 'CONTENT_MANAGER',
    displayName: 'Content Manager',
    priority: 800,
    isAdmin: false,
    description: 'Content, event, and media management',
    permissions: [
      // Content Management (full except delete)
      'content:view', 'content:create', 'content:update', 'content:publish',
      // Event Management (full except delete)
      'events:view', 'events:create', 'events:update', 'events:manage', 'events:register',
      // Newsletter (create and view)
      'newsletters:view', 'newsletters:create', 'newsletters:analytics',
      // Media (upload and manage)
      'media:upload', 'media:manage',
      // Analytics (view only)
      'analytics:view', 'analytics:dashboard',
      // Search (basic and advanced)
      'search:basic', 'search:advanced',
      // Basic messaging
      'messages:send', 'messages:receive',
      // Survey participation
      'surveys:view', 'surveys:respond',
      // Product viewing
      'products:view'
    ]
  },
  {
    id: 'PRODUCER',
    name: 'PRODUCER',
    displayName: 'Producer',
    priority: 700,
    isAdmin: false,
    description: 'Product and content creation specialist',
    permissions: [
      // Product Management (create, update, view)
      'products:view', 'products:create', 'products:update', 'products:manage_variants',
      // Content Management (create, update, view)
      'content:view', 'content:create', 'content:update',
      // Media (upload and manage)
      'media:upload', 'media:manage',
      // Analytics (view only)
      'analytics:view',
      // Search
      'search:basic', 'search:advanced',
      // Messaging
      'messages:send', 'messages:receive',
      // Survey participation
      'surveys:view', 'surveys:respond', 'surveys:create', 'surveys:update',
      // Events (view and register)
      'events:view', 'events:register',
      // Newsletter (view)
      'newsletters:view',
      // Outlets (view and inventory)
      'outlets:view', 'inventory:view', 'inventory:local',
      // E-commerce
      'orders:view', 'orders:create', 'cart:manage'
    ]
  },
  {
    id: 'ORGANIZER',
    name: 'ORGANIZER',
    displayName: 'Organizer',
    priority: 600,
    isAdmin: false,
    description: 'Events and community management',
    permissions: [
      // Event Management (full except delete)
      'events:view', 'events:create', 'events:update', 'events:manage', 'events:register',
      // Content (view and create)
      'content:view', 'content:create', 'content:update',
      // Media (upload and manage)
      'media:upload', 'media:manage',
      // Newsletter (create and send)
      'newsletters:view', 'newsletters:create', 'newsletters:send', 'newsletters:manage_subscribers',
      // Analytics (view)
      'analytics:view',
      // Search
      'search:basic', 'search:advanced',
      // Messaging
      'messages:send', 'messages:receive',
      // Survey participation
      'surveys:view', 'surveys:respond', 'surveys:create',
      // Products (view)
      'products:view',
      // Outlets (view)
      'outlets:view'
    ]
  },
  {
    id: 'ANALYST',
    name: 'ANALYST',
    displayName: 'Analyst',
    priority: 500,
    isAdmin: false,
    description: 'Data analysis and reporting specialist',
    permissions: [
      // Analytics (full)
      'analytics:view', 'analytics:export', 'analytics:dashboard', 'analytics:reports',
      // Survey analysis
      'surveys:view', 'surveys:respond', 'surveys:analyze',
      // Content (view)
      'content:view',
      // Products (view)
      'products:view',
      // Events (view)
      'events:view', 'events:register',
      // Users (view)
      'users:view',
      // Newsletter analytics
      'newsletters:view', 'newsletters:analytics',
      // Search
      'search:basic', 'search:advanced',
      // Messaging
      'messages:send', 'messages:receive',
      // Orders (view)
      'orders:view',
      // Media (view)
      'outlets:view'
    ]
  },
  {
    id: 'RESEARCHER',
    name: 'RESEARCHER',
    displayName: 'Researcher',
    priority: 400,
    isAdmin: false,
    description: 'Research and survey specialist',
    permissions: [
      // Survey System (full except delete)
      'surveys:view', 'surveys:create', 'surveys:update', 'surveys:respond', 'surveys:analyze',
      // Analytics (view and export)
      'analytics:view', 'analytics:export', 'analytics:reports',
      // Content (view)
      'content:view', 'content:create',
      // Products (view)
      'products:view',
      // Events (view and register)
      'events:view', 'events:register',
      // Media (upload)
      'media:upload',
      // Search
      'search:basic', 'search:advanced',
      // Messaging
      'messages:send', 'messages:receive',
      // Newsletter (view)
      'newsletters:view'
    ]
  },
  {
    id: 'CONSUMER',
    name: 'CONSUMER',
    displayName: 'Consumer',
    priority: 300,
    isAdmin: false,
    description: 'Basic platform access for consumers',
    permissions: [
      // Basic viewing permissions
      'products:view',
      'content:view',
      'events:view', 'events:register',
      'outlets:view',
      // Survey participation
      'surveys:view', 'surveys:respond',
      // Newsletter (view)
      'newsletters:view',
      // E-commerce
      'orders:view', 'orders:create', 'cart:manage',
      // Basic search
      'search:basic',
      // Messaging
      'messages:send', 'messages:receive',
      // Basic media
      'media:upload'
    ]
  },
  {
    id: 'OUTLET_MANAGER',
    name: 'OUTLET_MANAGER',
    displayName: 'Outlet Manager',
    priority: 200,
    isAdmin: false,
    description: 'Outlet and inventory management specialist',
    permissions: [
      // Outlets and Inventory (full)
      'outlets:view', 'outlets:create', 'outlets:update', 'outlets:manage',
      'inventory:view', 'inventory:manage', 'inventory:local',
      // Products (view and manage variants)
      'products:view', 'products:manage_variants',
      // Orders (view and create)
      'orders:view', 'orders:create', 'cart:manage',
      // Analytics (view)
      'analytics:view',
      // Content (view)
      'content:view',
      // Events (view and register)
      'events:view', 'events:register',
      // Search
      'search:basic', 'search:advanced',
      // Messaging
      'messages:send', 'messages:receive',
      // Survey participation
      'surveys:view', 'surveys:respond',
      // Media (upload)
      'media:upload',
      // Newsletter (view)
      'newsletters:view'
    ]
  },
  {
    id: 'FARMER',
    name: 'FARMER',
    displayName: 'Farmer',
    priority: 250,
    isAdmin: false,
    description: 'Farmer with product and outlet access',
    permissions: [
      // Products (view and create)
      'products:view', 'products:create', 'products:update',
      // Outlets (view)
      'outlets:view',
      // Content (view)
      'content:view',
      // Events (view and register)
      'events:view', 'events:register',
      // Survey participation
      'surveys:view', 'surveys:respond',
      // Analytics (view)
      'analytics:view',
      // Search
      'search:basic',
      // Messaging
      'messages:send', 'messages:receive',
      // Media (upload)
      'media:upload',
      // Newsletter (view)
      'newsletters:view',
      // Orders (view and create)
      'orders:view', 'orders:create', 'cart:manage'
    ]
  }
];

// Helper functions
export const getAllPermissions = (): Permission[] => {
  return PERMISSION_MODULES.flatMap(module => module.permissions);
};

export const getPermissionsByModule = (moduleId: string): Permission[] => {
  const module = PERMISSION_MODULES.find(m => m.id === moduleId);
  return module ? module.permissions : [];
};

export const getRoleById = (roleId: string): Role | undefined => {
  return USER_ROLES.find(role => role.id === roleId);
};

export const getRolePermissions = (roleId: string): Permission[] => {
  const role = getRoleById(roleId);
  if (!role) return [];

  if (role.permissions.includes('*')) {
    return getAllPermissions();
  }

  const allPermissions = getAllPermissions();
  return allPermissions.filter(permission => role.permissions.includes(permission.id));
};

export const hasPermission = (roleId: string, permissionId: string): boolean => {
  const role = getRoleById(roleId);
  if (!role) return false;

  if (role.permissions.includes('*')) return true;
  return role.permissions.includes(permissionId);
};

export const getPermissionCount = (roleId: string): number => {
  const role = getRoleById(roleId);
  if (!role) return 0;

  if (role.permissions.includes('*')) {
    return getAllPermissions().length;
  }

  return role.permissions.length;
};

export const getRolesByPermission = (permissionId: string): Role[] => {
  return USER_ROLES.filter(role =>
    role.permissions.includes('*') || role.permissions.includes(permissionId)
  );
};
