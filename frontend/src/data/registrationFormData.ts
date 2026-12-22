export type FormFieldType = 'text' | 'select' | 'textarea';
export type FormSectionKey = 'personal' | 'institution' | 'student' | 'teacher' | 'industry' | 'logistics';

export interface FormFieldConfig {
  id: string;
  section: FormSectionKey;
  label: string;
  placeholder: string;
  type: FormFieldType;
  visible: boolean;
  required: boolean;
  options?: string[]; // For 'select' fields
  isCustom?: boolean;
}

export interface CategoryOptionConfig {
  id: 'student' | 'teacher' | 'industry';
  enabled: boolean;
  label: string;
  description: string;
  sectionHeading: string;
}

export interface HostelConfig {
  visible: boolean;
  available: boolean; // Admin switch: Available vs Not Available
  label: string;
  yesLabel: string;
  noLabel: string;
  shortNoteAvailable: string;
  shortNoteUnavailable: string;
  showExtraStayFields: boolean;
}

export interface MealConfig {
  askMealNeeded: boolean; // Yes/No switch to prevent food wastage
  mealNeededLabel: string;
  yesLabel: string;
  noLabel: string;
  wastageHint: string;
  menuLabel: string;
  menuOptions: string[];
  foodMenuNote: string;
  mealQrEnabled: boolean; // Admin toggle decided by teachers
  mealQrTitle: string;
  mealSlots: string[];
}

export interface RegistrationFormConfig {
  step1Title: string;
  step1Subtitle: string;
  step1ButtonText: string;
  step2Title: string;
  personalSectionTitle: string;
  institutionSectionTitle: string;
  tracksLabel: string;
  logisticsSectionTitle: string;
  step3Title: string;
  step3Subtitle: string;
  submitButtonText: string;
  consentPrivacyText: string;
  consentUpdatesText: string;
  consentAccurateText: string;
  categories: CategoryOptionConfig[];
  fields: FormFieldConfig[];
  hostel: HostelConfig;
  meal: MealConfig;
}

export const DEFAULT_REGISTRATION_FORM_CONFIG: RegistrationFormConfig = {
  step1Title: 'Select Your Participant Category',
  step1Subtitle: 'Your category determines specific profile requirements and applicable conference fee slabs.',
  step1ButtonText: 'Continue to Profile Details',
  step2Title: 'Participant Profile Form',
  personalSectionTitle: '1. Personal & Contact (Pre-Verified)',
  institutionSectionTitle: '2. Institutional Affiliation',
  tracksLabel: 'Tracks of Interest (Multi-select)',
  logisticsSectionTitle: '4. Conference Logistics & Preferences',
  step3Title: 'Review & Submit Registration',
  step3Subtitle: 'Please review your details before saving your participant profile.',
  submitButtonText: 'Save & Confirm Profile',
  consentPrivacyText: 'I consent to the processing of my profile details for conference registration, attendance certification, and programme publications at ETIMS 2027.',
  consentUpdatesText: 'Send me conference milestone alerts, submission status updates, and session notifications via email and SMS.',
  consentAccurateText: 'I confirm that all submitted institutional and academic details are accurate and verifiable.',
  categories: [
    {
      id: 'student',
      enabled: true,
      label: 'Student',
      description: 'Diploma, UG, PG scholars, and Ph.D. research candidates.',
      sectionHeading: '3. STUDENT Specific Information',
    },
    {
      id: 'teacher',
      enabled: true,
      label: 'Teacher / Faculty',
      description: 'Faculty members and academicians from colleges or universities.',
      sectionHeading: '3. TEACHER / FACULTY Specific Information',
    },
    {
      id: 'industry',
      enabled: true,
      label: 'Industry / Other',
      description: 'Corporate executives, PSU representatives, and R&D practitioners.',
      sectionHeading: '3. INDUSTRY / OTHER Specific Information',
    },
  ],
  fields: [
    { id: 'fullName', section: 'personal', label: 'Full Name (as to appear on certificate)', placeholder: 'Enter full name as on certificate', type: 'text', visible: true, required: true },
    { id: 'roleAtConference', section: 'personal', label: 'Role at Conference', placeholder: '', type: 'select', visible: true, required: true, options: ['Presenting Author (Oral / Poster)', 'Non-Presenting Co-Author', 'Attendee Only'] },
    { id: 'institution', section: 'institution', label: 'Institution / College / Organisation', placeholder: 'e.g. Netaji Subhas Institute of Technology, Bihta', type: 'text', visible: true, required: true },
    { id: 'city', section: 'institution', label: 'City', placeholder: 'e.g. Patna', type: 'text', visible: true, required: false },
    { id: 'state', section: 'institution', label: 'State / UT', placeholder: 'Bihar', type: 'text', visible: true, required: false },
    { id: 'country', section: 'institution', label: 'Country', placeholder: 'India', type: 'text', visible: true, required: false },

    // Student fields (admin can toggle any field optional/required/hidden or edit options)
    { id: 'studentLevel', section: 'student', label: 'Programme Level', placeholder: '', type: 'select', visible: true, required: false, options: ['ug:Undergraduate (B.Tech, BBA, BCA, B.Sc)', 'diploma:Polytechnic Diploma', 'pg:Post-Graduate (M.Tech, MBA, M.Sc)', 'phd:Research Scholar (Ph.D.)'] },
    { id: 'programmeBranch', section: 'student', label: 'Programme & Branch', placeholder: 'e.g. B.Tech Computer Science', type: 'text', visible: true, required: false },
    { id: 'yearSemester', section: 'student', label: 'Year / Semester', placeholder: 'e.g. 4th Year / 7th Sem', type: 'text', visible: true, required: false },
    { id: 'rollNumber', section: 'student', label: 'Roll / Enrolment Number', placeholder: 'e.g. 23NSIT0482', type: 'text', visible: true, required: false },
    { id: 'guideName', section: 'student', label: 'Research Guide / Supervisor Name (PG / Ph.D.)', placeholder: 'e.g. Prof. R. K. Sharma', type: 'text', visible: true, required: false },

    // Teacher fields
    { id: 'teacherDesignation', section: 'teacher', label: 'Designation', placeholder: 'e.g. Assistant Professor', type: 'text', visible: true, required: false },
    { id: 'teacherDepartment', section: 'teacher', label: 'Department', placeholder: 'e.g. Civil Engineering', type: 'text', visible: true, required: false },
    { id: 'highestQualification', section: 'teacher', label: 'Highest Qualification', placeholder: 'e.g. Ph.D / M.Tech', type: 'text', visible: true, required: false },
    { id: 'employeeId', section: 'teacher', label: 'Employee / Staff ID', placeholder: 'e.g. EMP-2018-49', type: 'text', visible: true, required: false },

    // Industry fields
    { id: 'orgType', section: 'industry', label: 'Organisation Type', placeholder: '', type: 'select', visible: true, required: false, options: ['industry:Corporate / Private Industry', 'psu_govt:Public Sector Undertaking (PSU) / Govt', 'research_org:National R&D Laboratory / Research Body', 'other:Other Professional Body'] },
    { id: 'industryDesignation', section: 'industry', label: 'Professional Designation', placeholder: 'e.g. Lead Engineer', type: 'text', visible: true, required: false },
  ],
  hostel: {
    visible: true,
    available: true,
    label: 'Hostel Accommodation Needed?',
    yesLabel: 'Yes, request hostel accommodation (subject to availability)',
    noLabel: 'No, I will arrange my own stay',
    shortNoteAvailable: 'Hostel accommodation is provided only if rooms are available, subject to prior confirmation.',
    shortNoteUnavailable: 'Hostel accommodation is currently not available; participants will arrange their own stay.',
    showExtraStayFields: true,
  },
  meal: {
    askMealNeeded: true,
    mealNeededLabel: 'Do you require conference meals? (Prevent Food Wastage)',
    yesLabel: 'Yes, I will take conference meals',
    noLabel: 'No, I do not require conference meals',
    wastageHint: 'Select Yes or No so we prepare the right quantity and avoid food wastage.',
    menuLabel: 'Food Menu / Meal Preference',
    menuOptions: ['Vegetarian', 'Non-Vegetarian', 'Jain / Sattvic'],
    foodMenuNote: 'Complimentary Lunch & High Tea provided on Conference Days (23–24 July 2027).',
    mealQrEnabled: false,
    mealQrTitle: 'Official Conference Meal Pass QR',
    mealSlots: ['Day 1 Lunch', 'Day 1 High Tea', 'Day 2 Lunch', 'Day 2 High Tea'],
  },
};

