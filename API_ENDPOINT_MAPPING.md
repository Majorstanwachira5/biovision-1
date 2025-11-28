# API Endpoint to CRM Page Mapping

This document maps every backend API endpoint to the corresponding CRM frontend page(s) that should consume it.

## Quick Reference Table

| Module | Endpoint | Method | CRM Page(s) | Hook/Service |
|--------|----------|--------|-------------|--------------|
| **Auth** | `/auth/login` | POST | `/app/login/page.tsx`<br>`/app/auth/signin/page.tsx` | `unifiedApi.auth.login()` |
| **Auth** | `/auth/register` | POST | `/app/auth/signup/page.tsx` | `unifiedApi.auth.register()` |
| **Auth** | `/auth/verify-otp` | POST | `/app/auth/signin/page.tsx` | `unifiedApi.auth.verifyOtp()` |
| **Users** | `/users` | GET | `/app/admin/users/page.tsx`<br>`/app/admin/directory/page.tsx` | `useUsers()` |
| **Users** | `/users/:id` | GET | `/app/admin/users/page.tsx` | `useUser(id)` |
| **Users** | `/users` | POST | `/app/admin/users/page.tsx` | `useCreateUser()` |
| **Users** | `/users/:id` | PATCH | `/app/admin/users/page.tsx` | `useUpdateUser()` |
| **Users** | `/users/:id` | DELETE | `/app/admin/users/page.tsx` | `useDeleteUser()` |
| **Roles** | `/roles` | GET | `/app/admin/roles/page.tsx` | `useRoles()` |
| **Roles** | `/roles/:id` | GET | `/app/admin/roles/page.tsx` | `unifiedApi.roles.getById()` |
| **Roles** | `/roles` | POST | `/app/admin/roles/page.tsx` | `unifiedApi.roles.create()` |
| **Roles** | `/roles/:id` | PATCH | `/app/admin/roles/page.tsx` | `unifiedApi.roles.update()` |
| **Roles** | `/roles/:id` | DELETE | `/app/admin/roles/page.tsx` | `unifiedApi.roles.delete()` |
| **Roles** | `/roles/:id/permissions` | GET | `/app/admin/roles/page.tsx` | `unifiedApi.roles.getPermissions()` |
| **Roles** | `/roles/:id/permissions` | POST | `/app/admin/roles/page.tsx` | `unifiedApi.roles.setPermissions()` |
| **Products** | `/products` | GET | `/app/admin/products/page.tsx`<br>`/app/products/page.tsx` | `useProducts()` |
| **Products** | `/products/:id` | GET | `/app/admin/products/page.tsx`<br>`/app/products/page.tsx` | `useProduct(id)` |
| **Products** | `/products` | POST | `/app/admin/products/page.tsx` | `useCreateProduct()` |
| **Products** | `/products/:id` | PATCH | `/app/admin/products/page.tsx` | `useUpdateProduct()` |
| **Products** | `/products/:id` | DELETE | `/app/admin/products/page.tsx` | `useDeleteProduct()` |
| **Outlets** | `/outlets` | GET | `/app/admin/outlets/page.tsx` | `useOutlets()` |
| **Outlets** | `/outlets/:id` | GET | `/app/admin/outlets/page.tsx` | `unifiedApi.outlets.getById()` |
| **Outlets** | `/outlets/nearby` | GET | `/app/admin/outlets/page.tsx` | `useNearbyOutlets()` |
| **Outlets** | `/outlets` | POST | `/app/admin/outlets/page.tsx` | `unifiedApi.outlets.create()` |
| **Outlets** | `/outlets/:id` | PATCH | `/app/admin/outlets/page.tsx` | `unifiedApi.outlets.update()` |
| **Outlets** | `/outlets/:id` | DELETE | `/app/admin/outlets/page.tsx` | `unifiedApi.outlets.delete()` |
| **Availability** | `/outlet-product-availability` | GET | `/app/admin/products/page.tsx`<br>`/app/admin/outlets/page.tsx` | `unifiedApi.availability.getAll()` |
| **Availability** | `/outlet-product-availability/:id` | GET | `/app/admin/products/page.tsx` | `unifiedApi.availability.getById()` |
| **Availability** | `/outlet-product-availability` | POST | `/app/admin/products/page.tsx` | `unifiedApi.availability.create()` |
| **Availability** | `/outlet-product-availability/:id` | PUT | `/app/admin/products/page.tsx` | `unifiedApi.availability.update()` |
| **Availability** | `/outlet-product-availability/:id` | DELETE | `/app/admin/products/page.tsx` | `unifiedApi.availability.delete()` |
| **Content** | `/content` | GET | `/app/admin/content/page.tsx`<br>`/app/admin/news/page.tsx`<br>`/app/admin/stories/page.tsx`<br>`/app/admin/learning/page.tsx` | `useContent()` |
| **Content** | `/content/:id` | GET | `/app/admin/content/page.tsx` | `unifiedApi.content.getById()` |
| **Content** | `/content` | POST | `/app/admin/content/page.tsx`<br>`/app/admin/news/page.tsx`<br>`/app/admin/stories/page.tsx` | `useCreateContent()` |
| **Content** | `/content/:id` | PATCH | `/app/admin/content/page.tsx` | `unifiedApi.content.update()` |
| **Content** | `/content/:id` | DELETE | `/app/admin/content/page.tsx` | `unifiedApi.content.delete()` |
| **Comments** | `/content/:contentId/comments` | GET | `/app/admin/content/page.tsx` | `unifiedApi.comments.getByContent()` |
| **Comments** | `/content/:contentId/comments` | POST | `/app/admin/content/page.tsx` | `unifiedApi.comments.create()` |
| **Comments** | `/comments/:id/status` | PATCH | `/app/admin/content/page.tsx` | `unifiedApi.comments.updateStatus()` |
| **Comments** | `/comments/:id` | DELETE | `/app/admin/content/page.tsx` | `unifiedApi.comments.delete()` |
| **Events** | `/events` | GET | `/app/admin/events/page.tsx`<br>`/app/admin/activities/page.tsx` | `useEvents()` |
| **Events** | `/events/:id` | GET | `/app/admin/events/page.tsx` | `unifiedApi.events.getById()` |
| **Events** | `/events` | POST | `/app/admin/events/page.tsx` | `useCreateEvent()` |
| **Events** | `/events/:id` | PATCH | `/app/admin/events/page.tsx` | `unifiedApi.events.update()` |
| **Events** | `/events/:id` | DELETE | `/app/admin/events/page.tsx` | `unifiedApi.events.delete()` |
| **Surveys** | `/surveys` | GET | `/app/admin/surveys/page.tsx`<br>`/app/admin/survey-builder/page.tsx` | `useSurveys()` |
| **Surveys** | `/surveys/:id` | GET | `/app/admin/surveys/page.tsx` | `unifiedApi.surveys.getById()` |
| **Surveys** | `/surveys` | POST | `/app/admin/survey-builder/page.tsx` | `useCreateSurvey()` |
| **Surveys** | `/surveys/:id` | PATCH | `/app/admin/surveys/page.tsx` | `unifiedApi.surveys.update()` |
| **Surveys** | `/surveys/:id` | DELETE | `/app/admin/surveys/page.tsx` | `unifiedApi.surveys.delete()` |
| **Surveys** | `/surveys/:id/questions` | POST | `/app/admin/survey-builder/page.tsx` | `unifiedApi.surveys.addQuestion()` |
| **Surveys** | `/surveys/:id/responses` | POST | `/app/admin/surveys/page.tsx` | `unifiedApi.surveys.submitResponse()` |
| **Surveys** | `/surveys/:id/results` | GET | `/app/admin/surveys/page.tsx` | `unifiedApi.surveys.getResults()` |
| **Newsletters** | `/newsletters/subscribe` | POST | Public pages (footer, etc.) | `unifiedApi.newsletters.subscribe()` |
| **Newsletters** | `/newsletters/unsubscribe` | POST | Public pages | `unifiedApi.newsletters.unsubscribe()` |
| **Newsletters** | `/newsletters` | GET | `/app/admin/newsletters/page.tsx` | `useNewsletters()` |
| **Newsletters** | `/newsletters/:id` | GET | `/app/admin/newsletter/page.tsx` | `unifiedApi.newsletters.getById()` |
| **Newsletters** | `/newsletters` | POST | `/app/admin/newsletter/page.tsx` | `unifiedApi.newsletters.create()` |
| **Newsletters** | `/newsletters/:id` | PATCH | `/app/admin/newsletter/page.tsx` | `unifiedApi.newsletters.update()` |
| **Newsletters** | `/newsletters/:id` | DELETE | `/app/admin/newsletters/page.tsx` | `unifiedApi.newsletters.delete()` |
| **Media** | `/media/upload` | POST | `/app/admin/media/page.tsx`<br>`/app/admin/products/page.tsx`<br>`/app/admin/content/page.tsx` | `useUploadMedia()` |
| **Media** | `/media` | GET | `/app/admin/media/page.tsx` | `useMedia()` |
| **Media** | `/media/:id` | GET | `/app/admin/media/page.tsx` | `unifiedApi.media.getById()` |
| **Media** | `/media/:id` | DELETE | `/app/admin/media/page.tsx` | `unifiedApi.media.delete()` |
| **Audit** | `/admin/audit-logs` | GET | `/app/admin/audit/page.tsx` | `useAuditLogs()` |
| **Submissions** | `/submissions` | GET | `/app/admin/stories/page.tsx` | `useSubmissions(false)` |
| **Submissions** | `/submissions/my` | GET | User dashboard | `useSubmissions(true)` |
| **Submissions** | `/submissions/:id` | GET | `/app/admin/stories/page.tsx` | `unifiedApi.submissions.getById()` |
| **Submissions** | `/submissions` | POST | Public submission form | `unifiedApi.submissions.create()` |
| **Submissions** | `/submissions/:id/status` | PATCH | `/app/admin/stories/page.tsx` | `unifiedApi.submissions.updateStatus()` |
| **Submissions** | `/submissions/:id` | DELETE | `/app/admin/stories/page.tsx` | `unifiedApi.submissions.delete()` |
| **Search** | `/search` | GET | Global search component | `useSearch()` |
| **Search** | `/search/init` | POST | `/app/admin/settings/page.tsx` | `unifiedApi.search.initIndex()` |
| **Search** | `/search/reindex` | POST | `/app/admin/settings/page.tsx` | `unifiedApi.search.reindex()` |
| **Notifications** | `/notifications/send-email` | POST | `/app/admin/users/page.tsx`<br>Various admin pages | `unifiedApi.notifications.sendEmail()` |
| **Settings** | `/api/settings` | GET | `/app/admin/settings/page.tsx` | `unifiedApi.settings.getSettings()` |
| **Settings** | `/api/blocked-users` | GET | `/app/admin/settings/page.tsx` | `unifiedApi.settings.getBlockedUsers()` |
| **Settings** | `/api/blocked-users` | POST | `/app/admin/settings/page.tsx` | `unifiedApi.settings.blockUser()` |
| **Settings** | `/api/blocked-users/:userId` | DELETE | `/app/admin/settings/page.tsx` | `unifiedApi.settings.unblockUser()` |
| **Site Content** | `/site-content` | GET | `/app/admin/settings/page.tsx`<br>Public pages | `unifiedApi.siteContent.getAll()` |
| **Site Content** | `/site-content/:key` | GET | Public pages | `unifiedApi.siteContent.getByKey()` |
| **Site Content** | `/site-content` | POST | `/app/admin/settings/page.tsx` | `unifiedApi.siteContent.create()` |
| **Site Content** | `/site-content/:key` | PATCH | `/app/admin/settings/page.tsx` | `unifiedApi.siteContent.update()` |
| **Site Content** | `/site-content/:key` | DELETE | `/app/admin/settings/page.tsx` | `unifiedApi.siteContent.delete()` |
| **Stats** | `/stats` | GET | `/app/admin/dashboard/page.tsx`<br>`/app/admin/analytics/page.tsx`<br>`/app/admin/reports/page.tsx` | `useStats()` |
| **Contact** | `/contact` | POST | Public contact form | `unifiedApi.contact.submit()` |
| **Contact** | `/contact` | GET | `/app/admin/settings/page.tsx` | `unifiedApi.contact.getAll()` |
| **Contact** | `/contact/:id` | GET | `/app/admin/settings/page.tsx` | `unifiedApi.contact.getById()` |

