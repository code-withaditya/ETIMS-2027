import { api } from './apiClient';
import { BROCHURE_DATA, Milestone, FeeStructure } from '@/data/brochureData';
import { STORE_KEYS } from '@/config/store-keys';
import { StorageService } from './storage.service';
import { Announcement } from '@/types';

export interface PublicSettingsPayload {
  settings: Record<string, any>;
  counts: {
    delegates: number;
    volunteers: number;
  };
}

export const CmsService = {
  async fetchPublicSettings(): Promise<PublicSettingsPayload> {
    const res = await api.get<{ success: boolean; settings: Record<string, any>; counts: { delegates: number; volunteers: number } }>(
      '/settings/public'
    );
    const settings = res.settings || {};

    if (typeof window !== 'undefined') {
      if (settings.registration_controls) {
        localStorage.setItem('etims_reg_open', String(settings.registration_controls.isOpen ?? true));
        localStorage.setItem('etims_reg_limit', String(settings.registration_controls.maxLimit ?? 500));
        localStorage.setItem('etims_reg_closed_msg', settings.registration_controls.closedMsg || '');
      }
      if (settings.bank_upi_settings) {
        localStorage.setItem('etims_gateway_mode', settings.bank_upi_settings.gatewayMode || 'bank_transfer');
        localStorage.setItem('etims_bank_name', settings.bank_upi_settings.bankName || '');
        localStorage.setItem('etims_bank_acc', settings.bank_upi_settings.bankAccNo || '');
        localStorage.setItem('etims_bank_ifsc', settings.bank_upi_settings.bankIfsc || '');
        localStorage.setItem('etims_bank_upi', settings.bank_upi_settings.upiId || '');
        if (settings.bank_upi_settings.qrCodeUrl !== undefined) {
          localStorage.setItem('etims_bank_qr', settings.bank_upi_settings.qrCodeUrl || '');
        }
      }
      if (settings.volunteer_controls) {
        localStorage.setItem('etims_volunteer_reg_open', String(settings.volunteer_controls.isOpen ?? true));
        localStorage.setItem('etims_volunteer_max_limit', String(settings.volunteer_controls.maxLimit ?? 100));
        localStorage.setItem('etims_volunteer_closed_msg', settings.volunteer_controls.closedMsg || '');
        localStorage.setItem('etims_volunteer_limit_msg', settings.volunteer_controls.limitMsg || '');
      }
      if (settings.landing_notice) {
        localStorage.setItem('etims.landingNotice', JSON.stringify(settings.landing_notice));
      }
      if (Array.isArray(settings.notice_history)) {
        localStorage.setItem('etims.noticeHistory', JSON.stringify(settings.notice_history));
      }
      if (Array.isArray(settings.certificate_categories)) {
        localStorage.setItem('etims.cert_categories_config', JSON.stringify(settings.certificate_categories));
      }
      if (settings.award_assignments) {
        localStorage.setItem('etims.award_assignments', JSON.stringify(settings.award_assignments));
      }
      if (settings.ai_settings !== undefined) {
        localStorage.setItem(
          'etims_ai_paper_review_enabled',
          String(settings.ai_settings.aiPaperReviewEnabled ?? true)
        );
      }
    }

    return { settings, counts: res.counts || { delegates: 0, volunteers: 0 } };
  },

  async saveSetting(key: string, value: any): Promise<void> {
    await api.put(`/settings/${encodeURIComponent(key)}`, { value });
  },

  async fetchMilestones(): Promise<Milestone[]> {
    const res = await api.get<{ success: boolean; milestones: Milestone[] }>('/milestones');
    const list = res.milestones && res.milestones.length > 0 ? res.milestones : BROCHURE_DATA.milestones;
    StorageService.set(STORE_KEYS.MILESTONES, list);
    return list;
  },

  async saveMilestonesBulk(milestones: Milestone[]): Promise<Milestone[]> {
    const res = await api.put<{ success: boolean; milestones: Milestone[] }>('/milestones/bulk', { milestones });
    StorageService.set(STORE_KEYS.MILESTONES, res.milestones);
    return res.milestones;
  },

  async resetMilestones(): Promise<Milestone[]> {
    const res = await api.post<{ success: boolean; milestones: Milestone[] }>('/milestones/reset', {});
    StorageService.set(STORE_KEYS.MILESTONES, res.milestones);
    return res.milestones;
  },

  async fetchFees(): Promise<FeeStructure[]> {
    const res = await api.get<{ success: boolean; feeStructure: FeeStructure[] }>('/fees');
    const list = res.feeStructure && res.feeStructure.length > 0 ? res.feeStructure : BROCHURE_DATA.feeStructure;
    StorageService.set(STORE_KEYS.FEE_STRUCTURE, list);
    return list;
  },

  async saveFeesBulk(feeStructure: FeeStructure[]): Promise<FeeStructure[]> {
    const res = await api.put<{ success: boolean; feeStructure: FeeStructure[] }>('/fees/bulk', { feeStructure });
    StorageService.set(STORE_KEYS.FEE_STRUCTURE, res.feeStructure);
    return res.feeStructure;
  },

  async resetFees(): Promise<FeeStructure[]> {
    const res = await api.post<{ success: boolean; feeStructure: FeeStructure[] }>('/fees/reset', {});
    StorageService.set(STORE_KEYS.FEE_STRUCTURE, res.feeStructure);
    return res.feeStructure;
  },

  async fetchAnnouncements(): Promise<Announcement[]> {
    const res = await api.get<{ success: boolean; announcements: any[] }>('/announcements');
    const mapped: Announcement[] = (res.announcements || []).map((a) => ({
      id: a.id,
      title: a.title,
      content: a.content,
      category: a.category,
      date: a.date,
      isTicker: Boolean(a.is_ticker ?? a.isTicker),
      isEmergency: Boolean(a.is_emergency ?? a.isEmergency),
    }));
    if (mapped.length > 0) {
      StorageService.set(STORE_KEYS.ANNOUNCEMENTS, mapped);
    }
    return mapped;
  },
};
