# API Integration Mapping

## Complete Endpoint → CRM Page Mapping

### Authentication Endpoints

| Method | Endpoint | Service Function | CRM Page | Usage |
|--------|----------|------------------|----------|-------|
| POST | `/auth/login` | `authService.login()` | `/login` | User login |
| POST | `/auth/register` | `authService.register()` | `/auth/signup` | User registration |
| POST | `/auth/verify-otp` | `authService.verifyOTP()` | `/auth/verify` | OTP verification |
| GET | `/auth/google` | `authService.getGoogleLoginUrl()` | `/login` | Google OAuth |
| GET | `/auth/google/callback` | Auto-handled | - | OAuth callback |
| GET | `/auth/facebook` | `authService.getFacebookLoginUrl()` | `/login` | Facebook OAuth |
| GET | `/auth/facebook/callback` | Auto-handled | - | OAuth callback |

### Product Endpoints

| Method | Endpoint | Service Function | Hook | CRM Page |
|--------|----------|------------------|------|----------|
| GET | `/products` | `productService.getProducts()` | `useProducts()` | `/admin/products` |
| GET | `/products/{id}` | `productService.getProduct(id)` | `useProduct(id)` | `/admin/products/[id]` |
| POST | `/products` | `productService.createProduct()` | `useApiMutation()` | `/admin/products/new` |
| PATCH | `/products/{id}` | `productService.updateProduct()` | `useApiMutation()` | `/admin/products/[id]/edit` |
| DELETE | `/products/{id}` | `productService.deleteProduct()` | `useApiMutation()` | `/admin/products` |

### Outlet Endpoints

| Method | Endpoint | Service Function | Hook | CRM Page |
|--------|----------|------------------|------|----------|
| GET | `/outlets` | `outletService.getOutlets()` | `useOutlets()` | `/admin/outlets` |
| GET | `/outlets/nearby` | `outletService.getNearbyOutlets()` | - | `/admin/outlets/map` |
| GET | `/outlets/{id}` | `outletService.getOutlet(id)` | `useOutlet(id)` | `/admin/outlets/[id]` |
| POST | `/outlets` | `outletService.createOutlet()` | `useApiMutation()` | `/admin/outlets/new` |
| PATCH | `/outlets/{id}` | `outletService.updateOutlet()` | `useApiMutation()` | `/admin/outlets/[id]/edit` |
| DELETE | `/outlets/{id}` | `outletService.deleteOutlet()` | `useApiMutation()` | `/admin/outlets` |

### Content Endpoints

| Method | Endpoint | Service Function | Hook | CRM Page |
|--------|----------|------------------|------|----------|
| GET | `/content` | `contentService.getContent()` | `useContent()` | `/admin/content` |
| GET | `/content/{id}` | `contentService.getContentById(id)` | `useContentById(id)` | `/admin/content/[id]` |
| POST | `/content` | `contentService.createContent()` | `useApiMutation()` | `/admin/content/new` |
| PATCH | `/content/{id}` | `contentService.updateContent()` | `useApiMutation()` | `/admin/content/[id]/edit` |
| DELETE | `/content/{id}` | `contentService.deleteContent()` | `useApiMutation()` | `/admin/content` |

### Event Endpoints

| Method | Endpoint | Service Function | Hook | CRM Page |
|--------|----------|------------------|------|----------|
| GET | `/events` | `eventService.getEvents()` | `useEvents()` | `/admin/events` |
| GET | `/events/{id}` | `eventService.getEvent(id)` | `useEvent(id)` | `/admin/events/[id]` |
| POST | `/events` | `eventService.createEvent()` | `useApiMutation()` | `/admin/events/new` |
| PATCH | `/events/{id}` | `eventService.updateEvent()` | `useApiMutation()` | `/admin/events/[id]/edit` |
| DELETE | `/events/{id}` | `eventService.deleteEvent()` | `useApiMutation()` | `/admin/events` |

### Newsletter Endpoints

| Method | Endpoint | Service Function | Hook | CRM Page |
|--------|----------|------------------|------|----------|
| POST | `/newsletters/subscribe` | `newsletterService.subscribe()` | - | Public newsletter form |
| POST | `/newsletters/unsubscribe` | `newsletterService.unsubscribe()` | - | Unsubscribe page |
| GET | `/newsletters` | `newsletterService.getNewsletters()` | `useNewsletters()` | `/admin/newsletters` |
| GET | `/newsletters/{id}` | `newsletterService.getNewsletter(id)` | `useNewsletter(id)` | `/admin/newsletters/[id]` |
| POST | `/newsletters` | `newsletterService.createNewsletter()` | `useApiMutation()` | `/admin/newsletters/new` |
| PATCH | `/newsletters/{id}` | `newsletterService.updateNewsletter()` | `useApiMutation()` | `/admin/newsletters/[id]/edit` |
| DELETE | `/newsletters/{id}` | `newsletterService.deleteNewsletter()` | `useApiMutation()` | `/admin/newsletters` |

