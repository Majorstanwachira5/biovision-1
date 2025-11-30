# BioVision CRM Service - Integration Guide

## Overview

The BioVision CRM service is the admin panel for managing the BioVision platform. It integrates with the unified backend API to provide comprehensive management capabilities.

**Last Updated**: 2025-11-30
**Status**: ✅ Ready for Integration Testing

## Architecture

```
┌─────────────────────────────────────────┐
│   CRM Frontend (Next.js on port 3001)  │
│   - Admin Dashboard                     │
│   - User Management                     │
│   - Content Management                  │
│   - Product Management                  │
│   - Analytics & Reports                 │
└──────────────┬──────────────────────────┘
               │ HTTP/REST
               │ Bearer Token (JWT)
               ▼
┌─────────────────────────────────────────┐
│   Unified Backend (NestJS on port 3000)│
│   - All API Endpoints                   │
│   - Swagger Documentation               │
│   - Authentication & Authorization      │
│   - Business Logic                      │
└─────────────────────────────────────────┘
```

## Quick Start

### Prerequisites
- Node.js 18+
- Unified backend running on port 3000
- Admin user account created

### Setup (3 minutes)

**1. Start Unified Backend** (if not already running)
```bash
cd backend/unified-app
npm install
npx prisma migrate deploy
npm run start:dev
```
✅ Backend: http://localhost:3000
📚 Swagger: http://localhost:3000/api-docs

**2. Start CRM Frontend**
```bash
cd frontend/crm-service
npm install
npm run dev
```
✅ CRM: http://localhost:3001

### First Time Setup
```bash
# Copy environment configuration
cp .env.example .env.local

# Install dependencies
npm install

# Start development server
npm run dev
```

## Configuration

### Environment Variables

Create `.env.local` in `frontend/crm-service/`:

```env
# Backend API
NEXT_PUBLIC_API_URL=http://localhost:3000

# Application
NEXT_PUBLIC_APP_NAME=Biovision Africa Trust - CRM
NEXT_PUBLIC_APP_DESCRIPTION=Admin panel and CRM for Biovision platform

# Server Port
PORT=3001
```

### Key Differences from Public Web Service

| Feature | Web Service (port 8080) | CRM Service (port 3001) |
|---------|-------------------------|--------------------------|
| **Purpose** | Public-facing website | Admin panel |
| **Authentication** | Optional for browsing | Required for all access |
| **Permissions** | Public content only | Full RBAC implementation |
| **Features** | Browse, search, view | Create, edit, delete, manage |
| **API Usage** | Read-mostly | Full CRUD operations |

## API Integration

### Pre-configured Services

The CRM already includes comprehensive API integration:

**1. Unified API Service** (`lib/services/unifiedApiService.ts`)
- ✅ Type-safe API methods
- ✅ All CRUD operations
- ✅ Automatic authentication
- ✅ Error handling

**2. API Configuration** (`lib/api-config.ts`)
- ✅ Centralized endpoint definitions
- ✅ Authentication helpers
- ✅ Permission checking

### Using the API Services

```typescript
// Import the unified API
import { unifiedApi } from '@/lib/services/unifiedApiService';

// Users
const users = await unifiedApi.users.getAll({ page: 1, limit: 10 });
const user = await unifiedApi.users.getById(userId);
await unifiedApi.users.create({ email, password, firstName, lastName });
await unifiedApi.users.update(userId, { firstName: 'New Name' });
await unifiedApi.users.delete(userId);

// Products
const products = await unifiedApi.products.getAll({ status: 'active' });
await unifiedApi.products.create({ name, description, price, stock });
await unifiedApi.products.update(productId, { price: newPrice });
await unifiedApi.products.delete(productId);

// Content
const content = await unifiedApi.content.getAll({ type: 'blog', status: 'published' });
await unifiedApi.content.create({ title, slug, type, body });
await unifiedApi.content.update(contentId, { body: newContent });
await unifiedApi.content.delete(contentId);

// Events
const events = await unifiedApi.events.getAll();
await unifiedApi.events.create({ title, description, startDate, location });

// Media Upload
const file = event.target.files[0];
const result = await unifiedApi.media.upload(file, 'products');
console.log('Uploaded:', result.data.url);

// Stats
const stats = await unifiedApi.stats.getStats();
console.log('Total users:', stats.data.totalUsers);
```

### Authentication

```typescript
import { authService } from '@/lib/api-config';

// Login
const result = await authService.login(email, password);
if (result.success) {
  // Token is automatically stored
  console.log('Logged in:', result.user);
  router.push('/admin/dashboard');
}

// Check authentication
if (!authService.isAuthenticated()) {
  router.push('/auth/signin');
}

// Get current user
const user = authService.getCurrentUser();

// Check permissions
if (authService.hasPermission('users:create')) {
  // Show create user button
}

// Multiple permissions
if (authService.hasAllPermissions(['users:read', 'users:update'])) {
  // Allow edit
}

// Logout
await authService.logout();
```

