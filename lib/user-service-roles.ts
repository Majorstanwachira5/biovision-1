// User Service Roles and Permissions Configuration
// Based on actual User Service API data

export interface Permission {
  id: string;
  name: string;
  description: string;
  module: string;
  action: string;
}

export interface Role {
  id: string;
  title: string;
  description: string;
  is_client_role: boolean;
  permissions: string[];
}

// Real roles from your User Service
export const USER_SERVICE_ROLES: Role[] = [
  {
    id: "super_admin",
    title: "Super Admin",
    is_client_role: false,
    description: "System-level administrator with unrestricted access to all system and client resources",
    permissions: [
      "users:view", "users:list", "users:update", "users:delete",
      "roles:view", "roles:list",
      "permissions:view", "permissions:list",
      "products:view", "products:list", "products:update", "products:delete", "products:manage_variants",
      "events:list", "events:view", "events:update", "events:delete", "events:manage",
      "admin_users:list", "admin_users:view", "admin_users:update", "admin_users:delete", "admin_users:manage_roles",
      "system:manage", "system:config", "system:monitoring",
      "content:list", "content:view", "content:update", "content:delete", "content:publish", "content:moderate",
      "surveys:list", "surveys:view", "surveys:update", "surveys:delete", "surveys:analyze",
      "newsletters:list", "newsletters:view", "newsletters:update", "newsletters:delete",
      "newsletters:send", "newsletters:manage_subscribers", "newsletters:analytics",
      "analytics:view", "analytics:export", "analytics:dashboard", "analytics:report",
      "orders:list", "orders:view", "orders:update", "orders:delete", "orders:manage", "orders:refunds",
      "messages:moderate", "notifications:send", "notifications:manage",
      "media:list", "media:view", "media:update", "media:delete", "media:manage",
      "search:basic", "search:advanced", "search:admin",
      "outlets:list", "outlets:view", "outlets:update", "outlets:delete", "outlets:manage"
    ]
  },
  {
    id: "admin",
    title: "Admin",
    is_client_role: false,
    description: "Administrator with full management control over all platform operations except core system configuration",
    permissions: [
      "users:view", "users:list", "users:update",
      "roles:view", "roles:list",
      "permissions:view", "permissions:list",
      "products:view", "products:list", "products:update", "products:delete", "products:manage_variants",
      "events:list", "events:view", "events:update", "events:delete", "events:manage",
      "content:list", "content:view", "content:update", "content:delete", "content:publish",
      "surveys:list", "surveys:view", "surveys:update", "surveys:analyze",
      "newsletters:list", "newsletters:view", "newsletters:update", "newsletters:send", "newsletters:analytics",
      "analytics:view", "analytics:dashboard", "analytics:report",
      "orders:list", "orders:view", "orders:update", "orders:manage",
      "media:list", "media:view", "media:update",
      "outlets:list", "outlets:view", "outlets:update"
    ]
  },
  {
    id: "admin_2",
    title: "Admin_2",
    is_client_role: false,
    description: "Platform administrator with broad access to management functions and user oversight",
    permissions: [
      "users:view", "users:list", "users:update", "users:delete",
      "roles:view", "roles:list",
      "permissions:view", "permissions:list",
      "products:view", "products:list", "products:update", "products:delete", "products:manage_variants",
      "events:list", "events:view", "events:update", "events:delete", "events:manage",
      "admin_users:list", "admin_users:view", "admin_users:update", "admin_users:delete", "admin_users:manage_roles",
      "system:manage", "system:config", "system:monitoring",
      "content:list", "content:view", "content:update", "content:delete", "content:publish", "content:moderate",
      "surveys:list", "surveys:view", "surveys:update", "surveys:delete", "surveys:analyze",
      "newsletters:list", "newsletters:view", "newsletters:update", "newsletters:delete", "newsletters:send",
      "newsletters:manage_subscribers", "newsletters:analytics",
      "analytics:view", "analytics:export", "analytics:dashboard", "analytics:report",
      "orders:list", "orders:view", "orders:update", "orders:delete", "orders:manage", "orders:refunds",
      "messages:moderate", "notifications:send", "notifications:manage",
      "media:list", "media:view", "media:update", "media:delete", "media:manage",
      "search:basic", "search:advanced", "search:admin",
      "outlets:list", "outlets:view", "outlets:update", "outlets:delete", "outlets:manage"
    ]
  },
  {
    id: "super_admin_2",
    title: "Super Admin 2",
    is_client_role: false,
    description: "System super administrator with full access to all features, analytics, and administrative functions including configuration and monitoring",
    permissions: [
      "users:*", "roles:*", "permissions:*", "products:*", "events:*", "admin_users:*",
      "system:*", "content:*", "surveys:*", "newsletters:*",
      "analytics:*", "orders:*", "messages:*", "notifications:*", "media:*", "search:*", "outlets:*"
    ]
  },
  {
    id: "organizer",
    title: "Organizer",
    is_client_role: false,
    description: "Event and community organizer with permissions to manage events, newsletters, and community-related content",
    permissions: [
      "events:list", "events:view", "events:update", "events:manage",
      "content:list", "content:view", "content:publish",
      "newsletters:list", "newsletters:view", "newsletters:update", "newsletters:send",
      "surveys:list", "surveys:view", "surveys:analyze",
      "analytics:view"
    ]
  },
  {
    id: "outlet_manager",
    title: "Outlet Manager",
    is_client_role: false,
    description: "Retail outlet manager with access to manage outlet inventory, product listings, and local analytics",
    permissions: [
      "outlets:list", "outlets:view", "outlets:update", "outlets:manage",
      "products:list", "products:view", "products:update", "products:manage_variants",
      "orders:list", "orders:view", "orders:update",
      "analytics:view", "analytics:dashboard"
    ]
  },
  {
    id: "analyst",
    title: "Analyst",
    is_client_role: false,
    description: "Data analyst with analytics, reporting, and survey review capabilities",
    permissions: [
      "analytics:view", "analytics:export", "analytics:report",
      "surveys:list", "surveys:view", "surveys:analyze",
      "newsletters:list", "newsletters:analytics",
      "content:view"
    ]
  },
  {
    id: "content_manager",
    title: "Content Manager",
    is_client_role: true,
    description: "Responsible for creating, editing, publishing, and managing platform content and related media assets",
    permissions: [
      "content:list", "content:view", "content:create", "content:update", "content:delete", "content:publish",
      "media:list", "media:view", "media:update", "media:delete",
      "newsletters:list", "newsletters:view", "newsletters:create", "newsletters:update",
      "analytics:view"
    ]
  },
  {
    id: "producer",
    title: "Producer",
    is_client_role: true,
    description: "Agricultural producer with access to create and manage product listings, content publishing, and data analytics",
    permissions: [
      "products:list", "products:view", "products:create", "products:update", "products:manage_variants",
      "content:view", "content:create",
      "analytics:view"
    ]
  },
  {
    id: "consumer",
    title: "Consumer",
    is_client_role: true,
    description: "Platform consumer with permissions to browse, view products, access content, and subscribe to newsletters",
    permissions: [
      "products:list", "products:view",
      "content:list", "content:view",
      "newsletters:list", "newsletters:view",
      "surveys:view"
    ]
  },
  {
    id: "researcher",
    title: "Researcher",
    is_client_role: true,
    description: "Research specialist with access to surveys, analytics, and content review for insights and reporting",
    permissions: [
      "surveys:list", "surveys:view", "surveys:analyze",
      "analytics:view", "analytics:export",
      "content:list", "content:view"
    ]
  }
];

