/**
 * Role-Based Access Control (RBAC) definitions and demo credentials.
 */

export type AdminRole = 
  | 'SUPER_ADMIN' 
  | 'CONFERENCE_ADMIN' 
  | 'PAPER_COORDINATOR' 
  | 'REGISTRATION_ADMIN' 
  | 'CONTENT_EDITOR' 
  | 'VOLUNTEER_COORDINATOR';

export interface RoleConfig {
  id: AdminRole;
  label: string;
  description: string;
  badgeColor: string;
  allowedRoutes: string[];
  permissions: {
    canViewDashboard: boolean;
    canManageDelegates: boolean;
    canReviewSubmissions: boolean;
    canManageRegistrations: boolean;
    canScanPasses: boolean;
    canEditAnnouncements: boolean;
    canEditDatesFees: boolean;
    canViewAIKnowledge: boolean;
    canViewAuditLogs: boolean;
    canEditSettings: boolean;
  };
}

export const ROLES: Record<AdminRole, RoleConfig> = {
  SUPER_ADMIN: {
    id: 'SUPER_ADMIN',
    label: 'Super Admin',
    description: 'Full access to all modules, audit trails, and platform configurations.',
    badgeColor: 'badge-purple',
    allowedRoutes: ['/admin', '/admin/delegates', '/admin/submissions', '/admin/registrations', '/admin/scan', '/admin/announcements', '/admin/dates-fees', '/admin/ai-knowledge', '/admin/audit-log', '/admin/settings'],
    permissions: {
      canViewDashboard: true,
      canManageDelegates: true,
      canReviewSubmissions: true,
      canManageRegistrations: true,
      canScanPasses: true,
      canEditAnnouncements: true,
      canEditDatesFees: true,
      canViewAIKnowledge: true,
      canViewAuditLogs: true,
      canEditSettings: true
    }
  },
  CONFERENCE_ADMIN: {
    id: 'CONFERENCE_ADMIN',
    label: 'Conference Admin',
    description: 'Oversees schedule, dates, announcements, and brochure parameters.',
    badgeColor: 'badge-blue',
    allowedRoutes: ['/admin', '/admin/announcements', '/admin/dates-fees', '/admin/delegates', '/admin/ai-knowledge'],
    permissions: {
      canViewDashboard: true,
      canManageDelegates: true,
      canReviewSubmissions: false,
      canManageRegistrations: false,
      canScanPasses: false,
      canEditAnnouncements: true,
      canEditDatesFees: true,
      canViewAIKnowledge: true,
      canViewAuditLogs: false,
      canEditSettings: false
    }
  },
  PAPER_COORDINATOR: {
    id: 'PAPER_COORDINATOR',
    label: 'Paper Coordinator',
    description: 'Reviews track submissions, marks screening decisions, flags unregistered authors.',
    badgeColor: 'badge-amber',
    allowedRoutes: ['/admin', '/admin/submissions'],
    permissions: {
      canViewDashboard: true,
      canManageDelegates: false,
      canReviewSubmissions: true,
      canManageRegistrations: false,
      canScanPasses: false,
      canEditAnnouncements: false,
      canEditDatesFees: false,
      canViewAIKnowledge: true,
      canViewAuditLogs: false,
      canEditSettings: false
    }
  },
  REGISTRATION_ADMIN: {
    id: 'REGISTRATION_ADMIN',
    label: 'Registration Admin',
    description: 'Reconciles delegate registrations, verifies mock PhonePe payments, scans QR check-ins.',
    badgeColor: 'badge-emerald',
    allowedRoutes: ['/admin', '/admin/delegates', '/admin/registrations', '/admin/scan'],
    permissions: {
      canViewDashboard: true,
      canManageDelegates: true,
      canReviewSubmissions: false,
      canManageRegistrations: true,
      canScanPasses: true,
      canEditAnnouncements: false,
      canEditDatesFees: false,
      canViewAIKnowledge: false,
      canViewAuditLogs: false,
      canEditSettings: false
    }
  },
  CONTENT_EDITOR: {
    id: 'CONTENT_EDITOR',
    label: 'Content Editor',
    description: 'Prepares draft announcements and informational content (no publish access).',
    badgeColor: 'badge-cyan',
    allowedRoutes: ['/admin', '/admin/announcements', '/admin/ai-knowledge'],
    permissions: {
      canViewDashboard: true,
      canManageDelegates: false,
      canReviewSubmissions: false,
      canManageRegistrations: false,
      canScanPasses: false,
      canEditAnnouncements: false, // Can only view/draft
      canEditDatesFees: false,
      canViewAIKnowledge: true,
      canViewAuditLogs: false,
      canEditSettings: false
    }
  },
  VOLUNTEER_COORDINATOR: {
    id: 'VOLUNTEER_COORDINATOR',
    label: 'Volunteer Coordinator',
    description: 'On-ground delegate registration scanning and check-in pass validation only.',
    badgeColor: 'badge-teal',
    allowedRoutes: ['/admin', '/admin/scan'],
    permissions: {
      canViewDashboard: true,
      canManageDelegates: false,
      canReviewSubmissions: false,
      canManageRegistrations: false,
      canScanPasses: true,
      canEditAnnouncements: false,
      canEditDatesFees: false,
      canViewAIKnowledge: false,
      canViewAuditLogs: false,
      canEditSettings: false
    }
  }
};

export const DEMO_ADMIN_ACCOUNTS = [
  { email: 'superadmin@etims.demo', role: 'SUPER_ADMIN' as AdminRole, name: 'Prof. Super Admin' },
  { email: 'conference@etims.demo', role: 'CONFERENCE_ADMIN' as AdminRole, name: 'Dr. Conference Admin' },
  { email: 'papers@etims.demo', role: 'PAPER_COORDINATOR' as AdminRole, name: 'Dr. Paper Coordinator' },
  { email: 'registration@etims.demo', role: 'REGISTRATION_ADMIN' as AdminRole, name: 'Mr. Registration Admin' },
  { email: 'editor@etims.demo', role: 'CONTENT_EDITOR' as AdminRole, name: 'Ms. Content Editor' },
  { email: 'volunteer@etims.demo', role: 'VOLUNTEER_COORDINATOR' as AdminRole, name: 'Lead Volunteer Coordinator' }
];

export const DEMO_ADMIN_PASSWORD = 'Etims@2027';