## Page-by-Page Breakdown

### `/app/login/page.tsx` & `/app/auth/signin/page.tsx`
**Endpoints Used:**
- `POST /auth/login` - User login
- `POST /auth/verify-otp` - OTP verification

**Implementation:**
```typescript
import { unifiedApi } from '@/lib/services/unifiedApiService';

const handleLogin = async (email: string, password: string) => {
  const response = await unifiedApi.auth.login(email, password);
  localStorage.setItem('token', response.data.tokens.access_token);
  window.location.href = '/admin/dashboard';
};
```

---

### `/app/auth/signup/page.tsx`
**Endpoints Used:**
- `POST /auth/register` - User registration

**Implementation:**
```typescript
import { unifiedApi } from '@/lib/services/unifiedApiService';

const handleSignup = async (userData: any) => {
  const response = await unifiedApi.auth.register(userData);
  // Redirect to login or verify email
};
```

---

### `/app/admin/dashboard/page.tsx`
**Endpoints Used:**
- `GET /stats` - Platform statistics

**Implementation:**
```typescript
import { useStats } from '@/lib/hooks/useUnifiedApi';

export default function Dashboard() {
  const { data: stats, loading } = useStats();
  
  return (
    <div>
      <h1>Dashboard</h1>
      {loading ? 'Loading...' : (
        <>
          <div>Total Products: {stats?.totalProducts}</div>
          <div>Total Users: {stats?.totalUsers}</div>
          <div>Total Outlets: {stats?.totalOutlets}</div>
        </>
      )}
    </div>
  );
}
```

