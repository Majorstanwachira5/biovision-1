

/**
 * Real User Service Permission Mapping
 * Maps BioVision features to actual User Service database permissions
 */

// Real permissions from User Service database
export const REAL_PERMISSIONS = {
  // User Management
  USERS_VIEW: 'users:view',
  USERS_LIST: 'users:list',
  USERS_CREATE: 'users:create',
  USERS_UPDATE: 'users:update',
  USERS_DELETE: 'users:delete',

  // Admin User Management
  ADMIN_USERS_LIST: 'admin_users:list',
  ADMIN_USERS_VIEW: 'admin_users:view',
  ADMIN_USERS_CREATE: 'admin_users:create',
  ADMIN_USERS_UPDATE: 'admin_users:update',
  ADMIN_USERS_DELETE: 'admin_users:delete',
  ADMIN_USERS_MANAGE_ROLES: 'admin_users:manage_roles',
  ADMIN_USERS_MANAGE_PERMISSIONS: 'admin_users:manage_permissions',

  // Role Management
  ROLES_VIEW: 'roles:view',
  ROLES_LIST: 'roles:list',
  ROLES_CREATE: 'roles:create',
  ROLES_UPDATE: 'roles:update',
  ROLES_DELETE: 'roles:delete',

  // Permission Management
  PERMISSIONS_VIEW: 'permissions:view',
  PERMISSIONS_LIST: 'permissions:list',
  PERMISSIONS_CREATE: 'permissions:create',
  PERMISSIONS_UPDATE: 'permissions:update',
  PERMISSIONS_DELETE: 'permissions:delete',

  // Content Management
  CONTENT_VIEW: 'content:view',
  CONTENT_LIST: 'content:list',
  CONTENT_CREATE: 'content:create',
  CONTENT_UPDATE: 'content:update',
  CONTENT_DELETE: 'content:delete',
  CONTENT_PUBLISH: 'content:publish',
  CONTENT_MODERATE: 'content:moderate',

  // Product Management
  PRODUCTS_VIEW: 'products:view',
  PRODUCTS_LIST: 'products:list',
  PRODUCTS_CREATE: 'products:create',
  PRODUCTS_UPDATE: 'products:update',
  PRODUCTS_DELETE: 'products:delete',
  PRODUCTS_MANAGE_VARIANTS: 'products:manage_variants',

  // Event Management
  EVENTS_VIEW: 'events:view',
  EVENTS_LIST: 'events:list',
  EVENTS_CREATE: 'events:create',
  EVENTS_UPDATE: 'events:update',
  EVENTS_DELETE: 'events:delete',
  EVENTS_MANAGE: 'events:manage',
  EVENTS_REGISTER: 'events:register',

  // Newsletter Management
  NEWSLETTERS_VIEW: 'newsletters:view',
  NEWSLETTERS_LIST: 'newsletters:list',
  NEWSLETTERS_CREATE: 'newsletters:create',
  NEWSLETTERS_UPDATE: 'newsletters:update',
  NEWSLETTERS_DELETE: 'newsletters:delete',
  NEWSLETTERS_SEND: 'newsletters:send',
  NEWSLETTERS_MANAGE_SUBSCRIBERS: 'newsletters:manage_subscribers',
  NEWSLETTERS_ANALYTICS: 'newsletters:analytics',

  // Survey Management
  SURVEYS_VIEW: 'surveys:view',
  SURVEYS_LIST: 'surveys:list',
  SURVEYS_CREATE: 'surveys:create',
  SURVEYS_UPDATE: 'surveys:update',
  SURVEYS_DELETE: 'surveys:delete',
  SURVEYS_RESPOND: 'surveys:respond',
  SURVEYS_ANALYZE: 'surveys:analyze',

  // Analytics & Reporting
  ANALYTICS_VIEW: 'analytics:view',
  ANALYTICS_EXPORT: 'analytics:export',
  ANALYTICS_DASHBOARD: 'analytics:dashboard',
  ANALYTICS_REPORT: 'analytics:report',

  // Order Management
  ORDERS_VIEW: 'orders:view',
  ORDERS_LIST: 'orders:list',
  ORDERS_CREATE: 'orders:create',
  ORDERS_UPDATE: 'orders:update',
  ORDERS_DELETE: 'orders:delete',
  ORDERS_MANAGE: 'orders:manage',
  ORDERS_REFUNDS: 'orders:refunds',

  // Outlet Management
  OUTLETS_VIEW: 'outlets:view',
  OUTLETS_LIST: 'outlets:list',
  OUTLETS_CREATE: 'outlets:create',
  OUTLETS_UPDATE: 'outlets:update',
  OUTLETS_DELETE: 'outlets:delete',
  OUTLETS_MANAGE: 'outlets:manage',

  // Project Management
  PROJECTS_VIEW: 'projects:view',
  PROJECTS_LIST: 'projects:list',
  PROJECTS_CREATE: 'projects:create',
  PROJECTS_UPDATE: 'projects:update',
  PROJECTS_DELETE: 'projects:delete',
  PROJECTS_MANAGE: 'projects:manage',
  PROJECTS_MANAGE_TEAM: 'projects:manage_team',
  PROJECTS_MANAGE_MILESTONES: 'projects:manage_milestones',

  // Indicator Management
  INDICATORS_VIEW: 'indicators:view',
  INDICATORS_LIST: 'indicators:list',
  INDICATORS_CREATE: 'indicators:create',
  INDICATORS_UPDATE: 'indicators:update',
  INDICATORS_DELETE: 'indicators:delete',
  INDICATORS_APPROVE: 'indicators:approve',
  INDICATORS_SUBMIT_DATA: 'indicators:submit_data',

  // System Management
  SYSTEM_MANAGE: 'system:manage',
  SYSTEM_CONFIG: 'system:config',
  SYSTEM_MONITORING: 'system:monitoring',

  // Media Management
  MEDIA_VIEW: 'media:view',
  MEDIA_LIST: 'media:list',
  MEDIA_UPLOAD: 'media:upload',
  MEDIA_UPDATE: 'media:update',
  MEDIA_DELETE: 'media:delete',
  MEDIA_MANAGE: 'media:manage',

  // Messaging & Notifications
  MESSAGES_SEND: 'messages:send',
  MESSAGES_RECEIVE: 'messages:receive',
  MESSAGES_MODERATE: 'messages:moderate',
  NOTIFICATIONS_SEND: 'notifications:send',
  NOTIFICATIONS_MANAGE: 'notifications:manage',

  // Search & Discovery
  SEARCH_BASIC: 'search:basic',
  SEARCH_ADVANCED: 'search:advanced',
  SEARCH_ADMIN: 'search:admin',

  // API Keys
  API_KEYS_CREATE: 'apiKeys:create',
  API_KEYS_LIST: 'apiKeys:list',
  API_KEYS_VIEW: 'apiKeys:view',
  API_KEYS_UPDATE: 'apiKeys:update',
  API_KEYS_DELETE: 'apiKeys:delete',

  // Cart & Inventory
  CART_MANAGE: 'cart:manage',
  INVENTORY_MANAGE: 'inventory:manage',
  INVENTORY_LOCAL: 'inventory:local',
} as const;