## Available Admin Features

### Dashboard
- ✅ Key metrics and statistics
- ✅ Recent activity
- ✅ Charts and visualizations
- ✅ Quick actions

### User Management
- ✅ List all users
- ✅ Create/Edit/Delete users
- ✅ Role assignment
- ✅ Permission management
- ✅ User activity logs

### Content Management
- ✅ Create/Edit articles
- ✅ Manage blog posts
- ✅ News management
- ✅ Content categorization
- ✅ Publish/Unpublish
- ✅ Comments moderation

### Product Management
- ✅ Product CRUD operations
- ✅ Multiple images per product
- ✅ Category management
- ✅ Outlet availability
- ✅ Stock management
- ✅ Price management

### Outlet Management
- ✅ Create/Edit outlets
- ✅ Location management
- ✅ Product availability tracking
- ✅ Map integration
- ✅ Certification management

### Event Management
- ✅ Create/Edit events
- ✅ Event scheduling
- ✅ Location management
- ✅ Image uploads
- ✅ Status management

### Survey Management
- ✅ Create surveys
- ✅ Question builder
- ✅ Response tracking
- ✅ Results analysis
- ✅ Export capabilities

### Newsletter Management
- ✅ Create campaigns
- ✅ Subscriber management
- ✅ Email templates
- ✅ Send/Schedule newsletters

### Audit Logs
- ✅ View all system activities
- ✅ Filter by user/action/resource
- ✅ Date range filtering
- ✅ Export logs

### Settings
- ✅ Site configuration
- ✅ SMTP settings
- ✅ Social media links
- ✅ Feature toggles

## Permission System

The CRM uses Role-Based Access Control (RBAC):

### Permission Naming Convention
```
resource:action

Examples:
- users:read
- users:create
- users:update
- users:delete
- products:read
- products:create
- content:publish
- audit:read
```

### Protecting Components

```typescript
import { PermissionGuard } from '@/components/auth/PermissionGuard';

// Single permission
<PermissionGuard permission="users:create">
  <CreateUserButton />
</PermissionGuard>

// Multiple permissions (all required)
<PermissionGuard
  permissions={['products:read', 'products:update']}
  requireAll={true}
>
  <EditProductForm />
</PermissionGuard>

// Multiple permissions (any required)
<PermissionGuard
  permissions={['content:publish', 'content:create']}
  requireAll={false}
>
  <PublishButton />
</PermissionGuard>
```

### Protecting Pages

```typescript
import { AdminPageGuard } from '@/components/auth/AdminPageGuard';

export default function UsersPage() {
  return (
    <AdminPageGuard requiredPermissions={['users:read']}>
      <UsersManagement />
    </AdminPageGuard>
  );
}
```

## Component Structure

### Admin Components Location
All admin components are in `components/admin/`:

```
components/admin/
├── contentModalComp/       # Content management modals
├── dashboard/              # Dashboard widgets
├── forms/                  # Reusable form components
├── tables/                 # Data tables
└── ...
```

### Key Admin Pages

```
app/admin/
├── dashboard/              # Main dashboard
├── users/                  # User management
├── products/               # Product management
├── content/                # Content management
├── outlets/                # Outlet management
├── events/                 # Event management
├── surveys/                # Survey management
├── newsletters/            # Newsletter management
├── audit/                  # Audit logs
├── roles/                  # Role management
└── settings/               # Settings
```

## API Endpoints Reference

All endpoints are documented in Swagger: http://localhost:3000/api-docs

### Common Endpoints

```
Authentication
POST   /auth/login                    Login
POST   /auth/register                 Register
GET    /auth/profile                  Get current user

Users
GET    /users                         List users
GET    /users/:id                     Get user
POST   /users                         Create user
PATCH  /users/:id                     Update user
DELETE /users/:id                     Delete user

Products
GET    /products                      List products
GET    /products/:id                  Get product
POST   /products                      Create product
PATCH  /products/:id                  Update product
DELETE /products/:id                  Delete product

Content
GET    /content                       List content
GET    /content/:id                   Get content
POST   /content                       Create content
PATCH  /content/:id                   Update content
DELETE /content/:id                   Delete content

Events
GET    /events                        List events
POST   /events                        Create event
PATCH  /events/:id                    Update event
DELETE /events/:id                    Delete event

Media
POST   /media/upload                  Upload file
GET    /media                         List media
DELETE /media/:id                     Delete media

Stats
GET    /stats                         Get statistics

Audit
GET    /admin/audit-logs              Get audit logs

Roles
GET    /roles                         List roles
POST   /roles                         Create role
PATCH  /roles/:id                     Update role
GET    /roles/:id/permissions         Get role permissions
POST   /roles/:id/permissions         Set role permissions
```

