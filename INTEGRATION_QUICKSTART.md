# Backend Integration Quick Start Guide

## 🚀 Getting Started in 5 Minutes

### Step 1: Configure Environment
Create or update `.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:3000
```

### Step 2: Import the Services
```typescript
// For direct API calls
import { unifiedApi } from '@/lib/services/unifiedApiService';

// For React hooks
import { useUsers, useProducts, useEvents } from '@/lib/hooks/useUnifiedApi';
```

### Step 3: Use in Your Components

#### Example 1: Fetch Data with Hooks
```typescript
'use client';

import { useProducts } from '@/lib/hooks/useUnifiedApi';

export default function ProductsPage() {
  const { data: products, loading, error, refetch } = useProducts();

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;

  return (
    <div>
      {products?.map(product => (
        <div key={product.id}>
          <h3>{product.name}</h3>
          <p>${product.price}</p>
        </div>
      ))}
    </div>
  );
}
```

#### Example 2: Create Data with Mutations
```typescript
'use client';

import { useCreateProduct } from '@/lib/hooks/useUnifiedApi';
import { useState } from 'react';

export default function CreateProductForm() {
  const { mutate: createProduct, loading } = useCreateProduct();
  const [formData, setFormData] = useState({
    name: '',
    price: 0,
    stock: 0
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createProduct(formData);
      alert('Product created!');
    } catch (error) {
      alert('Failed to create product');
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input 
        value={formData.name}
        onChange={(e) => setFormData({...formData, name: e.target.value})}
        placeholder="Product name"
      />
      <button type="submit" disabled={loading}>
        {loading ? 'Creating...' : 'Create Product'}
      </button>
    </form>
  );
}
```

#### Example 3: Direct API Calls (No Hooks)
```typescript
'use client';

import { unifiedApi } from '@/lib/services/unifiedApiService';

export default function LoginPage() {
  const handleLogin = async (email: string, password: string) => {
    try {
      const response = await unifiedApi.auth.login(email, password);
      
      // Store token
      localStorage.setItem('token', response.data.tokens.access_token);
      
      // Redirect
      window.location.href = '/admin/dashboard';
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  return <div>Login Form</div>;
}
```

---

## 📚 Common Patterns

### Pattern 1: List with CRUD Operations
```typescript
'use client';

import { 
  useUsers, 
  useCreateUser, 
  useUpdateUser, 
  useDeleteUser 
} from '@/lib/hooks/useUnifiedApi';

export default function UsersManagement() {
  const { data: users, loading, refetch } = useUsers();
  const { mutate: createUser } = useCreateUser();
  const { mutate: updateUser } = useUpdateUser();
  const { mutate: deleteUser } = useDeleteUser();

  const handleCreate = async (userData: any) => {
    await createUser(userData);
    refetch(); // Refresh the list
  };

  const handleUpdate = async (id: string, userData: any) => {
    await updateUser({ id, data: userData });
    refetch();
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure?')) {
      await deleteUser(id);
      refetch();
    }
  };

  return (
    <div>
      <button onClick={() => handleCreate({ email: 'new@example.com' })}>
        Add User
      </button>
      
      {users?.map(user => (
        <div key={user.id}>
          <span>{user.email}</span>
          <button onClick={() => handleUpdate(user.id, { firstName: 'Updated' })}>
            Edit
          </button>
          <button onClick={() => handleDelete(user.id)}>
            Delete
          </button>
        </div>
      ))}
    </div>
  );
}
```

### Pattern 2: File Upload
```typescript
'use client';

import { useUploadMedia } from '@/lib/hooks/useUnifiedApi';

export default function FileUploader() {
  const { mutate: uploadMedia, loading } = useUploadMedia();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const result = await uploadMedia(file, 'PRODUCT');
      console.log('Uploaded:', result.url);
      alert(`File uploaded: ${result.url}`);
    } catch (error) {
      alert('Upload failed');
    }
  };

  return (
    <div>
      <input 
        type="file" 
        onChange={handleFileChange}
        disabled={loading}
      />
      {loading && <p>Uploading...</p>}
    </div>
  );
}
```

