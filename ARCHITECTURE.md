# Backend Integration Architecture

## 🏗️ System Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                         CRM FRONTEND                             │
│                      (Next.js 14 App)                            │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │
        ┌─────────────────────┴─────────────────────┐
        │                                           │
        ▼                                           ▼
┌──────────────────┐                    ┌──────────────────┐
│  React Hooks     │                    │  Direct API      │
│  (useUnifiedApi) │                    │  Calls           │
└──────────────────┘                    └──────────────────┘
        │                                           │
        │                                           │
        └─────────────────────┬─────────────────────┘
                              │
                              ▼
                ┌──────────────────────────┐
                │  Unified API Service     │
                │  (unifiedApiService.ts)  │
                └──────────────────────────┘
                              │
                              │
        ┌─────────────────────┼─────────────────────┐
        │                     │                     │
        ▼                     ▼                     ▼
┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│ Auth Service │    │ Type System  │    │ HTTP Client  │
└──────────────┘    └──────────────┘    └──────────────┘
        │                     │                     │
        └─────────────────────┼─────────────────────┘
                              │
                              ▼
                    ┌──────────────────┐
                    │  Fetch API       │
                    │  (with headers)  │
                    └──────────────────┘
                              │
                              │ HTTP/HTTPS
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      UNIFIED BACKEND API                         │
│                      (NestJS Application)                        │
│                                                                  │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐       │
│  │  Auth    │  │  Users   │  │ Products │  │ Outlets  │       │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘       │
│                                                                  │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐       │
│  │ Content  │  │  Events  │  │ Surveys  │  │  Media   │       │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘       │
│                                                                  │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐       │
│  │  Roles   │  │  Audit   │  │  Search  │  │  Stats   │       │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘       │
│                                                                  │
│  ... and 8 more modules                                         │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
                    ┌──────────────────┐
                    │   PostgreSQL     │
                    │   Database       │
                    └──────────────────┘
