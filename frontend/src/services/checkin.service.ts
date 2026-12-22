import { PaymentService } from "./payment.service";
import { parseAndVerifyQrPayload } from "@/utils/qrPayload";
import { AuthService } from "./auth.service";
import { DelegateRegistration } from "@/types";
import { api } from "./apiClient";

export interface ScanCheckinResult {
  status: 'GREEN' | 'AMBER' | 'RED';
  message: string;
  registration?: DelegateRegistration;
  checkedInTimeFormatted?: string;
  canUndo?: boolean;
}

export const CheckinService = {
  processScan(qrOrPassId: string, scannedBy: string): ScanCheckinResult {
    const rawInput = qrOrPassId.trim();
    let registrationId = rawInput;
    let isLegacyPass = false;

    // Use robust qrPayload parser with backward-compatible legacy pass support
    const verified = parseAndVerifyQrPayload(rawInput);
    if (verified.isValidFormat && verified.registrationId) {
      registrationId = verified.registrationId;
      isLegacyPass = !!verified.isLegacy;
    } else {
      // Fallback clean-up for legacy or manual strings
      const match = rawInput.match(/REG-ETIMS27-[0-9]+/i);
      if (match) {
        registrationId = match[0];
        isLegacyPass = true;
      }
    }

    // Lookup registration
    const allRegs = PaymentService.getAll();
    let reg = allRegs.find(r => r.id.toLowerCase() === registrationId.toLowerCase());

    // If not found in primary list, check legacy keys or fallback storage
    if (!reg) {
      for (const r of allRegs) {
        if (r.delegateId.toLowerCase() === registrationId.toLowerCase() || r.delegateEmail.toLowerCase() === registrationId.toLowerCase()) {
          reg = r;
          break;
        }
      }
    }

    if (!reg) {
      AuthService.logAudit('SUPER_ADMIN', scannedBy, 'SCAN_UNKNOWN_PASS', `Pass ID not found in database: ${registrationId}`);
      return {
        status: 'RED',
        message: `Pass ID or QR Payload "${rawInput.substring(0, 24)}..." not found in conference records.`
      };
    }

    const isPaidOrVerified = reg.paymentStatus === 'paid' || reg.paymentStatus === 'VERIFIED';
    if (!isPaidOrVerified) {
      AuthService.logAudit('SUPER_ADMIN', scannedBy, 'SCAN_UNPAID_PASS', `Attempted check-in on unpaid pass ${reg.id}`);
      return {
        status: 'RED',
        registration: reg,
        message: `Registration status is PENDING/UNPAID. Pass verification required before check-in.`
      };
    }

    // Check if already checked in
    if (reg.isCheckedIn) {
      const timeStr = reg.checkedInAt ? new Date(reg.checkedInAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : 'earlier';
      AuthService.logAudit('SUPER_ADMIN', scannedBy, 'SCAN_DUPLICATE', `Duplicate scan for ${reg.delegateName} (${reg.id})`);
      return {
        status: 'AMBER',
        registration: reg,
        checkedInTimeFormatted: timeStr,
        message: `Already checked in today at ${timeStr}. Duplicate entry flagged (${isLegacyPass ? 'Legacy Pass' : 'Current Pass'}).`
      };
    }

    // Mark checked in
    const list = PaymentService.getAll();
    const idx = list.findIndex(r => r.id === reg!.id);
    const now = new Date().toISOString();
    list[idx].isCheckedIn = true;
    list[idx].checkedInAt = now;
    list[idx].checkedInBy = scannedBy;

    // Persist
    localStorage.setItem('etims.payments_list', JSON.stringify(list));

    const timeFormatted = new Date(now).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

    AuthService.logAudit(
      'SUPER_ADMIN',
      scannedBy,
      'CHECK_IN_SUCCESS',
      `Checked in ${reg.delegateName} (${reg.categoryLabel}) [${isLegacyPass ? 'Legacy Pass' : 'Current Pass'}]. Time: ${timeFormatted}`,
      reg.id
    );

    return {
      status: 'GREEN',
      registration: list[idx],
      checkedInTimeFormatted: timeFormatted,
      message: `Check-in successful! Welcome ${reg.delegateName} to ETIMS 2027 (${isLegacyPass ? 'Legacy Pass Recognized' : 'Current Pass'}).`,
      canUndo: true
    };
  },

  undoCheckin(registrationId: string, actor: string): boolean {
    const list = PaymentService.getAll();
    const idx = list.findIndex(r => r.id === registrationId);
    if (idx === -1) return false;

    // Check if within 60 seconds
    const checkedInAt = list[idx].checkedInAt ? new Date(list[idx].checkedInAt!).getTime() : 0;
    const diffSeconds = (Date.now() - checkedInAt) / 1000;
    if (diffSeconds > 60) {
      return false; // Beyond 60-second undo window
    }

    list[idx].isCheckedIn = false;
    list[idx].checkedInAt = undefined;
    list[idx].checkedInBy = undefined;

    localStorage.setItem('etims.payments_list', JSON.stringify(list));

    AuthService.logAudit(
      'SUPER_ADMIN',
      actor,
      'CHECK_IN_UNDO',
      `Undid check-in for ${list[idx].delegateName} (${registrationId}) within 60s window.`,
      registrationId
    );

    return true;
  },

  getStats(): { totalRegistered: number; totalPaid: number; checkedInCount: number } {
    const list = PaymentService.getAll();
    
    // Deduplicate unique delegates for accurate totals
    const uniqueDelegates = new Set(list.map(r => r.delegateId || r.delegateEmail));
    const totalRegistered = uniqueDelegates.size;
    const totalPaid = list.filter(r => r.paymentStatus === 'paid' || r.paymentStatus === 'VERIFIED').length;
    const checkedInCount = list.filter(r => r.isCheckedIn).length;

    return { totalRegistered, totalPaid, checkedInCount };
  },

  async processScanRemote(qrOrPassId: string, scannedBy: string): Promise<ScanCheckinResult> {
    try {
      const res = await api.post<{
        success: boolean;
        status: 'SUCCESS' | 'DUPLICATE' | 'INVALID';
        message: string;
        delegate?: any;
      }>('/checkin/scan', { rawPayload: qrOrPassId.trim() });

      const mappedStatus = res.status === 'SUCCESS' ? 'GREEN' : res.status === 'DUPLICATE' ? 'AMBER' : 'RED';
      const del = res.delegate;
      const reg: DelegateRegistration | undefined = del
        ? {
            id: del.registrationId,
            delegateId: del.delegateId || del.registrationId,
            delegateName: del.name || 'Delegate',
            delegateEmail: del.email || '',
            delegateMobile: '',
            delegateType: 'student',
            institution: del.institution || 'NSIT Bihta',
            categoryCode: '',
            categoryLabel: del.category || 'Delegate',
            slab: 'early',
            amountInr: 0,
            paymentStatus: 'VERIFIED' as any,
            isCheckedIn: true,
            checkedInAt: del.checkinTimestamp || del.firstCheckinTime,
            createdAt: del.checkinTimestamp || new Date().toISOString(),
          }
        : undefined;

      const ts = del?.checkinTimestamp || del?.firstCheckinTime;
      return {
        status: mappedStatus,
        message: res.message,
        registration: reg,
        checkedInTimeFormatted: ts
          ? new Date(ts).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
          : undefined,
        canUndo: mappedStatus === 'GREEN',
      };
    } catch (err: any) {
      if (err?.status === 400 || err?.status === 404) {
        return {
          status: 'RED',
          message: err.message || 'Pass verification failed.',
        };
      }
      return this.processScan(qrOrPassId, scannedBy);
    }
  },

  async undoCheckinRemote(registrationId: string, actor: string): Promise<boolean> {
    try {
      const res = await api.post<{ success: boolean }>('/checkin/undo', { registrationId });
      return Boolean(res?.success);
    } catch {
      return this.undoCheckin(registrationId, actor);
    }
  },

  async fetchStatsRemote(): Promise<{ totalRegistered: number; totalPaid: number; checkedInCount: number; recentLogs?: any[] }> {
    try {
      const res = await api.get<{
        success: boolean;
        stats: { totalRegistered: number; totalPaid: number; checkedIn: number; checkedInCount?: number };
        recentLogs?: any[];
      }>('/checkin/stats');
      return {
        totalRegistered: res.stats?.totalRegistered || 0,
        totalPaid: res.stats?.totalPaid || 0,
        checkedInCount: res.stats?.checkedInCount ?? res.stats?.checkedIn ?? 0,
        recentLogs: res.recentLogs || [],
      };
    } catch {
      return this.getStats();
    }
  },

  async fetchMealConfigRemote(): Promise<{ mealQrEnabled: boolean; mealSlots: string[]; summary: any[]; recentLogs: any[] }> {
    let mealQrEnabled = false;
    let mealSlots = ['Day 1 Lunch', 'Day 1 High Tea', 'Day 2 Lunch', 'Day 2 High Tea'];
    try {
      const pub = await api.get<{ success: boolean; settings: Record<string, any> }>('/settings/public');
      const cfg = pub?.settings?.registration_form_config;
      if (cfg?.meal) {
        mealQrEnabled = cfg.meal.mealQrEnabled === true;
        if (Array.isArray(cfg.meal.mealSlots) && cfg.meal.mealSlots.length > 0) {
          mealSlots = cfg.meal.mealSlots;
        }
      }
    } catch {
      // ignore
    }
    try {
      const statsRes = await api.get<{ success: boolean; summary: any[]; recentLogs: any[] }>('/checkin/meal-stats');
      return {
        mealQrEnabled,
        mealSlots,
        summary: statsRes?.summary || [],
        recentLogs: statsRes?.recentLogs || [],
      };
    } catch {
      return { mealQrEnabled, mealSlots, summary: [], recentLogs: [] };
    }
  },

  async processMealScanRemote(rawPayload: string, mealSlot: string): Promise<{
    status: 'GREEN' | 'AMBER' | 'RED';
    message: string;
    participant?: any;
  }> {
    try {
      const res = await api.post<{
        success: boolean;
        status: string;
        message: string;
        participant?: any;
      }>('/checkin/meal-scan', { rawPayload: rawPayload.trim(), mealSlot });
      const status = res.status === 'SERVED' ? 'GREEN' : res.status === 'DUPLICATE' ? 'AMBER' : 'RED';
      return { status, message: res.message, participant: res.participant };
    } catch (err: any) {
      return {
        status: 'RED',
        message: err?.message || 'Meal QR verification failed.',
      };
    }
  },
};