### Pattern 3: Search
```typescript
'use client';

import { useSearch } from '@/lib/hooks/useUnifiedApi';
import { useState } from 'react';

export default function SearchBar() {
  const [query, setQuery] = useState('');
  const { data: results, loading } = useSearch(query, query.length > 2);

  return (
    <div>
      <input 
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search products..."
      />
      
      {loading && <p>Searching...</p>}
      
      {results?.map(result => (
        <div key={result.id}>{result.name}</div>
      ))}
    </div>
  );
}
```

### Pattern 4: Dashboard Stats
```typescript
'use client';

import { useStats } from '@/lib/hooks/useUnifiedApi';

export default function Dashboard() {
  const { data: stats, loading } = useStats();

  if (loading) return <div>Loading stats...</div>;

  return (
    <div className="grid grid-cols-4 gap-4">
      <div className="stat-card">
        <h3>Total Products</h3>
        <p className="text-3xl">{stats?.totalProducts}</p>
      </div>
      <div className="stat-card">
        <h3>Total Users</h3>
        <p className="text-3xl">{stats?.totalUsers}</p>
      </div>
      <div className="stat-card">
        <h3>Total Outlets</h3>
        <p className="text-3xl">{stats?.totalOutlets}</p>
      </div>
      <div className="stat-card">
        <h3>Total Events</h3>
        <p className="text-3xl">{stats?.totalEvents}</p>
      </div>
    </div>
  );
}
```

### Pattern 5: Pagination
```typescript
'use client';

import { useProducts } from '@/lib/hooks/useUnifiedApi';
import { useState } from 'react';

export default function ProductsList() {
  const [page, setPage] = useState(1);
  const { data: products, loading } = useProducts({ page, limit: 20 });

  return (
    <div>
      {products?.map(product => (
        <div key={product.id}>{product.name}</div>
      ))}
      
      <div className="pagination">
        <button onClick={() => setPage(p => Math.max(1, p - 1))}>
          Previous
        </button>
        <span>Page {page}</span>
        <button onClick={() => setPage(p => p + 1)}>
          Next
        </button>
      </div>
    </div>
  );
}
```

---

## 🔐 Authentication

### Login Flow
```typescript
import { unifiedApi } from '@/lib/services/unifiedApiService';

const handleLogin = async (email: string, password: string) => {
  try {
    const response = await unifiedApi.auth.login(email, password);
    
    // Store tokens
    localStorage.setItem('token', response.data.tokens.access_token);
    localStorage.setItem('refresh_token', response.data.tokens.refresh_token);
    localStorage.setItem('user_info', JSON.stringify(response.data.user));
    
    // Redirect to dashboard
    window.location.href = '/admin/dashboard';
  } catch (error) {
    console.error('Login failed:', error);
    throw error;
  }
};
```

### Check Authentication
```typescript
import { authService } from '@/lib/api-config';

// Check if user is authenticated
if (authService.isAuthenticated()) {
  // User is logged in
  const user = authService.getCurrentUser();
  console.log('Logged in as:', user?.email);
}

// Check permissions
if (authService.hasPermission('users:create')) {
  // User can create users
}
```

### Logout
```typescript
import { authService } from '@/lib/api-config';

const handleLogout = () => {
  authService.logout(); // Clears tokens and redirects to login
};
```

---

## 📦 Available Services