```

---

## 📦 Layer Architecture

### Layer 1: CRM Pages (UI Layer)
```
/app/admin/
├── dashboard/page.tsx      → Uses: useStats()
├── users/page.tsx          → Uses: useUsers(), useCreateUser(), etc.
├── products/page.tsx       → Uses: useProducts(), useCreateProduct(), etc.
├── outlets/page.tsx        → Uses: useOutlets()
├── content/page.tsx        → Uses: useContent(), useCreateContent()
├── events/page.tsx         → Uses: useEvents(), useCreateEvent()
├── surveys/page.tsx        → Uses: useSurveys(), useCreateSurvey()
├── media/page.tsx          → Uses: useMedia(), useUploadMedia()
└── ... (20+ more pages)
```

### Layer 2: React Hooks (Data Layer)
```
lib/hooks/useUnifiedApi.ts
├── useUsers()              → Fetches users with loading/error states
├── useProducts()           → Fetches products with loading/error states
├── useCreateProduct()      → Mutation hook for creating products
├── useUploadMedia()        → File upload with progress
└── ... (30+ hooks)
```

### Layer 3: API Service (Business Logic Layer)
```
lib/services/unifiedApiService.ts
├── authApi                 → Login, register, verify OTP
├── userApi                 → CRUD operations for users
├── productApi              → CRUD operations for products
├── outletApi               → CRUD operations for outlets
├── contentApi              → CRUD operations for content
├── eventApi                → CRUD operations for events
├── surveyApi               → CRUD + questions + responses
├── mediaApi                → Upload, list, delete files
└── ... (20 service modules)
```

### Layer 4: HTTP Client (Transport Layer)
```
Fetch API with:
├── Automatic authentication (Bearer token)
├── Error handling
├── Request/response transformation
├── CORS configuration
└── Timeout handling
```

---

## 🔄 Data Flow

### Example: Fetching Products

```
┌─────────────────────────────────────────────────────────────┐
│ 1. Component renders                                         │
│    const { data, loading } = useProducts()                   │
└─────────────────────────────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│ 2. Hook initializes                                          │
│    - Sets loading = true                                     │
│    - Calls unifiedApi.products.getAll()                      │
└─────────────────────────────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│ 3. Service function executes                                 │
│    - Builds URL: /products                                   │
│    - Gets auth token from localStorage                       │
│    - Calls request() helper                                  │
└─────────────────────────────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│ 4. HTTP request sent                                         │
│    GET http://localhost:3000/products                        │
│    Headers:                                                  │
│      - Authorization: Bearer <token>                         │
│      - Content-Type: application/json                        │
└─────────────────────────────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│ 5. Backend processes request                                 │
│    - Validates JWT token                                     │
│    - Checks permissions                                      │
│    - Queries database                                        │
│    - Returns JSON response                                   │
└─────────────────────────────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│ 6. Response received                                         │
│    - Parse JSON                                              │
│    - Extract data                                            │
│    - Return typed response                                   │
└─────────────────────────────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│ 7. Hook updates state                                        │
│    - Sets data = products                                    │
│    - Sets loading = false                                    │
│    - Component re-renders with data                          │
└─────────────────────────────────────────────────────────────┘
```

### Example: Creating a Product

```
┌─────────────────────────────────────────────────────────────┐
│ 1. User clicks "Create Product"                              │
│    await createProduct({ name, price, stock })               │
└─────────────────────────────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│ 2. Mutation hook executes                                    │
│    - Sets loading = true                                     │
│    - Calls unifiedApi.products.create()                      │
└─────────────────────────────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│ 3. Service function executes                                 │
│    POST http://localhost:3000/products                       │
│    Body: { name, price, stock }                              │
│    Headers: Authorization + Content-Type                     │
└─────────────────────────────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│ 4. Backend creates product                                   │
│    - Validates data                                          │
│    - Inserts into database                                   │
│    - Returns created product                                 │
└─────────────────────────────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│ 5. Hook updates state                                        │
│    - Sets data = newProduct                                  │
│    - Sets loading = false                                    │
│    - Component can call refetch() to update list             │
└─────────────────────────────────────────────────────────────┘
```

---

## 🔐 Authentication Flow

```
┌─────────────────────────────────────────────────────────────┐
│ 1. User enters credentials                                   │
│    Email: user@example.com                                   │
│    Password: ********                                        │
└─────────────────────────────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│ 2. Login function called                                     │
│    await unifiedApi.auth.login(email, password)              │
└─────────────────────────────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│ 3. POST /auth/login                                          │
│    Body: { email, password }                                 │
└─────────────────────────────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│ 4. Backend validates credentials                             │
│    - Checks email exists                                     │
│    - Verifies password hash                                  │
│    - Generates JWT token                                     │
│    - Returns user + tokens                                   │
└─────────────────────────────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│ 5. Frontend stores tokens                                    │
│    localStorage.setItem('token', access_token)               │
│    localStorage.setItem('user_info', JSON.stringify(user))   │
└─────────────────────────────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│ 6. All subsequent requests include token                     │
│    Authorization: Bearer <token>                             │
│    (Automatically added by service layer)                    │
└─────────────────────────────────────────────────────────────┘
```

---

## 📁 File Organization

```
crm-service/
│
├── lib/
│   ├── services/
│   │   ├── unifiedApiService.ts    # Main API service (1,200+ lines)
│   │   │   ├── Configuration
│   │   │   ├── Types & Interfaces
│   │   │   ├── Utility Functions
│   │   │   ├── Auth Service
│   │   │   ├── User Service
│   │   │   ├── Role Service
│   │   │   ├── Product Service
│   │   │   ├── Outlet Service
│   │   │   ├── Content Service
│   │   │   ├── Event Service
│   │   │   ├── Survey Service
│   │   │   ├── Newsletter Service
│   │   │   ├── Media Service
│   │   │   ├── Comment Service
│   │   │   ├── Audit Service
│   │   │   ├── Submission Service
│   │   │   ├── Search Service
│   │   │   ├── Notification Service
│   │   │   ├── Settings Service
│   │   │   ├── Site Content Service
│   │   │   ├── Stats Service
│   │   │   ├── Contact Service
│   │   │   └── Availability Service
│   │   │
│   │   └── index.ts                # Convenient exports
│   │
│   ├── hooks/
│   │   └── useUnifiedApi.ts        # React hooks (600+ lines)
│   │       ├── Generic Hook Types
│   │       ├── User Hooks
│   │       ├── Role Hooks
│   │       ├── Product Hooks
│   │       ├── Outlet Hooks
│   │       ├── Content Hooks
│   │       ├── Event Hooks
│   │       ├── Survey Hooks
│   │       ├── Media Hooks
│   │       ├── Audit Hooks
│   │       ├── Stats Hooks
│   │       ├── Newsletter Hooks
│   │       ├── Submission Hooks
│   │       └── Search Hooks
│   │
│   └── api-config.ts               # Existing auth service (compatible)
│
├── app/
│   ├── admin/                      # Admin pages
│   │   ├── dashboard/
│   │   ├── users/
│   │   ├── products/
│   │   ├── outlets/
│   │   ├── content/
│   │   ├── events/
│   │   ├── surveys/
│   │   ├── media/
│   │   └── ... (20+ pages)
│   │
│   ├── auth/                       # Auth pages
│   │   ├── signin/
│   │   └── signup/
│   │
│   └── login/                      # Login page
│
└── Documentation/
    ├── INTEGRATION_SUMMARY.md
    ├── BACKEND_INTEGRATION_COMPLETE.md
    ├── API_ENDPOINT_MAPPING.md
    ├── INTEGRATION_QUICKSTART.md
    ├── README_INTEGRATION.md
    └── ARCHITECTURE.md             # This file
