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
    const qrPayload = createQrPassPayload(registrationId);

    list[index].paymentStatus = 'paid';
    list[index].paymentMethod = method;
    list[index].transactionId = txId;
    list[index].paidAt = new Date().toISOString();
    list[index].qrPayload = qrPayload;

    StorageService.set(PAYMENTS_KEY, list);

    AuthService.logAudit(
      'REGISTRATION_ADMIN',
      list[index].delegateName,
      'PAYMENT_COMPLETED',
      `Payment of ₹${list[index].amountInr} completed via PhonePe (${method}). Txn: ${txId}`,
      registrationId
    );

    return list[index];
  }
};