// Permission modules for better organization
export const PERMISSION_MODULES = [
  {
    id: "users",
    name: "User Management",
    description: "Manage user accounts and profiles",
    icon: "👥",
    permissions: ["users:view", "users:list", "users:update", "users:delete", "users:create"]
  },
  {
    id: "roles",
    name: "Role Management",
    description: "Manage user roles and access levels",
    icon: "🔐",
    permissions: ["roles:view", "roles:list", "roles:create", "roles:update", "roles:delete"]
  },
  {
    id: "permissions",
    name: "Permission Management",
    description: "Manage system permissions",
    icon: "🔑",
    permissions: ["permissions:view", "permissions:list", "permissions:assign"]
  },
  {
    id: "products",
    name: "Product Management",
    description: "Manage product catalog and variants",
    icon: "📦",
    permissions: ["products:view", "products:list", "products:create", "products:update", "products:delete", "products:manage_variants"]
  },
  {
    id: "events",
    name: "Event Management",
    description: "Manage events and activities",
    icon: "📅",
    permissions: ["events:list", "events:view", "events:create", "events:update", "events:delete", "events:manage"]
  },
  {
    id: "content",
    name: "Content Management",
    description: "Manage platform content and publishing",
    icon: "📝",
    permissions: ["content:list", "content:view", "content:create", "content:update", "content:delete", "content:publish", "content:moderate"]
  },
  {
    id: "surveys",
    name: "Survey Management",
    description: "Manage surveys and analysis",
    icon: "📊",
    permissions: ["surveys:list", "surveys:view", "surveys:create", "surveys:update", "surveys:delete", "surveys:analyze"]
  },
  {
    id: "newsletters",
    name: "Newsletter Management",
    description: "Manage newsletters and subscribers",
    icon: "📧",
    permissions: ["newsletters:list", "newsletters:view", "newsletters:create", "newsletters:update", "newsletters:delete", "newsletters:send", "newsletters:manage_subscribers", "newsletters:analytics"]
  },
  {
    id: "analytics",
    name: "Analytics & Reporting",
    description: "Access analytics and generate reports",
    icon: "📈",
    permissions: ["analytics:view", "analytics:export", "analytics:dashboard", "analytics:report"]
  },
  {
    id: "orders",
    name: "Order Management",
    description: "Manage orders and transactions",
    icon: "🛒",
    permissions: ["orders:list", "orders:view", "orders:create", "orders:update", "orders:delete", "orders:manage", "orders:refunds"]
  },
  {
    id: "media",
    name: "Media Management",
    description: "Manage media files and assets",
    icon: "🖼️",
    permissions: ["media:list", "media:view", "media:create", "media:update", "media:delete", "media:manage"]
  },
  {
    id: "outlets",
    name: "Outlet Management",
    description: "Manage retail outlets and locations",
    icon: "🏪",
    permissions: ["outlets:list", "outlets:view", "outlets:create", "outlets:update", "outlets:delete", "outlets:manage"]
  },
  {
    id: "system",
    name: "System Administration",
    description: "System configuration and monitoring",
    icon: "⚙️",
    permissions: ["system:manage", "system:config", "system:monitoring"]
  }
];

