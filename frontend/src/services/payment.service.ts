import { DelegateRegistration, PaymentStatus } from "@/types";
import { STORE_KEYS } from "@/config/store-keys";
import { StorageService } from "./storage.service";
import { generateRegistrationId } from "@/utils/id";
import { createQrPassPayload } from "@/utils/qrPayload";
import { AuthService } from "./auth.service";

const PAYMENTS_KEY = 'etims.payments_list';

export const PaymentService = {
  getAll(): DelegateRegistration[] {
    return StorageService.get<DelegateRegistration[]>(PAYMENTS_KEY, []);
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

  completeMockPayment(
    registrationId: string,
    method: 'upi_qr' | 'upi_id' | 'netbanking',
    transactionId?: string
  ): DelegateRegistration | null {
    const list = this.getAll();
    const index = list.findIndex(r => r.id === registrationId);
    if (index === -1) return null;

    const txId = transactionId || `TXN-PHONEPE-${Date.now().toString(36).toUpperCase()}`;

    // Never auto-verify! Keep payment status as pending verification until admin approves
    list[index].paymentStatus = 'PENDING_VERIFICATION' as any;
    list[index].paymentMethod = method;
    list[index].transactionId = txId;
    list[index].paidAt = new Date().toISOString();

    StorageService.set(PAYMENTS_KEY, list);

    AuthService.logAudit(
      'SUPER_ADMIN',
      list[index].delegateName,
      'PAYMENT_SUBMITTED_FOR_VERIFICATION',
      `Payment proof submitted for ₹${list[index].amountInr} (${method}). Txn/UTR: ${txId}. Awaiting Admin Verification.`,
      registrationId
    );

    return list[index];
  },

  adminVerifyPayment(registrationId: string, adminName: string): DelegateRegistration | null {
    const list = this.getAll();
    const index = list.findIndex(r => r.id === registrationId);
    if (index === -1) return null;

    const qrPayload = createQrPassPayload(registrationId);
    const receiptNumber = `INV-ETIMS-2027-${registrationId.replace(/[^0-9]/g, '') || '9999'}`;

    list[index].paymentStatus = 'VERIFIED' as any;
    list[index].paidAt = new Date().toISOString();
    list[index].receiptNumber = receiptNumber;
    list[index].qrPayload = qrPayload;

    StorageService.set(PAYMENTS_KEY, list);

    AuthService.logAudit(
      'SUPER_ADMIN',
      adminName,
      'PAYMENT_VERIFIED_AND_PASS_ISSUED',
      `Admin verified payment for ${list[index].delegateName} (${registrationId}) and issued delegate pass.`,
      registrationId
    );

    return list[index];
  }
};
