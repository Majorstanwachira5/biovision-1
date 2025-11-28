# Backend API Integration Guide

## 🎯 Complete End-to-End Integration

This document provides a complete integration guide for connecting your CRM frontend with the backend API.

## 📡 API Configuration

### Base URLs
- **Production**: `http://139.59.165.92:5000`
- **Development**: `http://localhost:3000`

Configure in `.env.local`:
```bash
NEXT_PUBLIC_API_URL=http://139.59.165.92:5000
```

## 🔧 Service Architecture

All API endpoints are organized into service modules:

```
lib/services/
├── api-client.ts          # Core API client with auth
├── auth.service.ts        # Authentication
├── product.service.ts     # Products
├── outlet.service.ts      # Outlets
├── content.service.ts     # Content management
├── event.service.ts       # Events
├── newsletter.service.ts  # Newsletters
├── survey.service.ts      # Surveys
├── comment.service.ts     # Comments
├── media.service.ts       # Media uploads
├── search.service.ts      # Search
├── notification.service.ts # Notifications
├── audit.service.ts       # Audit logs
├── availability.service.ts # Product availability
├── settings.service.ts    # User settings
├── contact.service.ts     # Contact forms
├── stats.service.ts       # Statistics
├── role.service.ts        # Roles & permissions
├── submission.service.ts  # Story submissions
├── site-content.service.ts # Site content
├── health.service.ts      # Health check
└── index.ts              # Unified export
```

## 📦 Usage Examples

### 1. Authentication

#### Login Page (`app/login/page.tsx`)
```typescript
import { authService } from '@/lib/services';

async function handleLogin(email: string, password: string) {
  try {
    const response = await authService.login({ email, password });
    console.log('Logged in:', response.user);
    // Tokens are automatically stored
    router.push('/admin/dashboard');
  } catch (error) {
    console.error('Login failed:', error);
  }
}
```

#### Register Page (`app/auth/signup/page.tsx`)
```typescript
import { authService } from '@/lib/services';

async function handleRegister(data) {
  try {
    const response = await authService.register({
      email: data.email,
      password: data.password,
      first_name: data.firstName,
      last_name: data.lastName,
    });
    console.log('Registered:', response);
  } catch (error) {
    console.error('Registration failed:', error);
  }
}
```

#### OAuth Login
```typescript
// Google Login
const googleUrl = authService.getGoogleLoginUrl();
window.location.href = googleUrl;

// Facebook Login
const facebookUrl = authService.getFacebookLoginUrl();
window.location.href = facebookUrl;
```

### 2. Products Management

#### Products List Page (`app/admin/products/page.tsx`)
```typescript
'use client';
import { useProducts, useApiMutation } from '@/hooks/useApi';
import { productService } from '@/lib/services';

export default function ProductsPage() {
  const { data, loading, error, refetch } = useProducts({ page: 1, limit: 20 });
  const deleteMutation = useApiMutation(productService.deleteProduct);

  async function handleDelete(id: string) {
    try {
      await deleteMutation.mutate(id);
      refetch(); // Refresh list
    } catch (error) {
      console.error('Delete failed:', error);
    }
  }

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      {data?.data.map(product => (
        <div key={product.id}>
          <h3>{product.name}</h3>
          <p>{product.description}</p>
          <p>Price: ${product.price}</p>
          <button onClick={() => handleDelete(product.id)}>Delete</button>
        </div>
      ))}
    </div>
  );
}
```

#### Create Product Form
```typescript
import { useApiMutation } from '@/hooks/useApi';
import { productService } from '@/lib/services';

function CreateProductForm() {
  const createMutation = useApiMutation(productService.createProduct);

  async function handleSubmit(formData) {
    try {
      const product = await createMutation.mutate({
        name: formData.name,
        description: formData.description,
        price: parseFloat(formData.price),
        stock: parseInt(formData.stock),
        category: formData.category,
      });
      console.log('Product created:', product);
    } catch (error) {
      console.error('Create failed:', error);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      {/* Form fields */}
      <button type="submit" disabled={createMutation.loading}>
        {createMutation.loading ? 'Creating...' : 'Create Product'}
      </button>
    </form>
  );
}
```

### 3. Content Management

#### Content List (`app/admin/content/page.tsx`)
```typescript
'use client';
import { useContent } from '@/hooks/useApi';

export default function ContentPage() {
  const { data, loading, error } = useContent({
    page: 1,
    limit: 20,
    status: 'published'
  });

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      {data?.data.map(content => (
        <article key={content.id}>
          <h2>{content.title}</h2>
          <div dangerouslySetInnerHTML={{ __html: content.body }} />
          <span>Status: {content.status}</span>
        </article>
      ))}
    </div>
  );
}
```