// Helper functions
export const getRoleById = (roleId: string): Role | undefined => {
  return USER_SERVICE_ROLES.find(role => role.id === roleId || role.title === roleId);
};

export const getRolePermissions = (roleId: string): string[] => {
  const role = getRoleById(roleId);
  return role ? role.permissions : [];
};

export const hasPermission = (roleId: string, permission: string): boolean => {
  const permissions = getRolePermissions(roleId);
  return permissions.includes(permission) || permissions.some(p => p.endsWith(':*'));
};

export const getPermissionCount = (roleId: string): number => {
  return getRolePermissions(roleId).length;
};

export const isAdminRole = (roleId: string): boolean => {
  const role = getRoleById(roleId);
  return role ? !role.is_client_role : false;
};

export const isClientRole = (roleId: string): boolean => {
  const role = getRoleById(roleId);
  return role ? role.is_client_role : false;
};

export const getPermissionsByModule = (module: string): string[] => {
  const moduleInfo = PERMISSION_MODULES.find(m => m.id === module);
  return moduleInfo ? moduleInfo.permissions : [];
};

export const getAllPermissions = (): string[] => {
  const allPermissions = new Set<string>();
  USER_SERVICE_ROLES.forEach(role => {
    role.permissions.forEach(permission => {
      if (!permission.endsWith(':*')) {
        allPermissions.add(permission);
      }
    });
  });
  return Array.from(allPermissions).sort();
};