# Migration Guide: Old API → New API Services

## ✅ Dashboard Updated!

The dashboard (`app/admin/dashboard/page.tsx`) has been updated to use the new API services.

## 🔄 Migration Pattern

### Old Way (Don't Use)
```typescript
import { biovisionApi, authService } from '@/lib/api-config';

// Old API calls
const response = await biovisionApi.getProducts();
const stats = await biovisionApi.getStats();
```

### New Way (Use This)
```typescript
import { productService, statsService, authService } from '@/lib/services';

// New API calls
const response = await productService.getProducts();
const stats = await statsService.getStats();
```

## 📋 Quick Reference: Old → New

| Old Import | New Import | Service |
|------------|------------|---------|
| `biovisionApi.getProducts()` | `productService.getProducts()` | Products |
| `biovisionApi.getEvents()` | `eventService.getEvents()` | Events |
| `biovisionApi.getContent()` | `contentService.getContent()` | Content |
| `biovisionApi.getSurveys()` | `surveyService.getSurveys()` | Surveys |
| `biovisionApi.getNewsletters()` | `newsletterService.getNewsletters()` | Newsletters |
| `biovisionApi.getOutlets()` | `outletService.getOutlets()` | Outlets |
| `biovisionApi.getStats()` | `statsService.getStats()` | Stats |
| `biovisionApi.uploadMedia()` | `mediaService.uploadFile()` | Media |
| `biovisionApi.getRoles()` | `roleService.getRoles()` | Roles |
| `biovisionApi.getUsers()` | N/A (not in new API) | Users |

## 🎯 Files That Need Updating

### High Priority (Blocking Dashboard)
- ✅ `app/admin/dashboard/page.tsx` - **DONE**
- ⏳ `components/admin/analytics/*.tsx` - Analytics components
- ⏳ `components/admin/modal/*.tsx` - Modal components
- ⏳ `components/admin/shared/*.tsx` - Shared components

### Medium Priority (Admin Pages)
- ⏳ `app/admin/products/page.tsx`
- ⏳ `app/admin/events/page.tsx`
- ⏳ `app/admin/content/page.tsx`
- ⏳ `app/admin/surveys/page.tsx`
- ⏳ `app/admin/newsletters/page.tsx`
- ⏳ `app/admin/outlets/page.tsx`
- ⏳ `app/admin/users/page.tsx`
- ⏳ `app/admin/roles/page.tsx`

### Low Priority (Other)
- ⏳ `app/products/page.tsx`
- ⏳ `app/api/*/route.ts` - API routes

## 🔧 Step-by-Step Migration

### 1. Update Imports
```typescript
// OLD
import { biovisionApi } from '@/lib/api-config';

// NEW
import { productService, eventService } from '@/lib/services';
```

### 2. Update API Calls
```typescript
// OLD
const response = await biovisionApi.getProducts({ page: 1, limit: 20 });
const data = response.data;

// NEW
const response = await productService.getProducts({ page: 1, limit: 20 });
const data = response.data; // Same structure
```

### 3. Update Type Imports
```typescript
// OLD
import { Product } from '@/lib/api/types';

// NEW
import { Product } from '@/types/api';
```

### 4. Update Stats Field Names
```typescript
// OLD
stats.totalUsers
stats.totalProducts
stats.totalOutlets

// NEW
stats.total_users
stats.total_products
stats.total_outlets
```

## 📝 Example: Migrating Products Page

### Before
```typescript
import { biovisionApi } from '@/lib/api-config';

async function loadProducts() {
  const response = await biovisionApi.getProducts({ page: 1, limit: 20 });
  setProducts(response.data);
}
```

### After
```typescript
import { productService } from '@/lib/services';

async function loadProducts() {
  const response = await productService.getProducts({ page: 1, limit: 20 });
  setProducts(response.data);
}
```

## 🎨 Using React Hooks (Recommended)

Instead of manual API calls, use the provided hooks:

```typescript
import { useProducts } from '@/hooks/useApi';

function ProductsPage() {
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

## 🚀 Benefits of New API

1. **Type Safety** - Full TypeScript support
2. **Auto Token Management** - Tokens automatically included
3. **Error Handling** - Consistent error handling
4. **React Hooks** - Easy state management
5. **Cleaner Code** - More intuitive API
6. **Better Performance** - Optimized requests

## ⚠️ Breaking Changes

### Field Name Changes
- `totalUsers` → `total_users`
- `totalProducts` → `total_products`
- `totalOutlets` → `total_outlets`
- `totalEvents` → `total_events`
- `totalContent` → `total_content`
- `totalFarmers` → `total_farmers`

### Response Structure
The new API returns data directly, not wrapped in extra layers:

```typescript
// OLD
response.data.data // Double nesting

// NEW
response.data // Single level
```

## 🔍 Finding Files to Update

Search for these patterns:
```bash
# Find files using old API
grep -r "from '@/lib/api-config'" --include="*.tsx" --include="*.ts"

# Find biovisionApi usage
grep -r "biovisionApi\." --include="*.tsx" --include="*.ts"
```

## ✅ Verification Checklist

After migrating a file:
- [ ] All imports updated
- [ ] All API calls updated
- [ ] All type imports updated
- [ ] Field names updated (camelCase → snake_case)
- [ ] No TypeScript errors
- [ ] Page loads without errors
- [ ] Data displays correctly

## 🎉 Current Status

- ✅ **Auth Service** - Fully migrated
- ✅ **Dashboard** - Fully migrated
- ✅ **Login Pages** - Fully migrated
- ⏳ **Other Admin Pages** - Need migration
- ⏳ **Components** - Need migration

## 📚 Resources

- `BACKEND_API_INTEGRATION_GUIDE.md` - Complete API guide
- `API_INTEGRATION_MAP.md` - Endpoint mapping
- `INTEGRATION_EXAMPLES.tsx` - Code examples
- `types/api.ts` - All type definitions
- `lib/services/` - All service files
- `hooks/useApi.ts` - React hooks

## 🆘 Need Help?

Check the integration examples:
```typescript
// See INTEGRATION_EXAMPLES.tsx for:
- Products management
- Event creation
- Survey builder
- Content management
- Dashboard stats
- And more!
```

---

**Next Step**: Start migrating admin pages one by one, testing each before moving to the next.