#### Create/Update Content
```typescript
import { contentService } from '@/lib/services';
import { useApiMutation } from '@/hooks/useApi';

function ContentEditor({ contentId }: { contentId?: string }) {
  const createMutation = useApiMutation(contentService.createContent);
  const updateMutation = useApiMutation(contentService.updateContent);

  async function handleSave(formData) {
    const data = {
      title: formData.title,
      body: formData.body,
      excerpt: formData.excerpt,
      type: formData.type,
      status: formData.status,
    };

    if (contentId) {
      await updateMutation.mutate({ id: contentId, data });
    } else {
      await createMutation.mutate(data);
    }
  }

  return <form onSubmit={handleSave}>{/* Form fields */}</form>;
}
```

### 4. Events Management

#### Events List (`app/admin/events/page.tsx`)
```typescript
'use client';
import { useEvents } from '@/hooks/useApi';

export default function EventsPage() {
  const { data, loading, error } = useEvents({ page: 1, limit: 20 });

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      {data?.data.map(event => (
        <div key={event.id}>
          <h3>{event.title}</h3>
          <p>{event.description}</p>
          <p>Date: {new Date(event.start_date).toLocaleDateString()}</p>
          <p>Location: {event.location}</p>
        </div>
      ))}
    </div>
  );
}
```

### 5. Surveys

#### Survey Builder (`app/admin/survey-builder/page.tsx`)
```typescript
import { surveyService } from '@/lib/services';
import { useApiMutation } from '@/hooks/useApi';

function SurveyBuilder() {
  const createSurvey = useApiMutation(surveyService.createSurvey);
  const addQuestion = useApiMutation(surveyService.addQuestion);

  async function handleCreateSurvey(data) {
    const survey = await createSurvey.mutate({
      title: data.title,
      description: data.description,
      start_date: data.startDate,
      end_date: data.endDate,
    });

    // Add questions
    for (const question of data.questions) {
      await addQuestion.mutate({
        surveyId: survey.id,
        data: {
          question_text: question.text,
          question_type: question.type,
          options: question.options,
          required: question.required,
        },
      });
    }
  }

  return <div>{/* Survey builder UI */}</div>;
}
```

#### Survey Response Submission
```typescript
import { surveyService } from '@/lib/services';

async function submitSurveyResponse(surveyId: string, answers) {
  try {
    await surveyService.submitResponse(surveyId, {
      responses: answers.map(a => ({
        question_id: a.questionId,
        answer: a.value,
      })),
    });
    console.log('Survey submitted successfully');
  } catch (error) {
    console.error('Submission failed:', error);
  }
}
```

### 6. Media Upload

#### File Upload Component
```typescript
import { mediaService } from '@/lib/services';
import { useApiMutation } from '@/hooks/useApi';

function FileUploader() {
  const uploadMutation = useApiMutation(mediaService.uploadFile);

  async function handleFileUpload(file: File) {
    try {
      const result = await uploadMutation.mutate({ file, category: 'product' });
      console.log('File uploaded:', result.url);
      return result.url;
    } catch (error) {
      console.error('Upload failed:', error);
    }
  }

  return (
    <input
      type="file"
      onChange={(e) => {
        const file = e.target.files?.[0];
        if (file) handleFileUpload(file);
      }}
    />
  );
}
```

### 7. Outlets Management

#### Outlets Map (`app/admin/outlets/page.tsx`)
```typescript
'use client';
import { useOutlets } from '@/hooks/useApi';
import { outletService } from '@/lib/services';

export default function OutletsPage() {
  const { data, loading, error } = useOutlets({ page: 1, limit: 50 });

  async function findNearby(lat: number, lon: number) {
    const nearby = await outletService.getNearbyOutlets({
      latitude: lat,
      longitude: lon,
      radius: 10, // km
    });
    console.log('Nearby outlets:', nearby);
  }

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      {data?.data.map(outlet => (
        <div key={outlet.id}>
          <h3>{outlet.name}</h3>
          <p>{outlet.address}</p>
          <p>Coordinates: {outlet.latitude}, {outlet.longitude}</p>
        </div>
      ))}
    </div>
  );
}
```

### 8. Newsletters

#### Newsletter Management (`app/admin/newsletters/page.tsx`)
```typescript
import { newsletterService } from '@/lib/services';
import { useNewsletters, useApiMutation } from '@/hooks/useApi';

function NewslettersPage() {
  const { data, loading, error, refetch } = useNewsletters({ page: 1, limit: 20 });
  const createMutation = useApiMutation(newsletterService.createNewsletter);

  async function handleCreate(formData) {
    await createMutation.mutate({
      subject: formData.subject,
      body: formData.body,
      html_content: formData.htmlContent,
      scheduled_at: formData.scheduledAt,
    });
    refetch();
  }

  return <div>{/* Newsletter UI */}</div>;
}
```

