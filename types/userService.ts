// User Service Types and Enums

export enum UserRole {
  SUPER_ADMIN = 'Super Admin',
  ADMIN = 'Admin',
  CONTENT_MANAGER = 'Content Manager',
  PRODUCER = 'Producer',
  ORGANIZER = 'Organizer',
  ANALYST = 'Analyst',
  RESEARCHER = 'Researcher',
  CONSUMER = 'Consumer',
  OUTLET_MANAGER = 'Outlet Manager'
}

export enum UserStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  SUSPENDED = 'suspended',
  PENDING = 'pending'
}

// Role hierarchy with priorities
export const ROLE_HIERARCHY: Record<UserRole, number> = {
  [UserRole.SUPER_ADMIN]: 1000,
  [UserRole.ADMIN]: 900,
  [UserRole.CONTENT_MANAGER]: 800,
  [UserRole.PRODUCER]: 700,
  [UserRole.ORGANIZER]: 600,
  [UserRole.ANALYST]: 500,
  [UserRole.RESEARCHER]: 400,
  [UserRole.CONSUMER]: 300,
  [UserRole.OUTLET_MANAGER]: 200
};

export const ADMIN_ROLES = [UserRole.SUPER_ADMIN, UserRole.ADMIN];

// Permission categories
export enum PermissionCategory {
  SYSTEM = 'system',
  USERS = 'users',
  PRODUCTS = 'products',
  CONTENT = 'content',
  EVENTS = 'events',
  SURVEYS = 'surveys',
  NEWSLETTERS = 'newsletters',
  ANALYTICS = 'analytics',
  ORDERS = 'orders',
  MESSAGES = 'messages',
  MEDIA = 'media',
  SEARCH = 'search',
  OUTLETS = 'outlets',
  INVENTORY = 'inventory',
  CART = 'cart',
  NOTIFICATIONS = 'notifications'
}

// All system permissions
export const PERMISSIONS = {
  // System Permissions (Admin Only)
  SYSTEM_ADMIN: 'system:admin',
  SYSTEM_CONFIG: 'system:config',
  SYSTEM_MONITORING: 'system:monitoring',

  // User Management Permissions (Admin Only)
  USERS_VIEW: 'users:view',
  USERS_CREATE: 'users:create',
  USERS_UPDATE: 'users:update',
  USERS_DELETE: 'users:delete',
  USERS_MANAGE_ROLES: 'users:manage_roles',

  // Product Management Permissions
  PRODUCTS_VIEW: 'products:view',
  PRODUCTS_CREATE: 'products:create',
  PRODUCTS_UPDATE: 'products:update',
  PRODUCTS_DELETE: 'products:delete',
  PRODUCTS_MANAGE_VARIANTS: 'products:manage_variants',

  // Content Management Permissions
  CONTENT_VIEW: 'content:view',
  CONTENT_CREATE: 'content:create',
  CONTENT_UPDATE: 'content:update',
  CONTENT_DELETE: 'content:delete',
  CONTENT_PUBLISH: 'content:publish',
  CONTENT_MODERATE: 'content:moderate',

  // Event Management Permissions
  EVENTS_VIEW: 'events:view',
  EVENTS_CREATE: 'events:create',
  EVENTS_UPDATE: 'events:update',
  EVENTS_DELETE: 'events:delete',
  EVENTS_MANAGE: 'events:manage',
  EVENTS_REGISTER: 'events:register',

  // Survey System Permissions
  SURVEYS_VIEW: 'surveys:view',
  SURVEYS_CREATE: 'surveys:create',
  SURVEYS_UPDATE: 'surveys:update',
  SURVEYS_DELETE: 'surveys:delete',
  SURVEYS_RESPOND: 'surveys:respond',
  SURVEYS_ANALYZE: 'surveys:analyze',

  // Newsletter Permissions
  NEWSLETTERS_VIEW: 'newsletters:view',
  NEWSLETTERS_CREATE: 'newsletters:create',
  NEWSLETTERS_SEND: 'newsletters:send',
  NEWSLETTERS_MANAGE_SUBSCRIBERS: 'newsletters:manage_subscribers',
  NEWSLETTERS_ANALYTICS: 'newsletters:analytics',

  // Analytics Permissions
  ANALYTICS_VIEW: 'analytics:view',
  ANALYTICS_EXPORT: 'analytics:export',
  ANALYTICS_DASHBOARD: 'analytics:dashboard',
  ANALYTICS_REPORTS: 'analytics:reports',

  // E-commerce/Order Permissions
  ORDERS_VIEW: 'orders:view',
  ORDERS_CREATE: 'orders:create',
  ORDERS_UPDATE: 'orders:update',
  ORDERS_MANAGE: 'orders:manage',
  ORDERS_REFUND: 'orders:refund',
  CART_MANAGE: 'cart:manage',

  // Messaging Permissions
  MESSAGES_SEND: 'messages:send',
  MESSAGES_RECEIVE: 'messages:receive',
  MESSAGES_MODERATE: 'messages:moderate',
  NOTIFICATIONS_SEND: 'notifications:send',
  NOTIFICATIONS_MANAGE: 'notifications:manage',

  // Media Management Permissions
  MEDIA_UPLOAD: 'media:upload',
  MEDIA_MANAGE: 'media:manage',
  MEDIA_DELETE: 'media:delete',

  // Search Permissions
  SEARCH_BASIC: 'search:basic',
  SEARCH_ADVANCED: 'search:advanced',
  SEARCH_ADMIN: 'search:admin',

  // Outlet Management Permissions
  OUTLETS_VIEW: 'outlets:view',
  OUTLETS_CREATE: 'outlets:create',
  OUTLETS_UPDATE: 'outlets:update',
  OUTLETS_MANAGE: 'outlets:manage',
  INVENTORY_VIEW: 'inventory:view',
  INVENTORY_MANAGE: 'inventory:manage',
  INVENTORY_LOCAL: 'inventory:local'
} as const;