### All Services
```typescript
import { unifiedApi } from '@/lib/services/unifiedApiService';

// Auth
unifiedApi.auth.login(email, password)
unifiedApi.auth.register(userData)
unifiedApi.auth.verifyOtp(email, otp)

// Users
unifiedApi.users.getAll(params)
unifiedApi.users.getById(id)
unifiedApi.users.create(userData)
unifiedApi.users.update(id, userData)
unifiedApi.users.delete(id)

// Roles
unifiedApi.roles.getAll()
unifiedApi.roles.getPermissions(roleId)
unifiedApi.roles.setPermissions(roleId, permissions)

// Products
unifiedApi.products.getAll(params)
unifiedApi.products.getById(id)
unifiedApi.products.create(productData)
unifiedApi.products.update(id, productData)
unifiedApi.products.delete(id)

// Outlets
unifiedApi.outlets.getAll()
unifiedApi.outlets.getNearby(lat, lng, radius)
unifiedApi.outlets.create(outletData)
unifiedApi.outlets.update(id, outletData)
unifiedApi.outlets.delete(id)

// Content
unifiedApi.content.getAll(params)
unifiedApi.content.create(contentData)
unifiedApi.content.update(id, contentData)
unifiedApi.content.delete(id)

// Events
unifiedApi.events.getAll(params)
unifiedApi.events.create(eventData)
unifiedApi.events.update(id, eventData)
unifiedApi.events.delete(id)

// Surveys
unifiedApi.surveys.getAll(params)
unifiedApi.surveys.create(surveyData)
unifiedApi.surveys.addQuestion(surveyId, questionData)
unifiedApi.surveys.submitResponse(surveyId, answers)
unifiedApi.surveys.getResults(surveyId)

// Media
unifiedApi.media.upload(file, category, metadata)
unifiedApi.media.getAll(params)
unifiedApi.media.delete(id)

// Newsletters
unifiedApi.newsletters.subscribe(email, firstName, lastName)
unifiedApi.newsletters.getAll(params)
unifiedApi.newsletters.create(newsletterData)

// Comments
unifiedApi.comments.getByContent(contentId)
unifiedApi.comments.create(contentId, content)
unifiedApi.comments.updateStatus(commentId, status)
unifiedApi.comments.delete(commentId)

// Audit
unifiedApi.audit.getAll(params)

// Submissions
unifiedApi.submissions.getAll()
unifiedApi.submissions.getMy()
unifiedApi.submissions.create(submissionData)
unifiedApi.submissions.updateStatus(id, status)

// Search
unifiedApi.search.search(query)
unifiedApi.search.initIndex()
unifiedApi.search.reindex()

// Stats
unifiedApi.stats.getStats()

// Settings
unifiedApi.settings.getSettings()
unifiedApi.settings.blockUser(username)
unifiedApi.settings.unblockUser(userId)

// Site Content
unifiedApi.siteContent.getAll(section)
unifiedApi.siteContent.getByKey(key)
unifiedApi.siteContent.update(key, data)

// Contact
unifiedApi.contact.submit(contactData)
unifiedApi.contact.getAll()

// Notifications
unifiedApi.notifications.sendEmail(email, message)

// Availability
unifiedApi.availability.getAll(params)
unifiedApi.availability.create(data)
unifiedApi.availability.update(id, data)
unifiedApi.availability.delete(id)
```

### All Hooks
```typescript
import {
  // Users
  useUsers,
  useUser,
  useCreateUser,
  useUpdateUser,
  useDeleteUser,
  
  // Roles
  useRoles,
  
  // Products
  useProducts,
  useProduct,
  useCreateProduct,
  useUpdateProduct,
  useDeleteProduct,
  
  // Outlets
  useOutlets,
  useNearbyOutlets,
  
  // Content
  useContent,
  useCreateContent,
  
  // Events
  useEvents,
  useCreateEvent,
  
  // Surveys
  useSurveys,
  useCreateSurvey,
  
  // Media
  useMedia,
  useUploadMedia,
  
  // Newsletters
  useNewsletters,
  
  // Audit
  useAuditLogs,
  
  // Submissions
  useSubmissions,
  
  // Search
  useSearch,
  
  // Stats
  useStats,
} from '@/lib/hooks/useUnifiedApi';
```

---

## 🎯 Type Safety

All functions are fully typed. Import types as needed:

```typescript
import type {
  User,
  Product,
  Event,
  Survey,
  Content,
  Outlet,
  Media,
  // ... and more
} from '@/lib/services/unifiedApiService';

// Use in your components
const user: User = {
  id: '123',
  email: 'user@example.com',
  firstName: 'John',
  lastName: 'Doe',
  role: 'USER',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString()
};
```

---

## ⚠️ Error Handling

Always wrap API calls in try-catch:

```typescript
try {
  const response = await unifiedApi.products.create(productData);
  console.log('Success:', response.data);
} catch (error) {
  if (error instanceof Error) {
    console.error('Error:', error.message);
    alert(`Failed: ${error.message}`);
  }
}
```

---

