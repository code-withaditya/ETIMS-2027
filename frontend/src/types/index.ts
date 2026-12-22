import { AdminRole } from "@/config/roles";

export type DelegateType = 'student' | 'teacher' | 'industry';
export type ConferenceRole = 'presenting' | 'co_author' | 'attendee';
export type StudentLevel = 'diploma' | 'ug' | 'pg' | 'phd';
export type OrgType = 'industry' | 'psu_govt' | 'research_org' | 'other';
export type MealPreference = 'veg' | 'non_veg';

export interface DelegateAccount {
  id: string;
  email: string;
  mobile: string;
  password: string; // Plain/hashed in mock
  createdAt: string;
  isVerified: boolean;
  profileCompleted: boolean;
}

export interface StudentProfileFields {
  programmeLevel: StudentLevel;
  programmeBranch: string;
  yearSemester: string;
  rollNumber: string;
  guideName?: string;
}

export interface TeacherProfileFields {
  designation: string;
  department: string;
  highestQualification: string;
  employeeId?: string;
  experienceExpertise?: string;
}

export interface IndustryProfileFields {
  organisationType: OrgType;
  designation: string;
  yearsOfExperience?: string;
}

export interface DelegateProfile {
  id: string;
  delegateId: string;
  participantCode?: string;
  delegateType: DelegateType;
  fullName: string;
  email: string;
  mobile: string;
  institution: string;
  city: string;
  state: string;
  country: string;
  roleAtConference: ConferenceRole;
  tracksOfInterest: string[];
  accommodationNeeded: boolean;
  accommodationStatus?: 'PENDING' | 'APPROVED' | 'NOT_ALLOTTED';
  accommodationAllotment?: {
    hostelBlock: string;
    roomNumber: string;
    fromDate: string;
    toDate: string;
    note?: string;
    approvedBy?: string;
    approvedAt?: string;
  };
  accommodationNote?: string;
  gender?: 'male' | 'female' | 'prefer_not_say';
  arrivalDate?: string;
  departureDate?: string;
  mealPreference: MealPreference | string;
  mealNeeded?: boolean;
  accessibilityNeeds?: string;
  customFields?: Record<string, string>;
  emergencyContact?: string;
  studentDetails?: StudentProfileFields;
  teacherDetails?: TeacherProfileFields;
  industryDetails?: IndustryProfileFields;
  consentPrivacy: boolean;
  consentUpdates: boolean;
  consentAccurate: boolean;
  createdAt: string;
  updatedAt: string;
  feeCategoryCode: string; // e.g. UG_STUDENT, FACULTY, etc.
  photoUrl?: string;
  avatarStyle?: 'initials' | 'scholar' | 'tech' | 'crest';
  avatarBgColor?: 'blue' | 'navy' | 'amber' | 'green';
}

export type PaperStatus = 
  | 'submitted' 
  | 'under_screening' 
  | 'peer_review' 
  | 'accepted' 
  | 'rejected';

export interface CoAuthor {
  name: string;
  email: string;
  institution: string;
  presentingInPerson: boolean;
}

export interface PaperSubmission {
  id: string; // e.g., ETIMS27-T1-1042
  delegateId: string;
  trackId: string; // T1 to T8
  title: string;
  abstractText: string;
  wordCount: number;
  keywords: string[];
  correspondingAuthor: {
    name: string;
    email: string;
    mobile: string;
    institution: string;
    presentingInPerson: boolean;
  };
  coAuthors: CoAuthor[];
  fileName: string;
  fileSize: number;
  uploadedAt: string;
  status: PaperStatus;
  statusNote?: string;
  updatedAt: string;
}

export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'PENDING_VERIFICATION' | 'VERIFIED' | 'REJECTED' | 'NOT_VERIFIED' | 'DUPLICATE';

export interface DelegateRegistration {
  id: string; // e.g. REG-ETIMS27-8492
  delegateId: string;
  delegateName: string;
  delegateEmail: string;
  delegateMobile: string;
  delegateType: DelegateType;
  institution: string;
  categoryCode: string;
  categoryLabel: string;
  slab: 'early' | 'regular';
  amountInr: number;
  paymentStatus: PaymentStatus;
  paymentMethod?: 'upi_qr' | 'upi_id' | 'netbanking' | 'bank_transfer';
  transactionId?: string;
  screenshotUrl?: string;
  receiptNumber?: string;
  paidAt?: string;
  qrPayload?: string;
  verificationNote?: string;
  verifiedBy?: string;
  isCheckedIn: boolean;
  checkedInAt?: string;
  checkedInBy?: string;
  createdAt: string;
}

export interface OtpRecord {
  identifier: string; // Email or Mobile
  otp: string;
  expiresAt: number;
  attemptsLeft: number;
  createdAt: number;
}

export interface AdminSession {
  email: string;
  role: AdminRole;
  name: string;
  allowedRoutes?: string[];
  loginTime: number;
  expiresAt: number; // 8 hours hard expiry
  isLocked: boolean; // Idle lock or manual Alt+L
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  role: AdminRole;
  actor: string;
  action: string;
  details: string;
  targetId?: string;
}

export interface Announcement {
  id: string;
  title: string;
  category: string;
  date: string;
  content: string;
  isTicker: boolean;
  isEmergency: boolean;
  archived?: boolean;
}