// Feature to Permission Mapping for BioVision modules
export const FEATURE_PERMISSIONS = {
  // Dashboard access
  DASHBOARD: [REAL_PERMISSIONS.ANALYTICS_DASHBOARD],

  // User Management page
  USER_MANAGEMENT: [REAL_PERMISSIONS.USERS_VIEW, REAL_PERMISSIONS.USERS_LIST],
  USER_CREATE: [REAL_PERMISSIONS.USERS_CREATE],
  USER_EDIT: [REAL_PERMISSIONS.USERS_UPDATE],
  USER_DELETE: [REAL_PERMISSIONS.USERS_DELETE],

  // Role Management (Super Admin only)
  ROLE_MANAGEMENT: [REAL_PERMISSIONS.ROLES_VIEW, REAL_PERMISSIONS.ROLES_LIST],
  ROLE_CREATE: [REAL_PERMISSIONS.ROLES_CREATE],
  ROLE_EDIT: [REAL_PERMISSIONS.ROLES_UPDATE],
  ROLE_DELETE: [REAL_PERMISSIONS.ROLES_DELETE],
  PERMISSION_MANAGEMENT: [REAL_PERMISSIONS.PERMISSIONS_VIEW, REAL_PERMISSIONS.PERMISSIONS_LIST],

  // Content Management
  CONTENT_MANAGEMENT: [REAL_PERMISSIONS.CONTENT_VIEW, REAL_PERMISSIONS.CONTENT_LIST],
  CONTENT_CREATE: [REAL_PERMISSIONS.CONTENT_CREATE],
  CONTENT_EDIT: [REAL_PERMISSIONS.CONTENT_UPDATE],
  CONTENT_DELETE: [REAL_PERMISSIONS.CONTENT_DELETE],
  CONTENT_PUBLISH: [REAL_PERMISSIONS.CONTENT_PUBLISH],

  // Product Management
  PRODUCT_MANAGEMENT: [REAL_PERMISSIONS.PRODUCTS_VIEW, REAL_PERMISSIONS.PRODUCTS_LIST],
  PRODUCT_CREATE: [REAL_PERMISSIONS.PRODUCTS_CREATE],
  PRODUCT_EDIT: [REAL_PERMISSIONS.PRODUCTS_UPDATE],
  PRODUCT_DELETE: [REAL_PERMISSIONS.PRODUCTS_DELETE],

  // Event Management
  EVENT_MANAGEMENT: [REAL_PERMISSIONS.EVENTS_VIEW, REAL_PERMISSIONS.EVENTS_LIST],
  EVENT_CREATE: [REAL_PERMISSIONS.EVENTS_CREATE],
  EVENT_EDIT: [REAL_PERMISSIONS.EVENTS_UPDATE],
  EVENT_DELETE: [REAL_PERMISSIONS.EVENTS_DELETE],

  // Newsletter Management
  NEWSLETTER_MANAGEMENT: [REAL_PERMISSIONS.NEWSLETTERS_VIEW, REAL_PERMISSIONS.NEWSLETTERS_LIST],
  NEWSLETTER_CREATE: [REAL_PERMISSIONS.NEWSLETTERS_CREATE],
  NEWSLETTER_EDIT: [REAL_PERMISSIONS.NEWSLETTERS_UPDATE],
  NEWSLETTER_DELETE: [REAL_PERMISSIONS.NEWSLETTERS_DELETE],
  NEWSLETTER_SEND: [REAL_PERMISSIONS.NEWSLETTERS_SEND],

  // Survey Management
  SURVEY_MANAGEMENT: [REAL_PERMISSIONS.SURVEYS_VIEW, REAL_PERMISSIONS.SURVEYS_LIST],
  SURVEY_CREATE: [REAL_PERMISSIONS.SURVEYS_CREATE],
  SURVEY_EDIT: [REAL_PERMISSIONS.SURVEYS_UPDATE],
  SURVEY_DELETE: [REAL_PERMISSIONS.SURVEYS_DELETE],

  // Analytics & Reports
  ANALYTICS: [REAL_PERMISSIONS.ANALYTICS_VIEW],
  REPORTS: [REAL_PERMISSIONS.ANALYTICS_REPORT],

  // Project Management
  PROJECT_MANAGEMENT: [REAL_PERMISSIONS.PROJECTS_VIEW, REAL_PERMISSIONS.PROJECTS_LIST],
  PROJECT_CREATE: [REAL_PERMISSIONS.PROJECTS_CREATE],
  PROJECT_EDIT: [REAL_PERMISSIONS.PROJECTS_UPDATE],
  PROJECT_DELETE: [REAL_PERMISSIONS.PROJECTS_DELETE],
  PROJECT_TEAM_MANAGE: [REAL_PERMISSIONS.PROJECTS_MANAGE_TEAM],
  PROJECT_MILESTONES_MANAGE: [REAL_PERMISSIONS.PROJECTS_MANAGE_MILESTONES],

  // Indicator Management
  INDICATOR_MANAGEMENT: [REAL_PERMISSIONS.INDICATORS_VIEW, REAL_PERMISSIONS.INDICATORS_LIST],
  INDICATOR_CREATE: [REAL_PERMISSIONS.INDICATORS_CREATE],
  INDICATOR_EDIT: [REAL_PERMISSIONS.INDICATORS_UPDATE],
  INDICATOR_DELETE: [REAL_PERMISSIONS.INDICATORS_DELETE],
  INDICATOR_APPROVE: [REAL_PERMISSIONS.INDICATORS_APPROVE],
  INDICATOR_SUBMIT_DATA: [REAL_PERMISSIONS.INDICATORS_SUBMIT_DATA],

  // Outlet Management
  OUTLET_MANAGEMENT: [REAL_PERMISSIONS.OUTLETS_VIEW, REAL_PERMISSIONS.OUTLETS_LIST],
  OUTLET_CREATE: [REAL_PERMISSIONS.OUTLETS_CREATE],
  OUTLET_EDIT: [REAL_PERMISSIONS.OUTLETS_UPDATE],
  OUTLET_DELETE: [REAL_PERMISSIONS.OUTLETS_DELETE],

  // System Settings
  SYSTEM_SETTINGS: [REAL_PERMISSIONS.SYSTEM_MANAGE],
  SYSTEM_CONFIG: [REAL_PERMISSIONS.SYSTEM_CONFIG],
} as const;

