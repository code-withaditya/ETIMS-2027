import { DelegateRegistration, PaymentStatus } from "@/types";
import { STORE_KEYS } from "@/config/store-keys";
import { StorageService } from "./storage.service";
import { generateRegistrationId } from "@/utils/id";
import { createQrPassPayload } from "@/utils/qrPayload";
import { AuthService } from "./auth.service";

const PAYMENTS_KEY = 'etims.payments_list';

export interface ReconciliationAudit {
  id: string;
  fileName: string;
  fileContent: string;
  verifiedAt: string;
  matchedCount: number;
  totalRows: number;
  adminName: string;
}

const RECON_AUDIT_KEY = 'etims.recon_audit_list';

export const PaymentService = {
  getAll(): DelegateRegistration[] {
    return StorageService.get<DelegateRegistration[]>(PAYMENTS_KEY, []);
  },

  getReconAudits(): ReconciliationAudit[] {
    return StorageService.get<ReconciliationAudit[]>(RECON_AUDIT_KEY, []);
  },

  saveReconAudit(audit: Omit<ReconciliationAudit, 'id'>): ReconciliationAudit {
    const list = this.getReconAudits();
    const newAudit: ReconciliationAudit = {
      ...audit,
      id: `RECON-${Date.now().toString(36).toUpperCase()}`
    };
    list.unshift(newAudit);
    StorageService.set(RECON_AUDIT_KEY, list);
    return newAudit;
  },

  getById(id: string): DelegateRegistration | undefined {
    return this.getAll().find(r => r.id === id);
  },

  getByDelegateId(delegateId: string): DelegateRegistration | undefined {
    return this.getAll().find(r => r.delegateId === delegateId);
  },

  initiateRegistration(
    delegateId: string,
    delegateName: string,
    delegateEmail: string,
    delegateMobile: string,
    delegateType: any,
    institution: string,
    categoryCode: string,
    categoryLabel: string,
    slab: 'early' | 'regular',
    amountInr: number
  ): DelegateRegistration {
    const list = this.getAll();
    const existing = list.find(r => r.delegateId === delegateId);
    if (existing && existing.paymentStatus === 'paid') {
      return existing;
    }

    const id = existing ? existing.id : generateRegistrationId();
    const reg: DelegateRegistration = {
      id,
      delegateId,
      delegateName,
      delegateEmail,
      delegateMobile,
      delegateType,
      institution,
      categoryCode,
      categoryLabel,
      slab,
      amountInr,
      paymentStatus: 'pending',
      isCheckedIn: false,
      createdAt: new Date().toISOString()
    };

    const updated = list.filter(r => r.id !== id);
    updated.unshift(reg);
    StorageService.set(PAYMENTS_KEY, updated);
    return reg;
  },

  completeBankTransferPayment(
    registrationId: string,
    transactionId: string,
    screenshotUrl?: string
  ): DelegateRegistration | null {
    const list = this.getAll();
    const index = list.findIndex(r => r.id === registrationId);
    if (index === -1) return null;

    const txId = transactionId.trim() || `UTR-${Date.now().toString(36).toUpperCase()}`;

    list[index].paymentStatus = 'PENDING_VERIFICATION' as any;
    list[index].paymentMethod = 'bank_transfer';
    list[index].transactionId = txId;
    if (screenshotUrl) {
      list[index].screenshotUrl = screenshotUrl;
    }
    list[index].paidAt = new Date().toISOString();

    StorageService.set(PAYMENTS_KEY, list);

    AuthService.logAudit(
      'SUPER_ADMIN',
      list[index].delegateName,
      'BANK_TRANSFER_PROOF_SUBMITTED',
      `Direct Bank Transfer proof submitted for ₹${list[index].amountInr}. UTR: ${txId}. Awaiting Admin Verification.`,
      registrationId
    );

    return list[index];
  },

  adminVerifyPayment(registrationId: string, adminName: string, note?: string): DelegateRegistration | null {
    const list = this.getAll();
    const index = list.findIndex(r => r.id === registrationId);
    if (index === -1) return null;

    const qrPayload = createQrPassPayload(registrationId);
    const receiptNumber = `INV-ETIMS-2027-${registrationId.replace(/[^0-9]/g, '') || '9999'}`;

    list[index].paymentStatus = 'VERIFIED' as any;
    list[index].paidAt = new Date().toISOString();
    list[index].receiptNumber = receiptNumber;
    list[index].qrPayload = qrPayload;
    if (note) {
      list[index].verificationNote = note.trim();
    }
    list[index].verifiedBy = adminName;

    StorageService.set(PAYMENTS_KEY, list);

    AuthService.logAudit(
      'SUPER_ADMIN',
      adminName,
      'PAYMENT_VERIFIED_AND_PASS_ISSUED',
      `Admin verified payment for ${list[index].delegateName} (${registrationId}) and issued pass. Note: "${note || 'None'}"`,
      registrationId
    );

    return list[index];
  },

  adminMarkNotVerified(registrationId: string, adminName: string, note?: string): DelegateRegistration | null {
    const list = this.getAll();
    const index = list.findIndex(r => r.id === registrationId);
    if (index === -1) return null;

    list[index].paymentStatus = 'NOT_VERIFIED' as any;
    if (note) {
      list[index].verificationNote = note.trim();
    }
    list[index].verifiedBy = adminName;

    StorageService.set(PAYMENTS_KEY, list);

    AuthService.logAudit(
      'SUPER_ADMIN',
      adminName,
      'PAYMENT_MARKED_NOT_VERIFIED',
      `Admin marked payment NOT VERIFIED for ${list[index].delegateName} (${registrationId}). Note: "${note || 'None'}"`,
      registrationId
    );

    return list[index];
  }
};
