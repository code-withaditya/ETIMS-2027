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
  defaultEmail: string;
  permissions: string[];
}

export const STAFF_ROLES: Record<AdminRole, RoleConfig> = {
  SUPER_ADMIN: {
    id: 'SUPER_ADMIN',
    label: 'Super Admin',
    defaultEmail: 'admin@etims2027.nsiterp.in',
    permissions: [
      'overview', 'submissions', 'delegates', 'registrations',
      'dates-fees', 'announcements', 'scan', 'ai-knowledge', 'audit-log', 'settings'
    ]
  },
  CONFERENCE_ADMIN: {
    id: 'CONFERENCE_ADMIN',
    label: 'Conference Admin / Convenor',
    defaultEmail: 'convenor@etims2027.nsiterp.in',
    permissions: [
      'overview', 'submissions', 'delegates', 'dates-fees',
      'announcements', 'scan', 'audit-log'
    ]
  },
  PAPER_COORDINATOR: {
    id: 'PAPER_COORDINATOR',
    label: 'Technical Programme / Paper Coordinator',
    defaultEmail: 'papers@etims2027.nsiterp.in',
    permissions: ['overview', 'submissions', 'dates-fees', 'audit-log']
  },
  REGISTRATION_ADMIN: {
    id: 'REGISTRATION_ADMIN',
    label: 'Registration & Finance Admin',
    defaultEmail: 'reg@etims2027.nsiterp.in',
    permissions: ['overview', 'delegates', 'registrations', 'scan', 'audit-log']
  },
  CONTENT_EDITOR: {
    id: 'CONTENT_EDITOR',
    label: 'Website & Content Editor',
    defaultEmail: 'editor@etims2027.nsiterp.in',
    permissions: ['overview', 'announcements', 'dates-fees', 'ai-knowledge']
  },
  VOLUNTEER_COORDINATOR: {
    id: 'VOLUNTEER_COORDINATOR',
    label: 'Volunteer Coordinator / Help Desk',
    defaultEmail: 'volunteer@etims2027.nsiterp.in',
    permissions: ['overview', 'scan', 'audit-log']
  }
};