## Testing the Integration

### 1. Authentication Test
```bash
# Login via CRM
1. Go to http://localhost:3001/auth/signin
2. Enter credentials
3. Should redirect to /admin/dashboard
4. Check browser DevTools > Application > LocalStorage for 'token'
```

### 2. API Test
```bash
# Check Network tab in DevTools
1. Navigate to any admin page
2. Open Network tab
3. Verify requests go to http://localhost:3000
4. Check Authorization header includes Bearer token
5. Verify responses are 200 OK
```

### 3. Permissions Test
```bash
# Test RBAC
1. Login as different roles
2. Verify UI elements show/hide based on permissions
3. Try accessing restricted pages
4. Should see permission denied if unauthorized
```

## Troubleshooting

### Common Issues

**1. Can't login**
```bash
# Check backend is running
curl http://localhost:3000/

# Verify credentials in database
cd backend/unified-app
npx prisma studio
# Navigate to User table
```

**2. API calls failing**
```bash
# Check .env.local
cat frontend/crm-service/.env.local
# Should have: NEXT_PUBLIC_API_URL=http://localhost:3000

# Restart Next.js (required after .env changes)
npm run dev
```

**3. CORS errors**
```bash
# Check backend CORS configuration
# backend/unified-app/src/main.ts
# Should include: http://localhost:3001
```

**4. 401 Unauthorized**
```bash
# Token expired or invalid
# Clear localStorage and login again
localStorage.clear()
# Or logout and login again
```

**5. Permission denied**
```bash
# Check user role permissions
# Go to /admin/roles
# Verify role has required permissions
# Or check via Swagger: GET /roles/:id/permissions
```

## Production Deployment

### Environment Variables

**Production `.env.production`**:
```env
NEXT_PUBLIC_API_URL=https://api.yourdomain.com
NEXT_PUBLIC_APP_NAME=Biovision Africa Trust - CRM
PORT=3001
NODE_ENV=production
```

### Build and Deploy

```bash
# Build for production
npm run build

# Start production server
npm run start

# Or use PM2
pm2 start npm --name "biovision-crm" -- start
```

### Security Checklist

- [ ] HTTPS enabled
- [ ] Environment variables secured
- [ ] Strong JWT secret configured
- [ ] CORS properly configured
- [ ] Rate limiting enabled
- [ ] Input validation on all forms
- [ ] XSS protection enabled
- [ ] CSRF tokens implemented
- [ ] Audit logging active
- [ ] Regular security updates

## Development Workflow

### Adding New Features

1. **Check Swagger docs** for backend API
2. **Update types** in `unifiedApiService.ts` if needed
3. **Add API method** to appropriate service
4. **Create UI components**
5. **Add permission checks**
6. **Test thoroughly**
7. **Update documentation**

### Best Practices

1. **Always use the unified API service**
   - Don't make raw fetch calls
   - Use type-safe methods

2. **Implement proper error handling**
   ```typescript
   try {
     const result = await unifiedApi.users.create(userData);
     toast.success('User created successfully');
   } catch (error) {
     toast.error(`Failed: ${error.message}`);
   }
   ```

3. **Check permissions before rendering**
   - Use `PermissionGuard` for components
   - Use `AdminPageGuard` for pages
   - Check programmatically when needed

4. **Use TypeScript types**
   - Import from `unifiedApiService.ts`
   - Don't use `any`
   - Leverage IDE autocompletion

## Resources

### Documentation
- **Swagger API Docs**: http://localhost:3000/api-docs
- **Postman Collection**: http://localhost:3000/postman-download
- **Root Integration Guide**: [../../INTEGRATION_GUIDE.md](../../INTEGRATION_GUIDE.md)
- **Quick Start**: [../../QUICK_START.md](../../QUICK_START.md)

### Support
- Check existing integration docs in CRM service
- Review Swagger documentation
- Check browser console for errors
- Review backend logs in `backend/unified-app/app.log`

## Summary

The CRM service integration is complete with:

- ✅ Unified API service layer
- ✅ Type-safe API methods
- ✅ Comprehensive RBAC
- ✅ Permission guards
- ✅ Authentication flow
- ✅ Environment configuration
- ✅ Error handling
- ✅ Full CRUD operations
- ✅ File upload support
- ✅ Audit logging
- ✅ Production-ready

**Status**: Ready for integration testing
**Next Step**: Start backend and CRM, test authentication and API calls

---

**Version**: 1.0.0
**Last Updated**: 2025-11-30
