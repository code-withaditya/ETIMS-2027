/**
 * Role-Based Access Control (RBAC) definitions and demo credentials.
 * Only Super Admin is seeded by default. Custom staff admins are created dynamically by Super Admin.
 */

export type AdminRole = 'SUPER_ADMIN' | 'CUSTOM_ADMIN';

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
    allowedRoutes: ['/admin', '/admin/delegates', '/admin/submissions', '/admin/registrations', '/admin/scan', '/admin/announcements', '/admin/dates-fees', '/admin/notice', '/admin/ai-knowledge', '/admin/audit-log', '/admin/settings', '/admin/staff'],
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
  CUSTOM_ADMIN: {
    id: 'CUSTOM_ADMIN',
    label: 'Staff Admin',
    description: 'Customized role with feature permissions assigned by Super Admin.',
    badgeColor: 'badge-blue',
    allowedRoutes: ['/admin'],
    permissions: {
      canViewDashboard: true,
      canManageDelegates: false,
      canReviewSubmissions: false,
      canManageRegistrations: false,
      canScanPasses: false,
      canEditAnnouncements: false,
      canEditDatesFees: false,
      canViewAIKnowledge: false,
      canViewAuditLogs: false,
      canEditSettings: false
    }
  }
};

export interface CustomAdminAccount {
  email: string;
  name: string;
  password?: string;
  allowedRoutes: string[];
  createdAt: string;
}

export const DEFAULT_SUPER_ADMIN = {
  email: 'superadmin@etims.demo',
  role: 'SUPER_ADMIN' as AdminRole,
  name: 'Prof. Super Admin'
};

export const DEMO_ADMIN_PASSWORD = 'Etims@2027';
