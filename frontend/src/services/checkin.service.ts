import { PaymentService } from "./payment.service";
import { parseAndVerifyQrPayload } from "@/utils/qrPayload";
import { AuthService } from "./auth.service";
import { DelegateRegistration } from "@/types";

export interface ScanCheckinResult {
  status: 'GREEN' | 'AMBER' | 'RED';
  message: string;
  registration?: DelegateRegistration;
  checkedInTimeFormatted?: string;
  canUndo?: boolean;
}

export const CheckinService = {
  processScan(qrOrPassId: string, scannedBy: string): ScanCheckinResult {
    let registrationId = qrOrPassId.trim();

    // Check if it's full QR payload
    if (qrOrPassId.includes('|')) {
      const verified = parseAndVerifyQrPayload(qrOrPassId);
      if (!verified.isValidFormat || !verified.registrationId) {
        AuthService.logAudit('VOLUNTEER_COORDINATOR', scannedBy, 'QR_SCAN_INVALID', `Failed checksum or format: ${qrOrPassId}`);
        return {
          status: 'RED',
          message: verified.error || 'Invalid QR code. The pass does not match ETIMS 2027 security standards.'
        };
      }
      registrationId = verified.registrationId;
    }

    // Lookup registration
    const reg = PaymentService.getById(registrationId);
    if (!reg) {
      AuthService.logAudit('VOLUNTEER_COORDINATOR', scannedBy, 'SCAN_UNKNOWN_PASS', `Pass ID not found in database: ${registrationId}`);
      return {
        status: 'RED',
        message: `Pass ID "${registrationId}" not found in conference records.`
      };
    }

    if (reg.paymentStatus !== 'paid') {
      AuthService.logAudit('VOLUNTEER_COORDINATOR', scannedBy, 'SCAN_UNPAID_PASS', `Attempted check-in on unpaid pass ${registrationId}`);
      return {
        status: 'RED',
        registration: reg,
        message: `Registration fee payment is PENDING. Delegate must complete payment before check-in.`
      };
    }

    // Check if already checked in
    if (reg.isCheckedIn) {
      const timeStr = reg.checkedInAt ? new Date(reg.checkedInAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : 'earlier';
      AuthService.logAudit('VOLUNTEER_COORDINATOR', scannedBy, 'SCAN_DUPLICATE', `Duplicate scan for ${reg.delegateName} (${registrationId})`);
      return {
        status: 'AMBER',
        registration: reg,
        checkedInTimeFormatted: timeStr,
        message: `Already checked in today at ${timeStr}. Duplicate entry flagged.`
      };
    }

    // Mark checked in
    const list = PaymentService.getAll();
    const idx = list.findIndex(r => r.id === registrationId);
    const now = new Date().toISOString();
    list[idx].isCheckedIn = true;
    list[idx].checkedInAt = now;
    list[idx].checkedInBy = scannedBy;

    // Persist
    localStorage.setItem('etims.payments_list', JSON.stringify(list));

    const timeFormatted = new Date(now).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

    AuthService.logAudit(
      'VOLUNTEER_COORDINATOR',
      scannedBy,
      'CHECK_IN_SUCCESS',
      `Checked in ${reg.delegateName} (${reg.categoryLabel}). Time: ${timeFormatted}`,
      registrationId
    );

    return {
      status: 'GREEN',
      registration: list[idx],
      checkedInTimeFormatted: timeFormatted,
      message: `Check-in successful! Welcome ${reg.delegateName} to ETIMS 2027.`,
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
      'VOLUNTEER_COORDINATOR',
      actor,
      'CHECK_IN_UNDO',
      `Undid check-in for ${list[idx].delegateName} (${registrationId}) within 60s window.`,
      registrationId
    );

    return true;
  },

  getStats(): { totalRegistered: number; totalPaid: number; checkedInCount: number } {
    const list = PaymentService.getAll();
    const totalRegistered = list.length;
    const totalPaid = list.filter(r => r.paymentStatus === 'paid').length;
    const checkedInCount = list.filter(r => r.isCheckedIn).length;

    return { totalRegistered, totalPaid, checkedInCount };
  }
};
