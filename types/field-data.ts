/**
 * Field Data Types for CRM
 * Extended field data types with admin/management capabilities
 */

// Re-export common enums and types
export enum SubmissionStatus {
  DRAFT = 'DRAFT',
  SUBMITTED = 'SUBMITTED',
  PENDING_REVIEW = 'PENDING_REVIEW',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

export enum CropType {
  MAIZE = 'MAIZE',
  WHEAT = 'WHEAT',
  RICE = 'RICE',
  BEANS = 'BEANS',
  VEGETABLES = 'VEGETABLES',
  FRUITS = 'FRUITS',
  OTHER = 'OTHER',
}

export enum LivestockType {
  CATTLE = 'CATTLE',
  GOAT = 'GOAT',
  SHEEP = 'SHEEP',
  POULTRY = 'POULTRY',
  PIG = 'PIG',
  OTHER = 'OTHER',
}

export enum HealthStatus {
  EXCELLENT = 'EXCELLENT',
  GOOD = 'GOOD',
  FAIR = 'FAIR',
  POOR = 'POOR',
  CRITICAL = 'CRITICAL',
}

// Admin-specific submission interface with review capabilities
export interface FieldDataSubmissionAdmin {
  id: string;
  userId: string;
  projectId?: string;
  formTemplateId?: string;
  status: SubmissionStatus;
  location: {
    latitude: number;
    longitude: number;
    gpsAccuracy?: number;
    location?: string;
  };
  formData: Record<string, any>;
  photoUrls?: string[];
  attachmentUrls?: string[];
  qualityScore?: number;
  reviewedBy?: string;
  reviewedAt?: string;
  reviewNotes?: string;
  submittedAt: string;
  createdAt: string;
  updatedAt: string;
  user?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  project?: {
    id: string;
    name: string;
  };
}

export interface UpdateSubmissionStatusDto {
  status: SubmissionStatus;
  reviewNotes?: string;
}

export interface BulkApprovalDto {
  submissionIds: string[];
  status: SubmissionStatus;
  reviewNotes?: string;
}
