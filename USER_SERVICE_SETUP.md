# User Service Integration Setup Guide

## Overview

The admin dashboard now integrates with your User Service API (http://139.59.165.92:3010/api/userservice/v1) to provide real-time user management with role-based access control (RBAC).

## Environment Setup

### 1. Add Environment Variables

Add the following to your `.env.local` file:

```bash
# User Service Configuration
USER_SERVICE_BASE_URL=http://139.59.165.92:3010/api/userservice/v1
USER_SERVICE_API_KEY=GoIKIens0dvNZeO4BytW1yjBiX9Z9K5e4Jag8SYqtA9uTVrr4YR/U7o/+IlsttifMbqfeZcdqvKWmPaksdxwPQ==
USER_SERVICE_AUTH_HEADER=x-api-key
```

**Note**: The API key is stored server-side only and never exposed to the client browser for security.

### 2. Restart Development Server

After adding environment variables:

```bash
npm run dev
```

## Features

### 🔐 **Role-Based Access Control**
- **9 distinct user roles** with priority-based hierarchy:
  - Super Admin (1000) - Full system access
  - Admin (900) - Platform management
  - Content Manager (800) - Content oversight
  - Producer (700) - Product creation
  - Organizer (600) - Event management
  - Analyst (500) - Analytics access
  - Researcher (400) - Survey specialization
  - Consumer (300) - Basic platform access
  - Outlet Manager (200) - Inventory management

### 📊 **Granular Permissions System**
- **67 permissions** across **11 modules**:
  - System, Users, Products, Content, Events
  - Surveys, Newsletters, Analytics, Orders
  - Messages, Media, Search, Outlets, Inventory

### 🏗️ **Robust Architecture**
- **Server-side proxy** (`/api/user-service`) keeps API keys secure
- **Automatic fallback** to seed data if User Service is unavailable
- **Real-time error handling** with retry mechanisms
- **Pagination, filtering, and search** capabilities

## User Management Features

### ✅ **User Operations**
- **View** paginated user list with real-time data
- **Search** by name, email, or location
- **Filter** by role and status
- **Create** new users with role assignment
- **Update** user information and roles
- **Delete** users with confirmation
- **Bulk actions** for multiple user management

### ✅ **Role Management**
- **Role hierarchy** with priority-based permissions
- **Permission validation** for secure operations
- **Role switching** with immediate effect
- **Permission matrix** display and management

### ✅ **Status Management**
- **Active** - Full platform access
- **Inactive** - Limited access
- **Suspended** - Blocked access
- **Pending** - Awaiting approval

## API Integration

### Server-Side Endpoints

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/user-service?operation=users` | Get paginated users |
| GET | `/api/user-service?operation=roles` | Get all roles |
| GET | `/api/user-service?operation=permissions` | Get all permissions |
| GET | `/api/user-service?operation=user&id={id}` | Get single user |
| POST | `/api/user-service?operation=create-user` | Create new user |
| PUT | `/api/user-service?operation=update-user` | Update existing user |
| DELETE | `/api/user-service?id={id}` | Delete user |

### Query Parameters

```typescript
interface UserQueryParams {
  page?: number;           // Page number (default: 1)
  limit?: number;          // Items per page (default: 20)
  role?: UserRole;         // Filter by role
  status?: UserStatus;     // Filter by status
  search?: string;         // Search in name, email, location
  sortBy?: string;         // Sort field (createdAt, email, lastName)
  sortOrder?: 'asc' | 'desc'; // Sort direction (default: desc)
}
```

## Fallback System

If the User Service is unavailable, the system automatically:

1. **Shows a warning message** to indicate fallback mode
2. **Uses seed data** for demonstration purposes
3. **Maintains full functionality** for testing
4. **Automatically retries** when service becomes available

## Security Features

### 🛡️ **Server-Side Security**
- API key stored in environment variables only
- No client-side exposure of sensitive credentials
- Request timeout protection (10 seconds)
- Error handling without exposing internal details

### 🔒 **RBAC Implementation**
- Role hierarchy validation
- Permission-based UI controls
- Secure role assignment
- Action authorization checks

## Permission System

### System Permissions (Admin Only)
```typescript
SYSTEM_ADMIN = 'system:admin'
SYSTEM_CONFIG = 'system:config'  
SYSTEM_MONITORING = 'system:monitoring'
```

### User Management (Admin Only)
```typescript
USERS_VIEW = 'users:view'
USERS_CREATE = 'users:create'
USERS_UPDATE = 'users:update'
USERS_DELETE = 'users:delete'
USERS_MANAGE_ROLES = 'users:manage_roles'
```

### Content & Products
```typescript
CONTENT_* = 'content:{view,create,update,delete,publish,moderate}'
PRODUCTS_* = 'products:{view,create,update,delete,manage_variants}'
```

*[Full permission list available in `/types/userService.ts`]*

## Usage Examples

### Check User Permissions
```typescript
import { hasPermission, PERMISSIONS } from '@/types/userService';

// Check if user can create products
const canCreateProducts = hasPermission(
  user.permissions, 
  PERMISSIONS.PRODUCTS_CREATE
);
```

### Role-Based UI Rendering
```typescript
import { isAdminRole, UserRole } from '@/types/userService';

// Show admin-only features
{isAdminRole(user.role) && (
  <AdminOnlyComponent />
)}

// Role-specific content
{user.role === UserRole.CONTENT_MANAGER && (
  <ContentManagementTools />
)}
```

### API Usage
```typescript
import { UserService } from '@/lib/api/userService';

// Get users with filtering
const { data, error, usingFallback } = await UserService.getUsers({
  page: 1,
  limit: 20,
  role: UserRole.ADMIN,
  status: UserStatus.ACTIVE,
  search: 'john'
});

// Create new user
const { data: newUser, error } = await UserService.createUser({
  email: 'user@example.com',
  firstName: 'John',
  lastName: 'Doe',  
  role: UserRole.CONSUMER,
  status: UserStatus.ACTIVE
});
```

## Troubleshooting

### Common Issues

1. **"User Service unavailable"**
   - Check environment variables are set correctly
   - Verify API key is valid
   - Ensure User Service endpoint is accessible
   - Check network connectivity

2. **"403 Forbidden" errors**
   - Verify API key is correct
   - Check `USER_SERVICE_AUTH_HEADER` setting
   - Confirm API key has required permissions

3. **Slow loading**
   - Check User Service response times
   - Verify network latency
   - Consider adjusting timeout settings

### Debug Mode

Enable debug logging by checking browser console and server logs for detailed User Service request/response information.

## Next Steps

1. **Test the integration** with your User Service
2. **Verify role permissions** match your requirements
3. **Customize permission matrix** if needed
4. **Add custom user fields** if required
5. **Implement audit logging** for user actions

The system is now ready to provide full user management with real-time data from your User Service API!