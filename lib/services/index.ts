/**
 * Unified API Services Export
 * Import all services from a single location
 */

export { auditService } from './audit.service';
export { authService } from './auth.service';
export { availabilityService } from './availability.service';
export { commentService } from './comment.service';
export { contactService } from './contact.service';
export { contentService } from './content.service';
export { eventService } from './event.service';
export { healthService } from './health.service';
export { mediaHelpers, mediaService } from './media.service';
export { newsletterService } from './newsletter.service';
export { notificationService } from './notification.service';
export { outletService } from './outlet.service';
export { productService } from './product.service';
export { roleService } from './role.service';
export { searchService } from './search.service';
export { settingsService } from './settings.service';
export { siteContentService } from './site-content.service';
export { statsService } from './stats.service';
export { submissionService } from './submission.service';
export { surveyService } from './survey.service';

// Re-export API client utilities
export { API_BASE_URL, apiRequest, tokenManager } from './api-client';

// Unified API object for convenience
import { auditService } from './audit.service';
import { authService } from './auth.service';
import { availabilityService } from './availability.service';
import { commentService } from './comment.service';
import { contactService } from './contact.service';
import { contentService } from './content.service';
import { eventService } from './event.service';
import { healthService } from './health.service';
import { mediaService } from './media.service';
import { newsletterService } from './newsletter.service';
import { notificationService } from './notification.service';
import { outletService } from './outlet.service';
import { productService } from './product.service';
import { roleService } from './role.service';
import { searchService } from './search.service';
import { settingsService } from './settings.service';
import { siteContentService } from './site-content.service';
import { statsService } from './stats.service';
import { submissionService } from './submission.service';
import { surveyService } from './survey.service';

export const api = {
  auth: authService,
  products: productService,
  outlets: outletService,
  content: contentService,
  events: eventService,
  newsletters: newsletterService,
  surveys: surveyService,
  comments: commentService,
  media: mediaService,
  search: searchService,
  notifications: notificationService,
  audit: auditService,
  availability: availabilityService,
  settings: settingsService,
  contact: contactService,
  stats: statsService,
  roles: roleService,
  submissions: submissionService,
  siteContent: siteContentService,
  health: healthService,
};
