/**
 * LocalStorage keys shared across public, delegate, and admin zones.
 * Ensures consistent persistence and live cross-module reactivity.
 */

export const STORE_KEYS = {
  // Delegate session and data
  DELEGATES: 'etims.delegates',
  DELEGATE_SESSION: 'etims.delegateSession',
  DELEGATE_REGISTRATIONS: 'etims.delegateRegistrations',
  DELEGATE_PAPERS: 'etims.delegatePapers',
  OTP_STORE: 'etims.otpStore',

  // Admin authentication and locks
  ADMIN_SESSION: 'etims.adminSession',
  ADMIN_LOCK_STATE: 'etims.adminLockState',
  ADMIN_FAILED_ATTEMPTS: 'etims.adminFailedAttempts',

  // Dynamic configuration and CMS
  ANNOUNCEMENTS: 'etims.announcements',
  MILESTONES: 'etims.milestones',
  FEE_STRUCTURE: 'etims.feeStructure',
  AUDIT_LOGS: 'etims.auditLogs',
  CHECKINS: 'etims.checkins',
  AI_CHAT_HISTORY: 'etims.aiChatHistory',
  AI_KNOWLEDGE_CUSTOM: 'etims.aiKnowledgeCustom',
  CUSTOM_ADMINS: 'etims.customAdmins'
} as const;