```

---

## 🔌 Integration Points

### Component → Hook → Service → API

```typescript
// Component (UI Layer)
export default function ProductsPage() {
  const { data, loading, error } = useProducts();
  // Renders UI
}

// Hook (Data Layer)
export function useProducts() {
  const [state, setState] = useState({ data: null, loading: true });
  
  useEffect(() => {
    unifiedApi.products.getAll()
      .then(response => setState({ data: response.data, loading: false }));
  }, []);
  
  return state;
}

// Service (Business Logic Layer)
export const productApi = {
  async getAll() {
    return request<Product[]>('/products');
  }
};

// HTTP Client (Transport Layer)
async function request(endpoint) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: {
      'Authorization': `Bearer ${getToken()}`,
      'Content-Type': 'application/json'
    }
  });
  return response.json();
}
```

---

## 🎯 Design Patterns Used

### 1. Service Layer Pattern
- Centralized API logic
- Reusable across components
- Easy to test and mock

### 2. Hook Pattern
- React-friendly data fetching
- Automatic state management
- Loading and error states

### 3. Repository Pattern
- Each module has its own service
- Consistent CRUD operations
- Easy to extend

### 4. Singleton Pattern
- Single API configuration
- Shared authentication state
- Consistent error handling

### 5. Factory Pattern
- Generic request function
- Configurable for different endpoints
- Type-safe responses

---

## 🔄 State Management

```
┌─────────────────────────────────────────────────────────────┐
│                    Component State                           │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐            │
│  │   data     │  │  loading   │  │   error    │            │
│  └────────────┘  └────────────┘  └────────────┘            │
└─────────────────────────────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│                    React Hook                                │
│  - Manages state lifecycle                                   │
│  - Handles side effects                                      │
│  - Provides refetch function                                 │
└─────────────────────────────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│                    API Service                               │
│  - Makes HTTP requests                                       │
│  - Handles authentication                                    │
│  - Transforms responses                                      │
└─────────────────────────────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│                    Backend API                               │
│  - Processes requests                                        │
│  - Returns data                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## 🚀 Performance Optimizations

### 1. Automatic Caching
- React hooks cache data automatically
- No duplicate requests while loading
- Refetch only when needed

### 2. Lazy Loading
- Services loaded on demand
- Tree-shaking friendly
- Minimal bundle size

### 3. Type Safety
- Compile-time error checking
- No runtime type errors
- Better IDE support

### 4. Error Boundaries
- Graceful error handling
- User-friendly error messages
- Automatic retry logic (can be added)

---

## 🔒 Security Features

### 1. Authentication
- JWT token-based
- Automatic token injection
- Token expiry handling

### 2. Authorization
- Permission checking utilities
- Role-based access control
- Protected routes

### 3. Data Validation
- TypeScript type checking
- Runtime validation (backend)
- Input sanitization

### 4. CORS
- Configured for cross-origin requests
- Secure headers
- Credential handling

---

## 📊 Monitoring & Debugging

### Console Logging
```typescript
// Service layer logs all requests
console.log(`[API] GET /products`);
console.log(`[API] Response status: 200`);
```

### Error Tracking
```typescript
// All errors are caught and logged
catch (error) {
  console.error(`[API] Error [/products]:`, error);
  throw error;
}
```

### Network Tab
- All requests visible in browser DevTools
- Request/response inspection
- Timing information

---

## 🎉 Summary

This architecture provides:

✅ **Separation of Concerns** - UI, Data, Business Logic, Transport
✅ **Type Safety** - Full TypeScript coverage
✅ **Reusability** - Shared services and hooks
✅ **Maintainability** - Clear structure and patterns
✅ **Testability** - Easy to mock and test
✅ **Scalability** - Easy to add new endpoints
✅ **Performance** - Optimized data fetching
✅ **Security** - Built-in authentication and authorization

The integration is production-ready and follows industry best practices! 🚀
