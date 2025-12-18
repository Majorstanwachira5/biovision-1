/**
 * Form Builder & Management Types for CRM
 * Complete form template creation and management
 */

export enum FormCategory {
  AGRICULTURE = 'AGRICULTURE',
  LIVESTOCK = 'LIVESTOCK',
  AGROECOLOGY = 'AGROECOLOGY',
  SURVEY = 'SURVEY',
  ASSESSMENT = 'ASSESSMENT',
  INSPECTION = 'INSPECTION',
  OTHER = 'OTHER',
}

export enum FieldType {
  TEXT = 'TEXT',
  NUMBER = 'NUMBER',
  DATE = 'DATE',
  SELECT = 'SELECT',
  MULTI_SELECT = 'MULTI_SELECT',
  RADIO = 'RADIO',
  CHECKBOX = 'CHECKBOX',
  TEXTAREA = 'TEXTAREA',
  GPS_LOCATION = 'GPS_LOCATION',
  PHOTO_UPLOAD = 'PHOTO_UPLOAD',
  FILE_UPLOAD = 'FILE_UPLOAD',
  SIGNATURE = 'SIGNATURE',
  RATING = 'RATING',
}

export interface FormFieldValidation {
  min?: number;
  max?: number;
  pattern?: string;
  message?: string;
}

export interface ConditionalLogic {
  showIf: {
    fieldId: string;
    operator: 'equals' | 'not_equals' | 'contains' | 'greater_than' | 'less_than';
    value: any;
  };
}

export interface FormField {
  id: string;
  label: string;
  type: FieldType;
  placeholder?: string;
  helpText?: string;
  required: boolean;
  order: number;
  options?: string[];
  validation?: FormFieldValidation;
  conditionalLogic?: ConditionalLogic;
}

export interface FormSection {
  id: string;
  title: string;
  description?: string;
  order: number;
  fields: FormField[];
}

export interface CreateFormTemplateDto {
  name: string;
  description?: string;
  category: FormCategory;
  version?: number;
  isActive?: boolean;
  sections: FormSection[];
}

export interface UpdateFormTemplateDto {
  name?: string;
  description?: string;
  category?: FormCategory;
  isActive?: boolean;
  sections?: FormSection[];
}

export interface FormTemplate {
  id: string;
  name: string;
  description?: string;
  category: FormCategory;
  version: number;
  isActive: boolean;
  sections: FormSection[];
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  submissionCount?: number;
}

export interface FormSubmission {
  id: string;
  templateId: string;
  userId: string;
  formData: Record<string, any>;
  submittedAt: string;
  user?: {
    firstName: string;
    lastName: string;
    email: string;
  };
}

export interface FormAnalytics {
  templateId: string;
  templateName: string;
  totalSubmissions: number;
  submissionsByMonth: {
    month: string;
    count: number;
  }[];
  averageCompletionTime?: number;
  mostUsedFields: {
    fieldId: string;
    fieldLabel: string;
    usageCount: number;
  }[];
  fieldResponseDistribution: {
    fieldId: string;
    fieldLabel: string;
    responses: {
      value: string;
      count: number;
    }[];
  }[];
}

export interface QueryFormTemplateDto {
  category?: FormCategory;
  isActive?: boolean;
  search?: string;
  createdBy?: string;
  page?: number;
  limit?: number;
}

export interface SubmissionQueryDto {
  userId?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}

export interface ExportFormat {
  format: 'CSV' | 'JSON' | 'EXCEL';
  includeMetadata?: boolean;
}