#### Newsletter Subscription (Public)
```typescript
import { newsletterService } from '@/lib/services';

async function subscribeToNewsletter(email: string) {
  try {
    await newsletterService.subscribe({ email });
    alert('Subscribed successfully!');
  } catch (error) {
    console.error('Subscription failed:', error);
  }
}
```

### 9. Search

#### Product Search
```typescript
import { searchService } from '@/lib/services';

async function searchProducts(query: string) {
  try {
    const results = await searchService.searchProducts({
      query,
      filters: {
        category: 'organic',
        price_min: 10,
        price_max: 100,
      },
      page: 1,
      limit: 20,
    });
    console.log('Search results:', results);
  } catch (error) {
    console.error('Search failed:', error);
  }
}
```

### 10. Audit Logs

#### Audit Logs Page (`app/admin/audit/page.tsx`)
```typescript
'use client';
import { useAuditLogs } from '@/hooks/useApi';

export default function AuditLogsPage() {
  const { data, loading, error } = useAuditLogs({
    page: 1,
    limit: 50,
    action: 'create',
    resource: 'product',
  });

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      <table>
        <thead>
          <tr>
            <th>User</th>
            <th>Action</th>
            <th>Resource</th>
            <th>Date</th>
          </tr>
        </thead>
        <tbody>
          {data?.data.map(log => (
            <tr key={log.id}>
              <td>{log.user_id}</td>
              <td>{log.action}</td>
              <td>{log.resource}</td>
              <td>{new Date(log.created_at).toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
```

### 11. Roles & Permissions

#### Roles Management (`app/admin/roles/page.tsx`)
```typescript
'use client';
import { useRoles, useApiMutation } from '@/hooks/useApi';
import { roleService } from '@/lib/services';

export default function RolesPage() {
  const { data, loading, error, refetch } = useRoles();
  const setPermissions = useApiMutation(roleService.setRolePermissions);

  async function updatePermissions(roleId: string, permissions: string[]) {
    await setPermissions.mutate({ id: roleId, data: { permissions } });
    refetch();
  }

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      {data?.map(role => (
        <div key={role.id}>
          <h3>{role.title}</h3>
          <p>{role.description}</p>
          <p>Permissions: {role.role_permissions.join(', ')}</p>
        </div>
      ))}
    </div>
  );
}
```

### 12. Dashboard Statistics

#### Dashboard (`app/admin/dashboard/page.tsx`)
```typescript
'use client';
import { useStats } from '@/hooks/useApi';

export default function DashboardPage() {
  const { data, loading, error } = useStats();

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div className="grid grid-cols-4 gap-4">
      <div className="stat-card">
        <h3>Total Users</h3>
        <p className="text-3xl">{data?.total_users}</p>
      </div>
      <div className="stat-card">
        <h3>Total Products</h3>
        <p className="text-3xl">{data?.total_products}</p>
      </div>
      <div className="stat-card">
        <h3>Total Outlets</h3>
        <p className="text-3xl">{data?.total_outlets}</p>
      </div>
      <div className="stat-card">
        <h3>Total Events</h3>
        <p className="text-3xl">{data?.total_events}</p>
      </div>
    </div>
  );
}
```

### 13. Submissions (Stories)

#### Submissions Management (`app/admin/stories/page.tsx`)
```typescript
'use client';
import { useSubmissions, useApiMutation } from '@/hooks/useApi';
import { submissionService } from '@/lib/services';

export default function SubmissionsPage() {
  const { data, loading, error, refetch } = useSubmissions({
    page: 1,
    limit: 20,
    status: 'pending'
  });
  const updateStatus = useApiMutation(submissionService.updateStatus);

  async function handleApprove(id: string) {
    await updateStatus.mutate({
      id,
      data: { status: 'approved', feedback: 'Looks good!' }
    });
    refetch();
  }

  async function handleReject(id: string) {
    await updateStatus.mutate({
      id,
      data: { status: 'rejected', feedback: 'Needs improvement' }
    });
    refetch();
  }

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      {data?.data.map(submission => (
        <div key={submission.id}>
          <h3>{submission.title}</h3>
          <p>{submission.content}</p>
          <button onClick={() => handleApprove(submission.id)}>Approve</button>
          <button onClick={() => handleReject(submission.id)}>Reject</button>
        </div>
      ))}
    </div>
  );
}
```

### 14. Contact Form