---

### `/app/admin/users/page.tsx`
**Endpoints Used:**
- `GET /users` - List all users
- `GET /users/:id` - Get user details
- `POST /users` - Create user
- `PATCH /users/:id` - Update user
- `DELETE /users/:id` - Delete user

**Implementation:**
```typescript
import { useUsers, useCreateUser, useUpdateUser, useDeleteUser } from '@/lib/hooks/useUnifiedApi';

export default function UsersPage() {
  const { data: users, loading, refetch } = useUsers();
  const { mutate: createUser } = useCreateUser();
  const { mutate: updateUser } = useUpdateUser();
  const { mutate: deleteUser } = useDeleteUser();
  
  // Use hooks for CRUD operations
}
```

---

### `/app/admin/roles/page.tsx`
**Endpoints Used:**
- `GET /roles` - List all roles
- `POST /roles` - Create role
- `PATCH /roles/:id` - Update role
- `DELETE /roles/:id` - Delete role
- `GET /roles/:id/permissions` - Get role permissions
- `POST /roles/:id/permissions` - Set role permissions

**Implementation:**
```typescript
import { useRoles } from '@/lib/hooks/useUnifiedApi';
import { unifiedApi } from '@/lib/services/unifiedApiService';

export default function RolesPage() {
  const { data: roles, loading, refetch } = useRoles();
  
  const handleSetPermissions = async (roleId: string, permissions: string[]) => {
    await unifiedApi.roles.setPermissions(roleId, permissions);
    refetch();
  };
}
```