// Permission checking utility
export function hasAnyPermission(userPermissions: string[], requiredPermissions: string[]): boolean {
  return requiredPermissions.some(permission => userPermissions.includes(permission));
}

export function hasAllPermissions(userPermissions: string[], requiredPermissions: string[]): boolean {
  return requiredPermissions.every(permission => userPermissions.includes(permission));
}

// Get user permissions from User Service role data
export function extractUserPermissions(user: any): string[] {
  // Handle case where user data is not fully loaded yet
  if (!user) {
    console.log('[PERMISSIONS] No user provided');
    return [];
  }

  // 1. Try to get permissions from user.role.permissions (New clean structure)
  if (user.role && Array.isArray(user.role.permissions)) {
    console.log('[PERMISSIONS] Using server-provided permissions from user.role.permissions:', user.role.permissions);
    return user.role.permissions;
  }

  // 2. Legacy: Try to get permissions from user.role.role_permissions (Old structure)
  if (user.role && Array.isArray(user.role.role_permissions)) {
    console.log('[PERMISSIONS] Using legacy permissions from user.role.role_permissions:', user.role.role_permissions);
    return user.role.role_permissions;
  }

  // 3. Legacy: Try to get permissions from user.permissions (Old Alternative location)
  if (Array.isArray(user.permissions)) {
    console.log('[PERMISSIONS] Using legacy permissions from user.permissions:', user.permissions);
    return user.permissions;
  }

  // 4. Fallback for legacy string roles (e.g. "ADMIN")
  if (typeof user.role === 'string') {
    console.warn('[PERMISSIONS] Legacy string role detected:', user.role);
    const role = user.role.toUpperCase();

    // Map legacy roles to permissions based on backend seed configuration
    const rolePermissionMap: Record<string, string[]> = {
      'SUPER_ADMIN': ['*'], // All permissions

      'ADMIN': [
        'system:manage', 'system:configure', 'system:monitor',
        'users:view', 'users:create', 'users:update', 'users:delete',
        'products:view', 'products:create', 'products:update', 'products:delete',
        'outlets:view', 'outlets:create', 'outlets:update', 'outlets:delete',
        'content:view', 'content:create', 'content:update', 'content:delete', 'content:publish',
        'events:view', 'events:create', 'events:update', 'events:delete',
        'newsletters:view', 'newsletters:create', 'newsletters:update', 'newsletters:delete',
        'surveys:view', 'surveys:create', 'surveys:update', 'surveys:delete',
        'media:view', 'media:upload', 'media:delete',
        'analytics:view', 'analytics:dashboard'
      ],

      'CONTENT_MANAGER': [
        'content:view', 'content:create', 'content:update', 'content:delete', 'content:publish',
        'events:view', 'events:create', 'events:update', 'events:delete',
        'newsletters:view', 'newsletters:create', 'newsletters:update', 'newsletters:delete',
        'surveys:view', 'surveys:create', 'surveys:update',
        'media:view', 'media:upload',
        'analytics:view'
      ],

      'PRODUCER': [
        'products:view', 'products:create', 'products:update', 'products:delete',
        'outlets:view', 'outlets:create', 'outlets:update',
        'media:view', 'media:upload'
      ],

      'ORGANIZER': [
        'events:view', 'events:create', 'events:update', 'events:delete',
        'content:view', 'content:create',
        'newsletters:view', 'newsletters:create'
      ],

      'ANALYST': [
        'analytics:view', 'analytics:dashboard',
        'users:view', 'products:view', 'content:view', 'events:view',
        'surveys:view', 'newsletters:view'
      ],

      'RESEARCHER': [
        'surveys:view', 'surveys:create', 'surveys:update', 'surveys:delete',
        'content:view', 'content:create',
        'analytics:view'
      ],

      'CONSUMER': [
        'products:view', 'outlets:view',
        'content:view', 'events:view'
      ],

      'OUTLET_MANAGER': [
        'outlets:view', 'outlets:update',
        'products:view'
      ],

      'USER': [
        'products:view', 'content:view', 'events:view'
      ],

      'FARMER': [
        'products:view', 'products:create', 'products:update',
        'outlets:view', 'outlets:create',
        'media:view', 'media:upload',
        'newsletters:view', 'newsletters:create', 'newsletters:update', 'newsletters:delete'
      ]
    };

    const permissions = rolePermissionMap[role] || ['products:view', 'content:view']; // Default fallback
    console.log('[PERMISSIONS] Using fallback permissions for role:', role, permissions);
    return permissions;
  }

  console.warn('[PERMISSIONS] No server permissions found for user:', user.email, 'role:', user.role);
  return [];
}