#### Contact Page (Public)
```typescript
import { contactService } from '@/lib/services';

async function handleContactSubmit(formData) {
  try {
    await contactService.submitContact({
      name: formData.name,
      email: formData.email,
      subject: formData.subject,
      message: formData.message,
      phone: formData.phone,
    });
    alert('Message sent successfully!');
  } catch (error) {
    console.error('Submission failed:', error);
  }
}
```

#### Contact Submissions Admin (`app/admin/contact/page.tsx`)
```typescript
'use client';
import { useContacts } from '@/hooks/useApi';

export default function ContactSubmissionsPage() {
  const { data, loading, error } = useContacts({ page: 1, limit: 20 });

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      {data?.data.map(contact => (
        <div key={contact.id}>
          <h4>{contact.name} ({contact.email})</h4>
          <p><strong>Subject:</strong> {contact.subject}</p>
          <p>{contact.message}</p>
          <span>Status: {contact.status}</span>
        </div>
      ))}
    </div>
  );
}
```

### 15. Site Content Management

#### Site Content Editor (`app/admin/settings/site-content/page.tsx`)
```typescript
import { useSiteContent, useApiMutation } from '@/hooks/useApi';
import { siteContentService } from '@/lib/services';

function SiteContentEditor() {
  const { data, loading, error, refetch } = useSiteContent();
  const updateMutation = useApiMutation(siteContentService.updateSiteContent);

  async function handleUpdate(key: string, value: string) {
    await updateMutation.mutate({ key, data: { value } });
    refetch();
  }

  return <div>{/* Site content editor UI */}</div>;
}
```

## 🔐 Authentication Flow

1. User logs in via `authService.login()`
2. Tokens are automatically stored in localStorage
3. All subsequent API calls include the auth token
4. Token is validated on each request
5. If token expires, user is redirected to login

## 🎨 Error Handling

All services throw errors that can be caught:

```typescript
try {
  const data = await api.products.getProducts();
} catch (error) {
  if (error instanceof Error) {
    console.error('Error:', error.message);
    // Show user-friendly error message
  }
}
```

## 📊 State Management Pattern

Use React hooks for automatic state management:

```typescript
const { data, loading, error, refetch } = useProducts();

// data: API response
// loading: boolean
// error: string | null
// refetch: () => void - refresh data
```

## 🔄 Real-time Updates

After mutations, refresh data:

```typescript
const { data, refetch } = useProducts();
const deleteMutation = useApiMutation(productService.deleteProduct);

async function handleDelete(id: string) {
  await deleteMutation.mutate(id);
  refetch(); // Refresh the list
}
```

## 📝 Form Submission Pattern

```typescript
import { useApiMutation } from '@/hooks/useApi';
import { productService } from '@/lib/services';

function ProductForm() {
  const mutation = useApiMutation(productService.createProduct);

  async function handleSubmit(e) {
    e.preventDefault();
    const formData = new FormData(e.target);

    try {
      await mutation.mutate({
        name: formData.get('name'),
        price: parseFloat(formData.get('price')),
        // ... other fields
      });
      alert('Success!');
    } catch (error) {
      alert('Error: ' + error.message);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      {/* Form fields */}
      <button type="submit" disabled={mutation.loading}>
        {mutation.loading ? 'Saving...' : 'Save'}
      </button>
      {mutation.error && <p className="error">{mutation.error}</p>}
    </form>
  );
}
```

## 🚀 Quick Start Checklist

- [x] All service files created
- [x] All types defined
- [x] React hooks created
- [x] Error handling implemented
- [x] Auth token management
- [x] File upload support
- [x] Pagination support

## 📚 API Endpoint Summary

| Module | Endpoints | CRM Pages |
|--------|-----------|-----------|
| Auth | Login, Register, OAuth | `/login`, `/auth/signup` |
| Products | CRUD + List | `/admin/products` |
| Outlets | CRUD + Nearby | `/admin/outlets` |
| Content | CRUD + List | `/admin/content` |
| Events | CRUD + List | `/admin/events` |
| Newsletters | CRUD + Subscribe | `/admin/newsletters` |
| Surveys | CRUD + Questions + Responses | `/admin/surveys`, `/admin/survey-builder` |
| Comments | CRUD + Status | Content pages |
| Media | Upload + List + Delete | `/admin/media` |
| Search | Search + Reindex | Search components |
| Audit | Logs | `/admin/audit` |
| Roles | CRUD + Permissions | `/admin/roles` |
| Submissions | CRUD + Status | `/admin/stories` |
| Stats | Dashboard stats | `/admin/dashboard` |
| Contact | Submit + List | Contact form, `/admin/contact` |
| Site Content | CRUD | `/admin/settings` |

## ✅ Integration Complete

All 60+ endpoints are now integrated and ready to use. Simply import the services or hooks and start using them in your CRM pages!
