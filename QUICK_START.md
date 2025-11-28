# Quick Start Guide - API Integration

## ✅ Integration Complete!

All 60+ backend API endpoints are now integrated and ready to use.

## 🚀 Test Login Now

### Production API
- **Base URL**: `http://139.59.165.92:5000`
- **Login Endpoint**: `http://139.59.165.92:5000/auth/login`

### Test Credentials
```
Email: admin@biovision.com
Password: [your password]
```

### Login Flow
1. Go to `/auth/signin` or `/login`
2. Enter credentials
3. Click "Sign In"
4. Token is automatically stored
5. Redirects to `/admin`

## 📦 How to Use in Your Pages

### Option 1: Use React Hooks (Recommended)
```typescript
'use client';
import { useProducts } from '@/hooks/useApi';

export default function ProductsPage() {
  const { data, loading, error, refetch } = useProducts({ page: 1, limit: 20 });

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      {data?.data.map(product => (
        <div key={product.id}>{product.name}</div>
      ))}
    </div>
  );
}
```

### Option 2: Use Services Directly
```typescript
import { productService } from '@/lib/services';

async function loadProducts() {
  try {
    const response = await productService.getProducts({ page: 1, limit: 20 });
    console.log('Products:', response.data);
  } catch (error) {
    console.error('Error:', error);
  }
}
```

### Option 3: Use Unified API Object
```typescript
import { api } from '@/lib/services';

// All services in one place
const products = await api.products.getProducts();
const events = await api.events.getEvents();
const stats = await api.stats.getStats();
```

## 🔐 Authentication

The auth service automatically:
- ✅ Stores access token in localStorage
- ✅ Includes token in all API requests
- ✅ Handles token expiration
- ✅ Provides user info

```typescript
import { authService } from '@/lib/services';

// Login
await authService.login({ email, password });

// Check if authenticated
const isAuth = authService.isAuthenticated();

// Get current user
const user = authService.getCurrentUser();

// Logout
authService.logout();
```

## 📊 Available Services

All services are ready to use:

```typescript
import {
  authService,        // Authentication
  productService,     // Products CRUD
  outletService,      // Outlets CRUD
  contentService,     // Content management
  eventService,       // Events management
  newsletterService,  // Newsletters
  surveyService,      // Surveys
  commentService,     // Comments
  mediaService,       // File uploads
  searchService,      // Search
  notificationService,// Notifications
  auditService,       // Audit logs
  availabilityService,// Product availability
  settingsService,    // User settings
  contactService,     // Contact forms
  statsService,       // Statistics
  roleService,        // Roles & permissions
  submissionService,  // Story submissions
  siteContentService, // Site content
  healthService,      // Health check
} from '@/lib/services';
```

## 🎯 Quick Examples

### Create a Product
```typescript
import { useApiMutation } from '@/hooks/useApi';
import { productService } from '@/lib/services';

const createMutation = useApiMutation(productService.createProduct);

await createMutation.mutate({
  name: 'Organic Tomatoes',
  description: 'Fresh organic tomatoes',
  price: 5.99,
  stock: 100,
});
```

### Upload a File
```typescript
import { mediaService } from '@/lib/services';

const file = event.target.files[0];
const result = await mediaService.uploadFile(file, 'product');
console.log('Uploaded:', result.url);
```

### Get Dashboard Stats
```typescript
import { useStats } from '@/hooks/useApi';

const { data, loading } = useStats();
console.log('Total users:', data?.total_users);
```

### Search Products
```typescript
import { searchService } from '@/lib/services';

const results = await searchService.searchProducts({
  query: 'organic',
  filters: { price_min: 5, price_max: 20 },
  page: 1,
  limit: 20,
});
```

## 📝 Response Structure

All API responses follow this structure:

```typescript
{
  success: boolean;
  data: T;           // Your data
  message?: string;  // Optional message
  total?: number;    // For paginated responses
  page?: number;
  limit?: number;
}
```

## 🔄 State Management Pattern

```typescript
const { data, loading, error, refetch } = useProducts();

// data: API response
// loading: boolean - true while fetching
// error: string | null - error message if failed
// refetch: () => void - call to refresh data
```

## 🛠️ Mutations Pattern

```typescript
const mutation = useApiMutation(productService.deleteProduct);

// Execute mutation
await mutation.mutate(productId);

// Check status
mutation.loading  // boolean
mutation.error    // string | null
mutation.data     // response data
```

## 📚 Full Documentation

- **BACKEND_API_INTEGRATION_GUIDE.md** - Complete guide with 14 examples
- **API_INTEGRATION_MAP.md** - Endpoint to page mapping
- **INTEGRATION_EXAMPLES.tsx** - 7 copy-paste examples
- **INTEGRATION_CHECKLIST.md** - Complete checklist

## 🎉 You're Ready!

Everything is set up and working. Just import the services or hooks and start building!

### Test the Integration:
1. Run your dev server: `npm run dev`
2. Go to `/auth/signin`
3. Login with your credentials
4. Navigate to `/admin/dashboard`
5. See the stats loaded from the API!

All 60+ endpoints are integrated and ready to use! 🚀