// Async function to fetch user permissions from User Service API
export async function fetchUserPermissions(userId: string): Promise<string[]> {
  try {
    // Dynamic import to avoid circular dependencies
    const { UserServiceAPI } = await import('./user-service-api');

    // Try to get permissions via current user endpoint first
    try {
      const permissions = await UserServiceAPI.getCurrentUserPermissions();
      if (permissions.length > 0) {
        console.log('[PERMISSIONS] Fetched current user permissions:', permissions);
        return permissions;
      }
    } catch (error) {
      console.warn('[PERMISSIONS] Current user permissions endpoint failed:', error);
    }

    // Fallback: Get user role and extract permissions
    const { permissions } = await UserServiceAPI.getUserRoleWithPermissions(userId);
    console.log('[PERMISSIONS] Fetched user role permissions for userId:', userId, permissions);
    return permissions;
  } catch (error) {
    console.error('[PERMISSIONS] Failed to fetch user permissions:', error);
    return [];
  }
}

// Critical permissions that should show warnings
export const CRITICAL_PERMISSIONS = [
  REAL_PERMISSIONS.USERS_DELETE,
  REAL_PERMISSIONS.ADMIN_USERS_DELETE,
  REAL_PERMISSIONS.ROLES_DELETE,
  REAL_PERMISSIONS.PERMISSIONS_DELETE,
  REAL_PERMISSIONS.SYSTEM_MANAGE,
  REAL_PERMISSIONS.ADMIN_USERS_MANAGE_PERMISSIONS,
  REAL_PERMISSIONS.ADMIN_USERS_MANAGE_ROLES,
] as const;

// Permission module icons for UI
export const PERMISSION_MODULE_ICONS = {
  users: 'Users',
  admin_users: 'UserCog',
  roles: 'Shield',
  permissions: 'Key',
  content: 'FileText',
  products: 'Package',
  events: 'Calendar',
  newsletters: 'Mail',
  surveys: 'PieChart',
  analytics: 'BarChart3',
  orders: 'ShoppingCart',
  outlets: 'MapPin',
  system: 'Settings',
  media: 'Image',
  messages: 'MessageCircle',
  notifications: 'Bell',
  search: 'Search',
  apiKeys: 'Key',
  cart: 'ShoppingCart',
  inventory: 'Package',
} as const;