---

### `/app/admin/products/page.tsx`
**Endpoints Used:**
- `GET /products` - List all products
- `POST /products` - Create product with images and availability
- `PATCH /products/:id` - Update product
- `DELETE /products/:id` - Delete product
- `GET /outlet-product-availability` - Get product availability
- `POST /outlet-product-availability` - Set product availability

**Implementation:**
```typescript
import { useProducts, useCreateProduct, useUpdateProduct, useDeleteProduct } from '@/lib/hooks/useUnifiedApi';

export default function ProductsPage() {
  const { data: products, loading, refetch } = useProducts();
  const { mutate: createProduct } = useCreateProduct();
  
  const handleCreate = async (productData: any) => {
    await createProduct({
      ...productData,
      images: [
        { url: 'image1.jpg', isDefault: true, order: 0 }
      ],
      availability: [
        { outletId: 'outlet-1', price: 29.99, stock: 100 }
      ]
    });
    refetch();
  };
}
```

---

### `/app/admin/outlets/page.tsx`
**Endpoints Used:**
- `GET /outlets` - List all outlets
- `GET /outlets/nearby` - Find nearby outlets
- `POST /outlets` - Create outlet
- `PATCH /outlets/:id` - Update outlet
- `DELETE /outlets/:id` - Delete outlet