export function mergeRegistrationFormConfig(remote?: Partial<RegistrationFormConfig> | null): RegistrationFormConfig {
  if (!remote || typeof remote !== 'object') return DEFAULT_REGISTRATION_FORM_CONFIG;

  // Merge built-in fields by id and preserve custom fields added by admin
  const defaultFieldsMap = new Map(DEFAULT_REGISTRATION_FORM_CONFIG.fields.map((f) => [f.id, f]));
  const mergedFields: FormFieldConfig[] = [];
  const seenIds = new Set<string>();

  if (Array.isArray(remote.fields)) {
    for (const rf of remote.fields) {
      if (!rf?.id) continue;
      seenIds.add(rf.id);
      const base = defaultFieldsMap.get(rf.id);
      mergedFields.push(base ? { ...base, ...rf } : rf);
    }
  }
  for (const df of DEFAULT_REGISTRATION_FORM_CONFIG.fields) {
    if (!seenIds.has(df.id)) mergedFields.push(df);
  }

  return {
    ...DEFAULT_REGISTRATION_FORM_CONFIG,
    ...remote,
    categories:
      Array.isArray(remote.categories) && remote.categories.length > 0
        ? remote.categories
        : DEFAULT_REGISTRATION_FORM_CONFIG.categories,
    fields: mergedFields,
    hostel: {
      ...DEFAULT_REGISTRATION_FORM_CONFIG.hostel,
      ...(remote.hostel || {}),
    },
    meal: {
      ...DEFAULT_REGISTRATION_FORM_CONFIG.meal,
      ...(remote.meal || {}),
      menuOptions:
        Array.isArray(remote.meal?.menuOptions) && remote.meal!.menuOptions.length > 0
          ? remote.meal!.menuOptions
          : DEFAULT_REGISTRATION_FORM_CONFIG.meal.menuOptions,
      mealSlots:
        Array.isArray(remote.meal?.mealSlots) && remote.meal!.mealSlots.length > 0
          ? remote.meal!.mealSlots
          : DEFAULT_REGISTRATION_FORM_CONFIG.meal.mealSlots,
    },
  };
}
