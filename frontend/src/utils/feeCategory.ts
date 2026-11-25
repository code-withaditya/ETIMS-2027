import { DelegateType, StudentLevel, ConferenceRole } from "@/types";
import { BROCHURE_DATA } from "@/data/brochureData";

export interface FeeCategoryResolution {
  categoryCode: string;
  categoryLabel: string;
  note?: string;
  isConfirmedByConvenorNote: boolean;
}

/**
 * Resolves the appropriate conference fee category based on delegate profile attributes.
 */
export function resolveFeeCategory(
  delegateType: DelegateType,
  studentLevel?: StudentLevel,
  roleAtConference?: ConferenceRole
): FeeCategoryResolution {
  // If the delegate is solely an attendee or non-presenting co-author
  if (roleAtConference === 'attendee' || roleAtConference === 'co_author') {
    return {
      categoryCode: 'ATTENDEE',
      categoryLabel: 'Non-presenting co-author / attendee',
      note: 'Category rules to be confirmed by the Convenor',
      isConfirmedByConvenorNote: true
    };
  }

  if (delegateType === 'student') {
    if (studentLevel === 'ug' || studentLevel === 'diploma') {
      return {
        categoryCode: 'UG_STUDENT',
        categoryLabel: 'UG students',
        isConfirmedByConvenorNote: false
      };
    } else {
      // PG (M.Tech, MBA, etc.) or PhD scholar
      return {
        categoryCode: 'SCHOLAR_PG',
        categoryLabel: 'Research scholars / PG',
        isConfirmedByConvenorNote: false
      };
    }
  }

  if (delegateType === 'teacher') {
    return {
      categoryCode: 'FACULTY',
      categoryLabel: 'Faculty / academicians',
      isConfirmedByConvenorNote: false
    };
  }

  // Industry or other professional
  return {
    categoryCode: 'INDUSTRY',
    categoryLabel: 'Industry professionals',
    isConfirmedByConvenorNote: false
  };
}

export function getFeeDetailsByCategoryCode(code: string) {
  return BROCHURE_DATA.feeStructure.find(f => f.code === code) || BROCHURE_DATA.feeStructure[0];
}