**Implementation:**
```typescript
import { useOutlets, useNearbyOutlets } from '@/lib/hooks/useUnifiedApi';
import { unifiedApi } from '@/lib/services/unifiedApiService';

export default function OutletsPage() {
  const { data: outlets, loading, refetch } = useOutlets();
  
  const handleCreate = async (outletData: any) => {
    await unifiedApi.outlets.create(outletData);
    refetch();
  };
}
```

---

### `/app/admin/content/page.tsx`
**Endpoints Used:**
- `GET /content` - List all content
- `POST /content` - Create content
- `PATCH /content/:id` - Update content
- `DELETE /content/:id` - Delete content
- `GET /content/:contentId/comments` - Get comments
- `POST /content/:contentId/comments` - Add comment
- `PATCH /comments/:id/status` - Moderate comment

**Implementation:**
```typescript
import { useContent, useCreateContent } from '@/lib/hooks/useUnifiedApi';
import { unifiedApi } from '@/lib/services/unifiedApiService';

export default function ContentPage() {
  const { data: content, loading, refetch } = useContent({ type: 'article' });
  const { mutate: createContent } = useCreateContent();
  
  const handleGetComments = async (contentId: string) => {
    const response = await unifiedApi.comments.getByContent(contentId);
    return response.data;
  };
}
```

---

### `/app/admin/events/page.tsx`
**Endpoints Used:**
- `GET /events` - List all events
- `POST /events` - Create event
- `PATCH /events/:id` - Update event
- `DELETE /events/:id` - Delete event

**Implementation:**
```typescript
import { useEvents, useCreateEvent } from '@/lib/hooks/useUnifiedApi';

export default function EventsPage() {
  const { data: events, loading, refetch } = useEvents();
  const { mutate: createEvent } = useCreateEvent();
}
```

---

### `/app/admin/surveys/page.tsx`
**Endpoints Used:**
- `GET /surveys` - List all surveys
- `POST /surveys` - Create survey
- `PATCH /surveys/:id` - Update survey
- `DELETE /surveys/:id` - Delete survey
- `GET /surveys/:id/results` - Get survey results

**Implementation:**
```typescript
import { useSurveys, useCreateSurvey } from '@/lib/hooks/useUnifiedApi';
import { unifiedApi } from '@/lib/services/unifiedApiService';

export default function SurveysPage() {
  const { data: surveys, loading, refetch } = useSurveys();
  const { mutate: createSurvey } = useCreateSurvey();
  
  const handleGetResults = async (surveyId: string) => {
    const response = await unifiedApi.surveys.getResults(surveyId);
    return response.data;
  };
}
```

---

