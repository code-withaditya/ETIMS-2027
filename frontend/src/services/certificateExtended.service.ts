import { CertificateService, CertificateCategoryConfig } from './certificate.service';
import { PaymentService } from '@/services/payment.service';
import { PaperService } from '@/services/paper.service';
import { api } from './apiClient';

export interface AwardAssignment {
  bestPaperId?: string;       // Registration ID or Delegate ID
  bestStudentPaperId?: string;
  bestPosterId?: string;
}

export const AWARD_ASSIGNMENTS_KEY = 'etims.award_assignments';

export const CertificateServiceExtended = {
  ...CertificateService,

  getAwardAssignments(): AwardAssignment {
    if (typeof window === 'undefined') return {};
    try {
      const raw = localStorage.getItem(AWARD_ASSIGNMENTS_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  },

  saveAwardAssignments(assignments: AwardAssignment): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(AWARD_ASSIGNMENTS_KEY, JSON.stringify(assignments));
  },

  getEligibleParticipantsForAward(awardKey: 'bestPaperId' | 'bestStudentPaperId' | 'bestPosterId') {
    const allRegistrations = PaymentService.getAll();
    return allRegistrations.filter(reg => {
      const isPaid = reg.paymentStatus === 'VERIFIED' || reg.paymentStatus === 'paid';
      if (!isPaid) return false;
      if (awardKey === 'bestStudentPaperId') {
        return reg.delegateType === 'student';
      }
      return true;
    });
  },

  getNetStandardParticipants(): any[] {
    const allRegistrations = PaymentService.getAll().filter(r => r.paymentStatus === 'VERIFIED' || r.paymentStatus === 'paid');
    const awards = this.getAwardAssignments();
    const excludedIds = new Set([
      awards.bestPaperId,
      awards.bestStudentPaperId,
      awards.bestPosterId
    ].filter(Boolean));

    return allRegistrations.filter(reg => !excludedIds.has(reg.id) && !excludedIds.has(reg.delegateId));
  },

  getApprovedVolunteers(): any[] {
    if (typeof window === 'undefined') return [];
    try {
      const vols = JSON.parse(localStorage.getItem('etims2027_volunteers_db') || '[]');
      return vols.filter((v: any) => v.status === 'approved' || v.status === 'active' || !v.status);
    } catch {
      return [];
    }
  },

  async fetchConfigRemote() {
    const { categories, awards } = await CertificateService.fetchConfig();
    this.saveAwardAssignments(awards || {});
    return { categories, awards: awards || {} };
  },

  async saveAwardsRemote(assignments: AwardAssignment): Promise<AwardAssignment> {
    this.saveAwardAssignments(assignments);
    const res = await api.put<{ success: boolean; awards: AwardAssignment }>('/certificates/awards', { awards: assignments });
    return res.awards || assignments;
  },
};