### Survey Endpoints

| Method | Endpoint | Service Function | Hook | CRM Page |
|--------|----------|------------------|------|----------|
| GET | `/surveys` | `surveyService.getSurveys()` | `useSurveys()` | `/admin/surveys` |
| GET | `/surveys/{id}` | `surveyService.getSurvey(id)` | `useSurvey(id)` | `/admin/surveys/[id]` |
| POST | `/surveys` | `surveyService.createSurvey()` | `useApiMutation()` | `/admin/survey-builder` |
| PATCH | `/surveys/{id}` | `surveyService.updateSurvey()` | `useApiMutation()` | `/admin/surveys/[id]/edit` |
| DELETE | `/surveys/{id}` | `surveyService.deleteSurvey()` | `useApiMutation()` | `/admin/surveys` |
| POST | `/surveys/{id}/questions` | `surveyService.addQuestion()` | `useApiMutation()` | `/admin/survey-builder` |
| POST | `/surveys/{id}/responses` | `surveyService.submitResponse()` | `useApiMutation()` | Public survey page |
| GET | `/surveys/{id}/results` | `surveyService.getResults()` | `useSurveyResults(id)` | `/admin/surveys/[id]/results` |

### Comment Endpoints

| Method | Endpoint | Service Function | Hook | CRM Page |
|--------|----------|------------------|------|----------|
| GET | `/content/{contentId}/comments` | `commentService.getComments()` | `useComments(contentId)` | Content detail pages |
| POST | `/content/{contentId}/comments` | `commentService.createComment()` | `useApiMutation()` | Content detail pages |
| PATCH | `/comments/{id}/status` | `commentService.updateStatus()` | `useApiMutation()` | `/admin/content/comments` |
| DELETE | `/comments/{id}` | `commentService.deleteComment()` | `useApiMutation()` | `/admin/content/comments` |

### Media Endpoints

| Method | Endpoint | Service Function | Hook | CRM Page |
|--------|----------|------------------|------|----------|
| POST | `/media/upload` | `mediaService.uploadFile()` | `useApiMutation()` | All forms with file upload |
| GET | `/media` | `mediaService.getMedia()` | `useMedia()` | `/admin/media` |
| GET | `/media/{id}` | `mediaService.getMediaById(id)` | - | Media detail |
| DELETE | `/media/{id}` | `mediaService.deleteMedia()` | `useApiMutation()` | `/admin/media` |

### Search Endpoints

| Method | Endpoint | Service Function | CRM Page |
|--------|----------|------------------|----------|
| GET | `/search` | `searchService.searchProducts()` | Search components |
| POST | `/search/init` | `searchService.initializeIndex()` | `/admin/settings/search` |
| POST | `/search/reindex` | `searchService.reindexProducts()` | `/admin/settings/search` |

### Notification Endpoints

| Method | Endpoint | Service Function | CRM Page |
|--------|----------|------------------|----------|
| POST | `/notifications/send-email` | `notificationService.sendEmail()` | `/admin/notifications` |

### Audit Endpoints

| Method | Endpoint | Service Function | Hook | CRM Page |
|--------|----------|------------------|------|----------|
| GET | `/admin/audit-logs` | `auditService.getAuditLogs()` | `useAuditLogs()` | `/admin/audit` |

### Outlet Product Availability Endpoints

| Method | Endpoint | Service Function | Hook | CRM Page |
|--------|----------|------------------|------|----------|
| GET | `/outlet-product-availability` | `availabilityService.getAvailability()` | `useAvailability()` | `/admin/outlets/availability` |
| GET | `/outlet-product-availability/{id}` | `availabilityService.getAvailabilityById()` | - | Availability detail |
| POST | `/outlet-product-availability` | `availabilityService.createAvailability()` | `useApiMutation()` | `/admin/outlets/availability/new` |
| PUT | `/outlet-product-availability/{id}` | `availabilityService.updateAvailability()` | `useApiMutation()` | `/admin/outlets/availability/[id]` |
| DELETE | `/outlet-product-availability/{id}` | `availabilityService.deleteAvailability()` | `useApiMutation()` | `/admin/outlets/availability` |

### Settings Endpoints

| Method | Endpoint | Service Function | Hook | CRM Page |
|--------|----------|------------------|------|----------|
| GET | `/api/settings` | `settingsService.getSettings()` | `useSettings()` | `/admin/settings` |
| GET | `/api/blocked-users` | `settingsService.getBlockedUsers()` | `useBlockedUsers()` | `/admin/settings/blocked` |
| POST | `/api/blocked-users` | `settingsService.blockUser()` | `useApiMutation()` | User management |
| DELETE | `/api/blocked-users/{userId}` | `settingsService.unblockUser()` | `useApiMutation()` | User management |