## 🔄 Refetching Data

When using hooks, use the `refetch` function to reload data:

```typescript
const { data, loading, refetch } = useProducts();

// After creating/updating/deleting
await createProduct(newProduct);
refetch(); // Reload the list
```

---

## 📝 Complete Example: Product Management Page

```typescript
'use client';

import { 
  useProducts, 
  useCreateProduct, 
  useUpdateProduct, 
  useDeleteProduct,
  useUploadMedia 
} from '@/lib/hooks/useUnifiedApi';
import { useState } from 'react';

export default function ProductsManagementPage() {
  const { data: products, loading, error, refetch } = useProducts();
  const { mutate: createProduct, loading: creating } = useCreateProduct();
  const { mutate: updateProduct } = useUpdateProduct();
  const { mutate: deleteProduct } = useDeleteProduct();
  const { mutate: uploadMedia } = useUploadMedia();
  
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: 0,
    stock: 0
  });

  const handleImageUpload = async (file: File) => {
    try {
      const result = await uploadMedia(file, 'PRODUCT');
      return result.url;
    } catch (error) {
      console.error('Upload failed:', error);
      return null;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createProduct(formData);
      setShowForm(false);
      setFormData({ name: '', description: '', price: 0, stock: 0 });
      refetch();
      alert('Product created successfully!');
    } catch (error) {
      alert('Failed to create product');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    
    try {
      await deleteProduct(id);
      refetch();
      alert('Product deleted successfully!');
    } catch (error) {
      alert('Failed to delete product');
    }
  };

  if (loading) return <div className="p-8">Loading products...</div>;
  if (error) return <div className="p-8 text-red-600">Error: {error.message}</div>;

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Products Management</h1>
        <button 
          onClick={() => setShowForm(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          Add Product
        </button>
      </div>

      {showForm && (
        <div className="bg-white p-6 rounded shadow mb-6">
          <h2 className="text-xl font-bold mb-4">Create New Product</h2>
          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label className="block mb-2">Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                className="w-full border p-2 rounded"
                required
              />
            </div>
            <div className="mb-4">
              <label className="block mb-2">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                className="w-full border p-2 rounded"
              />
            </div>
            <div className="mb-4">
              <label className="block mb-2">Price</label>
              <input
                type="number"
                value={formData.price}
                onChange={(e) => setFormData({...formData, price: parseFloat(e.target.value)})}
                className="w-full border p-2 rounded"
                required
              />
            </div>
            <div className="mb-4">
              <label className="block mb-2">Stock</label>
              <input
                type="number"
                value={formData.stock}
                onChange={(e) => setFormData({...formData, stock: parseInt(e.target.value)})}
                className="w-full border p-2 rounded"
                required
              />
            </div>
            <div className="flex gap-2">
              <button 
                type="submit" 
                disabled={creating}
                className="bg-green-600 text-white px-4 py-2 rounded"
              >
                {creating ? 'Creating...' : 'Create Product'}
              </button>
              <button 
                type="button"
                onClick={() => setShowForm(false)}
                className="bg-gray-400 text-white px-4 py-2 rounded"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {products?.map(product => (
          <div key={product.id} className="bg-white p-4 rounded shadow">
            {product.images?.[0] && (
              <img 
                src={product.images[0].url} 
                alt={product.name}
                className="w-full h-48 object-cover rounded mb-4"
              />
            )}
            <h3 className="text-xl font-bold mb-2">{product.name}</h3>
            <p className="text-gray-600 mb-2">{product.description}</p>
            <p className="text-2xl font-bold text-green-600 mb-2">
              ${product.price}
            </p>
            <p className="text-sm text-gray-500 mb-4">
              Stock: {product.stock}
            </p>
            <div className="flex gap-2">
              <button 
                onClick={() => handleDelete(product.id)}
                className="bg-red-600 text-white px-3 py-1 rounded text-sm"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
```

---

## 🎉 You're Ready!

You now have everything you need to integrate the backend API into your CRM:

✅ Service functions for all endpoints
✅ React hooks for easy data fetching
✅ Type-safe interfaces
✅ Error handling patterns
✅ Authentication flow
✅ Complete examples

Start building! 🚀
