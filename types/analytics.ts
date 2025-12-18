/**
 * Supervisor Analytics & Data Quality Types
 * For admin/supervisor dashboards and team management
 */

import type { SubmissionStatus } from './field-data';

// ============= TEAM PERFORMANCE =============

export interface TeamMember {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  profilePhoto?: string;
}

export interface TeamPerformanceMetrics {
  userId: string;
  user: TeamMember;
  totalSubmissions: number;
  approvedSubmissions: number;
  rejectedSubmissions: number;
  pendingSubmissions: number;
  averageQualityScore: number;
  submissionsThisMonth: number;
  submissionsLastMonth: number;
  trend: 'up' | 'down' | 'stable';
  lastSubmissionDate?: string;
}

export interface TeamPerformanceResponse {
  teamMembers: TeamPerformanceMetrics[];
  teamAverageQuality: number;
  totalTeamSubmissions: number;
  period: {
    startDate: string;
    endDate: string;
  };
}

// ============= PROJECT PROGRESS =============

export interface ProjectProgress {
  id: string;
  name: string;
  description?: string;
  status: 'ACTIVE' | 'COMPLETED' | 'ON_HOLD' | 'CANCELLED';
  startDate: string;
  endDate?: string;
  targetSubmissions: number;
  actualSubmissions: number;
  completionPercentage: number;
  teamSize: number;
  averageQualityScore: number;
  submissionsByStatus: {
    status: SubmissionStatus;
    count: number;
  }[];
  recentActivity: {
    date: string;
    submissionCount: number;
  }[];
}

export interface ProjectProgressResponse {
  projects: ProjectProgress[];
  totalProjects: number;
  activeProjects: number;
  completedProjects: number;
}

// ============= DATA QUALITY =============

export interface QualityScoreBreakdown {
  completenessScore: number; // 0-100
  accuracyScore: number; // 0-100
  timelinessScore: number; // 0-100
  gpsQualityScore: number; // 0-100
  photoQualityScore: number; // 0-100
  overallScore: number; // 0-100
}

export interface FieldIssue {
  fieldId: string;
  fieldLabel: string;
  issue: string;
  severity: 'low' | 'medium' | 'high';
}

export interface SubmissionQualityScore {
  submissionId: string;
  userId: string;
  projectId?: string;
  scoreBreakdown: QualityScoreBreakdown;
  issues: FieldIssue[];
  recommendations: string[];
  calculatedAt: string;
}

export interface ProjectQualityStats {
  projectId: string;
  projectName: string;
  averageQualityScore: number;
  submissionsAnalyzed: number;
  highQualityCount: number; // score >= 80
  mediumQualityCount: number; // score 60-79
  lowQualityCount: number; // score < 60
  commonIssues: {
    issue: string;
    count: number;
  }[];
  qualityTrend: {
    date: string;
    averageScore: number;
  }[];
}

export interface UserQualityStats {
  userId: string;
  userName: string;
  averageQualityScore: number;
  totalSubmissions: number;
  qualityDistribution: {
    high: number;
    medium: number;
    low: number;
  };
  improvementRate: number; // percentage
  recentScores: {
    submissionId: string;
    score: number;
    date: string;
  }[];
}

// ============= ANALYTICS QUERY PARAMETERS =============

export interface TeamPerformanceQuery {
  projectId?: string;
  startDate?: string;
  endDate?: string;
  userId?: string;
}

export interface ProjectProgressQuery {
  status?: 'ACTIVE' | 'COMPLETED' | 'ON_HOLD' | 'CANCELLED';
  startDate?: string;
  endDate?: string;
}

export interface QualityScoreQuery {
  projectId?: string;
  userId?: string;
  minScore?: number;
  maxScore?: number;
  startDate?: string;
  endDate?: string;
}

// ============= PENDING APPROVALS =============

export interface PendingApproval {
  id: string;
  submissionId: string;
  submittedBy: {
    id: string;
    name: string;
    email: string;
  };
  projectName?: string;
  submittedAt: string;
  qualityScore?: number;
  location: string;
  photoCount: number;
  daysPending: number;
  priority: 'low' | 'medium' | 'high';
}

export interface PendingApprovalsResponse {
  approvals: PendingApproval[];
  total: number;
  averageWaitTime: number; // in days
}