### Contact Endpoints

| Method | Endpoint | Service Function | Hook | CRM Page |
|--------|----------|------------------|------|----------|
| POST | `/contact` | `contactService.submitContact()` | - | Public contact form |
| GET | `/contact` | `contactService.getContacts()` | `useContacts()` | `/admin/contact` |
| GET | `/contact/{id}` | `contactService.getContact(id)` | `useContact(id)` | `/admin/contact/[id]` |

### Stats Endpoints

| Method | Endpoint | Service Function | Hook | CRM Page |
|--------|----------|------------------|------|----------|
| GET | `/stats` | `statsService.getStats()` | `useStats()` | `/admin/dashboard` |

### Role Endpoints

| Method | Endpoint | Service Function | Hook | CRM Page |
|--------|----------|------------------|------|----------|
| GET | `/roles` | `roleService.getRoles()` | `useRoles()` | `/admin/roles` |
| GET | `/roles/{id}` | `roleService.getRole(id)` | `useRole(id)` | `/admin/roles/[id]` |
| POST | `/roles` | `roleService.createRole()` | `useApiMutation()` | `/admin/roles/new` |
| PATCH | `/roles/{id}` | `roleService.updateRole()` | `useApiMutation()` | `/admin/roles/[id]/edit` |
| DELETE | `/roles/{id}` | `roleService.deleteRole()` | `useApiMutation()` | `/admin/roles` |
| GET | `/roles/{id}/permissions` | `roleService.getRolePermissions()` | `useRolePermissions(id)` | `/admin/roles/[id]/permissions` |
| POST | `/roles/{id}/permissions` | `roleService.setRolePermissions()` | `useApiMutation()` | `/admin/roles/[id]/permissions` |

### Submission Endpoints

| Method | Endpoint | Service Function | Hook | CRM Page |
|--------|----------|------------------|------|----------|
| GET | `/submissions` | `submissionService.getSubmissions()` | `useSubmissions()` | `/admin/stories` |
| GET | `/submissions/my` | `submissionService.getMySubmissions()` | `useMySubmissions()` | User dashboard |
| GET | `/submissions/{id}` | `submissionService.getSubmission(id)` | `useSubmission(id)` | `/admin/stories/[id]` |
| POST | `/submissions` | `submissionService.createSubmission()` | `useApiMutation()` | Public submission form |
| PATCH | `/submissions/{id}/status` | `submissionService.updateStatus()` | `useApiMutation()` | `/admin/stories` |
| DELETE | `/submissions/{id}` | `submissionService.deleteSubmission()` | `useApiMutation()` | `/admin/stories` |

### Site Content Endpoints

| Method | Endpoint | Service Function | Hook | CRM Page |
|--------|----------|------------------|------|----------|
| GET | `/site-content` | `siteContentService.getAllSiteContent()` | `useSiteContent()` | `/admin/settings/site-content` |
| GET | `/site-content/{key}` | `siteContentService.getSiteContent(key)` | `useSiteContent(key)` | Site content editor |
| POST | `/site-content` | `siteContentService.createSiteContent()` | `useApiMutation()` | `/admin/settings/site-content/new` |
| PATCH | `/site-content/{key}` | `siteContentService.updateSiteContent()` | `useApiMutation()` | `/admin/settings/site-content` |
| DELETE | `/site-content/{key}` | `siteContentService.deleteSiteContent()` | `useApiMutation()` | `/admin/settings/site-content` |

### Health Check

| Method | Endpoint | Service Function | CRM Page |
|--------|----------|------------------|----------|
| GET | `/` | `healthService.checkHealth()` | System status page |

## Import Patterns

### Using Services Directly
```typescript
import { productService } from '@/lib/services';

const products = await productService.getProducts();
```

### Using Hooks
```typescript
import { useProducts } from '@/hooks/useApi';

const { data, loading, error, refetch } = useProducts();
```

### Using Mutations
```typescript
import { useApiMutation } from '@/hooks/useApi';
import { productService } from '@/lib/services';

const mutation = useApiMutation(productService.createProduct);
await mutation.mutate(productData);
```

### Using Unified API Object
```typescript
import { api } from '@/lib/services';

const products = await api.products.getProducts();
const events = await api.events.getEvents();
const stats = await api.stats.getStats();
```

## Quick Reference

**Total Endpoints Integrated**: 60+

**Service Files**: 19
**Type Definitions**: 100+
**React Hooks**: 25+

All endpoints are production-ready and include:
- ✅ Type safety
- ✅ Error handling
- ✅ Authentication
- ✅ Request/Response types
- ✅ React hooks
- ✅ Pagination support
- ✅ File upload support
