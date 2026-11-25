import { PaperSubmission, PaperStatus } from "@/types";
import { STORE_KEYS } from "@/config/store-keys";
import { StorageService } from "./storage.service";
import { generatePaperId } from "@/utils/id";
import { AuthService } from "./auth.service";

export const PaperService = {
  getAll(): PaperSubmission[] {
    return StorageService.get<PaperSubmission[]>(STORE_KEYS.DELEGATE_PAPERS, []);
  },

  getById(id: string): PaperSubmission | undefined {
    const clean = id.trim().toUpperCase();
    return this.getAll().find(p => p.id.toUpperCase() === clean);
  },

  getByDelegateId(delegateId: string): PaperSubmission[] {
    return this.getAll().filter(p => p.delegateId === delegateId);
  },

  submitPaper(data: Omit<PaperSubmission, 'id' | 'status' | 'uploadedAt' | 'updatedAt'>): PaperSubmission {
    const papers = this.getAll();
    const id = generatePaperId(data.trackId);
    const now = new Date().toISOString();

    const newPaper: PaperSubmission = {
      ...data,
      id,
      status: 'submitted',
      uploadedAt: now,
      updatedAt: now
    };

    papers.unshift(newPaper);
    StorageService.set(STORE_KEYS.DELEGATE_PAPERS, papers);

    // Clear auto-saved draft for this delegate
    this.clearDraft(data.delegateId);

    return newPaper;
  },

  updateStatus(
    paperId: string,
    newStatus: PaperStatus,
    note?: string,
    adminActor?: string
  ): boolean {
    const papers = this.getAll();
    const index = papers.findIndex(p => p.id === paperId);
    if (index === -1) return false;

    const oldStatus = papers[index].status;
    papers[index].status = newStatus;
    papers[index].statusNote = note;
    papers[index].updatedAt = new Date().toISOString();

    StorageService.set(STORE_KEYS.DELEGATE_PAPERS, papers);

    AuthService.logAudit(
      'PAPER_COORDINATOR',
      adminActor || 'Staff Admin',
      'PAPER_STATUS_UPDATE',
      `Paper ${paperId} status changed from ${oldStatus} to ${newStatus}. Note: ${note || 'None'}`,
      paperId
    );

    return true;
  },

  // Draft Auto-Save
  saveDraft(delegateId: string, draftData: any): void {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(`etims.paper_draft_${delegateId}`, JSON.stringify(draftData));
    } catch {}
  },

  getDraft(delegateId: string): any | null {
    if (typeof window === 'undefined') return null;
    try {
      const raw = localStorage.getItem(`etims.paper_draft_${delegateId}`);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },

  clearDraft(delegateId: string): void {
    if (typeof window === 'undefined') return;
    try {
      localStorage.removeItem(`etims.paper_draft_${delegateId}`);
    } catch {}
  }
};