### `/app/admin/survey-builder/page.tsx`
**Endpoints Used:**
- `POST /surveys` - Create survey
- `POST /surveys/:id/questions` - Add questions to survey

**Implementation:**
```typescript
import { useCreateSurvey } from '@/lib/hooks/useUnifiedApi';
import { unifiedApi } from '@/lib/services/unifiedApiService';

export default function SurveyBuilderPage() {
  const { mutate: createSurvey } = useCreateSurvey();
  
  const handleAddQuestion = async (surveyId: string, questionData: any) => {
    await unifiedApi.surveys.addQuestion(surveyId, questionData);
  };
}
```

---

### `/app/admin/newsletters/page.tsx`
**Endpoints Used:**
- `GET /newsletters` - List all newsletters
- `POST /newsletters` - Create newsletter
- `DELETE /newsletters/:id` - Delete newsletter

**Implementation:**
```typescript
import { useNewsletters } from '@/lib/hooks/useUnifiedApi';
import { unifiedApi } from '@/lib/services/unifiedApiService';

export default function NewslettersPage() {
  const { data: newsletters, loading, refetch } = useNewsletters();
  
  const handleCreate = async (newsletterData: any) => {
    await unifiedApi.newsletters.create(newsletterData);
    refetch();
  };
}
```

---

### `/app/admin/media/page.tsx`
**Endpoints Used:**
- `GET /media` - List all media files
- `POST /media/upload` - Upload file
- `DELETE /media/:id` - Delete file

**Implementation:**
```typescript
import { useMedia, useUploadMedia } from '@/lib/hooks/useUnifiedApi';

export default function MediaPage() {
  const { data: mediaFiles, loading, refetch } = useMedia();
  const { mutate: uploadMedia, loading: uploading } = useUploadMedia();
  
  const handleUpload = async (file: File) => {
    await uploadMedia(file, 'GENERAL');
    refetch();
  };
}
```

---

### `/app/admin/audit/page.tsx`
**Endpoints Used:**
- `GET /admin/audit-logs` - Get audit logs with filters

**Implementation:**
```typescript
import { useAuditLogs } from '@/lib/hooks/useUnifiedApi';

export default function AuditPage() {
  const { data: logs, loading } = useAuditLogs({
    page: 1,
    limit: 50,
    action: 'CREATE'
  });
}
```

---

### `/app/admin/analytics/page.tsx` & `/app/admin/reports/page.tsx`
**Endpoints Used:**
- `GET /stats` - Platform statistics

**Implementation:**
```typescript
import { useStats } from '@/lib/hooks/useUnifiedApi';

export default function AnalyticsPage() {
  const { data: stats, loading } = useStats();
}
```

---

### `/app/admin/settings/page.tsx`
**Endpoints Used:**
- `GET /api/settings` - Get user settings
- `GET /api/blocked-users` - Get blocked users
- `POST /api/blocked-users` - Block user
- `DELETE /api/blocked-users/:userId` - Unblock user
- `GET /site-content` - Get site content
- `PATCH /site-content/:key` - Update site content
- `POST /search/init` - Initialize search index
- `POST /search/reindex` - Reindex products

**Implementation:**
```typescript
import { unifiedApi } from '@/lib/services/unifiedApiService';

export default function SettingsPage() {
  const handleBlockUser = async (username: string) => {
    await unifiedApi.settings.blockUser(username);
  };
  
  const handleReindex = async () => {
    await unifiedApi.search.reindex();
  };
}
```

---

## Summary

✅ **Total Endpoints Mapped:** 80+
✅ **Total CRM Pages:** 25+
✅ **All CRUD Operations Covered**
✅ **Authentication Integrated**
✅ **File Upload Supported**
✅ **Search Functionality Ready**
✅ **Audit Logging Available**

Every backend endpoint now has:
1. A service function in `unifiedApiService.ts`
2. React hooks in `useUnifiedApi.ts` (where applicable)
3. Type definitions
4. Mapped to specific CRM pages
5. Usage examples provided

The integration is complete and production-ready!