export type Permission = typeof PERMISSIONS[keyof typeof PERMISSIONS];

// User interface from User Service
export interface UserServiceUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  status: UserStatus;
  permissions: Permission[];
  createdAt: string;
  updatedAt: string;
  lastLoginAt?: string;
  profile?: {
    phone?: string;
    location?: string;
    bio?: string;
    avatar?: string;
  };
  activity?: {
    surveysCompleted: number;
    eventsAttended: number;
    contentCreated: number;
    ordersPlaced: number;
  };
}

// Role definition from User Service
export interface RoleDefinition {
  id: string;
  name: UserRole;
  priority: number;
  description: string;
  permissions: Permission[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// Permission definition from User Service
export interface PermissionDefinition {
  id: string;
  name: Permission;
  category: PermissionCategory;
  description: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// API request/response types
export interface CreateUserRequest {
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  status?: UserStatus;
  profile?: {
    phone?: string;
    location?: string;
    bio?: string;
  };
}

export interface UpdateUserRequest extends Partial<CreateUserRequest> {
  id: string;
}

export interface UserListResponse {
  users: UserServiceUser[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

export interface RoleListResponse {
  roles: RoleDefinition[];
  total: number;
}

export interface PermissionListResponse {
  permissions: PermissionDefinition[];
  total: number;
}

// Query parameters for user listing
export interface UserQueryParams {
  page?: number;
  limit?: number;
  role?: UserRole;
  status?: UserStatus;
  search?: string;
  sortBy?: 'createdAt' | 'updatedAt' | 'email' | 'lastName';
  sortOrder?: 'asc' | 'desc';
}

// Error response from User Service
export interface UserServiceError {
  error: string;
  message: string;
  statusCode: number;
  details?: any;
}

// Utility functions
export function getRolePriority(role: UserRole): number {
  return ROLE_HIERARCHY[role] || 0;
}

export function isAdminRole(role: UserRole): boolean {
  return ADMIN_ROLES.includes(role);
}

export function hasPermission(userPermissions: Permission[], requiredPermission: Permission): boolean {
  return userPermissions.includes(requiredPermission);
}

export function hasAnyPermission(userPermissions: Permission[], requiredPermissions: Permission[]): boolean {
  return requiredPermissions.some(permission => userPermissions.includes(permission));
}

export function hasAllPermissions(userPermissions: Permission[], requiredPermissions: Permission[]): boolean {
  return requiredPermissions.every(permission => userPermissions.includes(permission));
}

export function getPermissionsByCategory(permissions: Permission[], category: PermissionCategory): Permission[] {
  return permissions.filter(permission => permission.startsWith(`${category}:`));
}

// Role-permission matrix mapping (for reference)
export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  [UserRole.SUPER_ADMIN]: Object.values(PERMISSIONS), // All permissions
  
  [UserRole.ADMIN]: [
    // System (limited)
    PERMISSIONS.SYSTEM_CONFIG,
    PERMISSIONS.SYSTEM_MONITORING,
    // Users (full)
    PERMISSIONS.USERS_VIEW,
    PERMISSIONS.USERS_CREATE,
    PERMISSIONS.USERS_UPDATE,
    PERMISSIONS.USERS_DELETE,
    PERMISSIONS.USERS_MANAGE_ROLES,
    // Products (full)
    PERMISSIONS.PRODUCTS_VIEW,
    PERMISSIONS.PRODUCTS_CREATE,
    PERMISSIONS.PRODUCTS_UPDATE,
    PERMISSIONS.PRODUCTS_DELETE,
    PERMISSIONS.PRODUCTS_MANAGE_VARIANTS,
    // Content (full)
    PERMISSIONS.CONTENT_VIEW,
    PERMISSIONS.CONTENT_CREATE,
    PERMISSIONS.CONTENT_UPDATE,
    PERMISSIONS.CONTENT_DELETE,
    PERMISSIONS.CONTENT_PUBLISH,
    PERMISSIONS.CONTENT_MODERATE,
    // Events (full)
    PERMISSIONS.EVENTS_VIEW,
    PERMISSIONS.EVENTS_CREATE,
    PERMISSIONS.EVENTS_UPDATE,
    PERMISSIONS.EVENTS_DELETE,
    PERMISSIONS.EVENTS_MANAGE,
    PERMISSIONS.EVENTS_REGISTER,
    // Surveys (full)
    PERMISSIONS.SURVEYS_VIEW,
    PERMISSIONS.SURVEYS_CREATE,
    PERMISSIONS.SURVEYS_UPDATE,
    PERMISSIONS.SURVEYS_DELETE,
    PERMISSIONS.SURVEYS_RESPOND,
    PERMISSIONS.SURVEYS_ANALYZE,
    // Newsletters (full)
    PERMISSIONS.NEWSLETTERS_VIEW,
    PERMISSIONS.NEWSLETTERS_CREATE,
    PERMISSIONS.NEWSLETTERS_SEND,
    PERMISSIONS.NEWSLETTERS_MANAGE_SUBSCRIBERS,
    PERMISSIONS.NEWSLETTERS_ANALYTICS,
    // Analytics (full)
    PERMISSIONS.ANALYTICS_VIEW,
    PERMISSIONS.ANALYTICS_EXPORT,
    PERMISSIONS.ANALYTICS_DASHBOARD,
    PERMISSIONS.ANALYTICS_REPORTS,
    // Orders (full)
    PERMISSIONS.ORDERS_VIEW,
    PERMISSIONS.ORDERS_CREATE,
    PERMISSIONS.ORDERS_UPDATE,
    PERMISSIONS.ORDERS_MANAGE,
    PERMISSIONS.ORDERS_REFUND,
    PERMISSIONS.CART_MANAGE,
    // Messages (moderate)
    PERMISSIONS.MESSAGES_SEND,
    PERMISSIONS.MESSAGES_RECEIVE,
    PERMISSIONS.MESSAGES_MODERATE,
    PERMISSIONS.NOTIFICATIONS_SEND,
    PERMISSIONS.NOTIFICATIONS_MANAGE,
    // Media (full)
    PERMISSIONS.MEDIA_UPLOAD,
    PERMISSIONS.MEDIA_MANAGE,
    PERMISSIONS.MEDIA_DELETE,
    // Search (full)
    PERMISSIONS.SEARCH_BASIC,
    PERMISSIONS.SEARCH_ADVANCED,
    PERMISSIONS.SEARCH_ADMIN,
    // Outlets (full)
    PERMISSIONS.OUTLETS_VIEW,
    PERMISSIONS.OUTLETS_CREATE,
    PERMISSIONS.OUTLETS_UPDATE,
    PERMISSIONS.OUTLETS_MANAGE,
    PERMISSIONS.INVENTORY_VIEW,
    PERMISSIONS.INVENTORY_MANAGE,
    PERMISSIONS.INVENTORY_LOCAL
  ],
  
  [UserRole.CONTENT_MANAGER]: [
    PERMISSIONS.CONTENT_VIEW,
    PERMISSIONS.CONTENT_CREATE,
    PERMISSIONS.CONTENT_UPDATE,
    PERMISSIONS.CONTENT_PUBLISH,
    PERMISSIONS.CONTENT_MODERATE,
    PERMISSIONS.EVENTS_VIEW,
    PERMISSIONS.EVENTS_CREATE,
    PERMISSIONS.EVENTS_UPDATE,
    PERMISSIONS.EVENTS_MANAGE,
    PERMISSIONS.EVENTS_REGISTER,
    PERMISSIONS.NEWSLETTERS_VIEW,
    PERMISSIONS.NEWSLETTERS_CREATE,
    PERMISSIONS.MEDIA_UPLOAD,
    PERMISSIONS.MEDIA_MANAGE,
    PERMISSIONS.MESSAGES_SEND,
    PERMISSIONS.MESSAGES_RECEIVE,
    PERMISSIONS.SEARCH_BASIC,
    PERMISSIONS.SEARCH_ADVANCED,
    PERMISSIONS.ANALYTICS_VIEW
  ],
  
  [UserRole.PRODUCER]: [
    PERMISSIONS.PRODUCTS_VIEW,
    PERMISSIONS.PRODUCTS_CREATE,
    PERMISSIONS.PRODUCTS_UPDATE,
    PERMISSIONS.PRODUCTS_MANAGE_VARIANTS,
    PERMISSIONS.CONTENT_VIEW,
    PERMISSIONS.CONTENT_CREATE,
    PERMISSIONS.CONTENT_UPDATE,
    PERMISSIONS.CONTENT_PUBLISH,
    PERMISSIONS.ANALYTICS_VIEW,
    PERMISSIONS.ANALYTICS_DASHBOARD,
    PERMISSIONS.ANALYTICS_REPORTS,
    PERMISSIONS.ORDERS_VIEW,
    PERMISSIONS.ORDERS_CREATE,
    PERMISSIONS.CART_MANAGE,
    PERMISSIONS.MEDIA_UPLOAD,
    PERMISSIONS.MEDIA_MANAGE,
    PERMISSIONS.MESSAGES_SEND,
    PERMISSIONS.MESSAGES_RECEIVE,
    PERMISSIONS.SEARCH_BASIC,
    PERMISSIONS.SEARCH_ADVANCED,
    PERMISSIONS.SURVEYS_VIEW,
    PERMISSIONS.SURVEYS_RESPOND,
    PERMISSIONS.EVENTS_VIEW,
    PERMISSIONS.EVENTS_REGISTER,
    PERMISSIONS.OUTLETS_VIEW,
    PERMISSIONS.INVENTORY_VIEW
  ],
  
  [UserRole.ORGANIZER]: [
    PERMISSIONS.EVENTS_VIEW,
    PERMISSIONS.EVENTS_CREATE,
    PERMISSIONS.EVENTS_UPDATE,
    PERMISSIONS.EVENTS_MANAGE,
    PERMISSIONS.EVENTS_REGISTER,
    PERMISSIONS.NEWSLETTERS_VIEW,
    PERMISSIONS.NEWSLETTERS_CREATE,
    PERMISSIONS.NEWSLETTERS_SEND,
    PERMISSIONS.NEWSLETTERS_MANAGE_SUBSCRIBERS,
    PERMISSIONS.CONTENT_VIEW,
    PERMISSIONS.CONTENT_CREATE,
    PERMISSIONS.CONTENT_UPDATE,
    PERMISSIONS.ANALYTICS_VIEW,
    PERMISSIONS.MEDIA_UPLOAD,
    PERMISSIONS.MEDIA_MANAGE,
    PERMISSIONS.MESSAGES_SEND,
    PERMISSIONS.MESSAGES_RECEIVE,
    PERMISSIONS.SEARCH_BASIC,
    PERMISSIONS.SEARCH_ADVANCED,
    PERMISSIONS.SURVEYS_VIEW,
    PERMISSIONS.SURVEYS_RESPOND
  ],
  
  [UserRole.ANALYST]: [
    PERMISSIONS.ANALYTICS_VIEW,
    PERMISSIONS.ANALYTICS_EXPORT,
    PERMISSIONS.ANALYTICS_DASHBOARD,
    PERMISSIONS.ANALYTICS_REPORTS,
    PERMISSIONS.SURVEYS_VIEW,
    PERMISSIONS.SURVEYS_CREATE,
    PERMISSIONS.SURVEYS_UPDATE,
    PERMISSIONS.SURVEYS_ANALYZE,
    PERMISSIONS.SURVEYS_RESPOND,
    PERMISSIONS.NEWSLETTERS_ANALYTICS,
    PERMISSIONS.CONTENT_VIEW,
    PERMISSIONS.ORDERS_VIEW,
    PERMISSIONS.SEARCH_BASIC,
    PERMISSIONS.SEARCH_ADVANCED,
    PERMISSIONS.MESSAGES_SEND,
    PERMISSIONS.MESSAGES_RECEIVE,
    PERMISSIONS.EVENTS_VIEW,
    PERMISSIONS.EVENTS_REGISTER,
    PERMISSIONS.PRODUCTS_VIEW
  ],
  
  [UserRole.RESEARCHER]: [
    PERMISSIONS.SURVEYS_VIEW,
    PERMISSIONS.SURVEYS_CREATE,
    PERMISSIONS.SURVEYS_UPDATE,
    PERMISSIONS.SURVEYS_RESPOND,
    PERMISSIONS.SURVEYS_ANALYZE,
    PERMISSIONS.ANALYTICS_VIEW,
    PERMISSIONS.ANALYTICS_REPORTS,
    PERMISSIONS.CONTENT_VIEW,
    PERMISSIONS.CONTENT_CREATE,
    PERMISSIONS.CONTENT_UPDATE,
    PERMISSIONS.MEDIA_UPLOAD,
    PERMISSIONS.SEARCH_BASIC,
    PERMISSIONS.SEARCH_ADVANCED,
    PERMISSIONS.MESSAGES_SEND,
    PERMISSIONS.MESSAGES_RECEIVE,
    PERMISSIONS.EVENTS_VIEW,
    PERMISSIONS.EVENTS_REGISTER,
    PERMISSIONS.PRODUCTS_VIEW,
    PERMISSIONS.NEWSLETTERS_VIEW
  ],
  
  [UserRole.CONSUMER]: [
    PERMISSIONS.PRODUCTS_VIEW,
    PERMISSIONS.CONTENT_VIEW,
    PERMISSIONS.EVENTS_VIEW,
    PERMISSIONS.EVENTS_REGISTER,
    PERMISSIONS.SURVEYS_VIEW,
    PERMISSIONS.SURVEYS_RESPOND,
    PERMISSIONS.NEWSLETTERS_VIEW,
    PERMISSIONS.ORDERS_VIEW,
    PERMISSIONS.ORDERS_CREATE,
    PERMISSIONS.CART_MANAGE,
    PERMISSIONS.MEDIA_UPLOAD,
    PERMISSIONS.MESSAGES_SEND,
    PERMISSIONS.MESSAGES_RECEIVE,
    PERMISSIONS.SEARCH_BASIC,
    PERMISSIONS.OUTLETS_VIEW
  ],
  
  [UserRole.OUTLET_MANAGER]: [
    PERMISSIONS.OUTLETS_VIEW,
    PERMISSIONS.OUTLETS_CREATE,
    PERMISSIONS.OUTLETS_UPDATE,
    PERMISSIONS.OUTLETS_MANAGE,
    PERMISSIONS.INVENTORY_VIEW,
    PERMISSIONS.INVENTORY_MANAGE,
    PERMISSIONS.INVENTORY_LOCAL,
    PERMISSIONS.PRODUCTS_VIEW,
    PERMISSIONS.ORDERS_VIEW,
    PERMISSIONS.ORDERS_CREATE,
    PERMISSIONS.ORDERS_UPDATE,
    PERMISSIONS.CART_MANAGE,
    PERMISSIONS.ANALYTICS_VIEW,
    PERMISSIONS.CONTENT_VIEW,
    PERMISSIONS.MESSAGES_SEND,
    PERMISSIONS.MESSAGES_RECEIVE,
    PERMISSIONS.SEARCH_BASIC,
    PERMISSIONS.EVENTS_VIEW,
    PERMISSIONS.EVENTS_REGISTER,
    PERMISSIONS.SURVEYS_VIEW,
    PERMISSIONS.SURVEYS_RESPOND,
    PERMISSIONS.NEWSLETTERS_VIEW
  ]
};