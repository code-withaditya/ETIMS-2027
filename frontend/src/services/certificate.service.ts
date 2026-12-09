import { api } from './apiClient';

export interface CertificateCategoryConfig {
  code: 'Best Paper' | 'Best Student Paper' | 'Best Poster' | 'Participant' | 'Volunteer Certificate';
  title: string;
  description: string;
  isReleased: boolean;
  sampleTemplateUrl?: string;
  templateFileName?: string;
  updatedAt: string;
}

export interface IssuedCertificate {
  id: string; // CERT-ETIMS27-...
  recipientName: string;
  recipientEmail: string;
  category: 'Best Paper' | 'Best Student Paper' | 'Best Poster' | 'Participant' | 'Volunteer Certificate';
  institution: string;
  referenceId: string; // Paper ID, Pass ID, or Volunteer ID
  issueDate: string;
  verificationHash: string;
}

export const CERTIFICATE_CATEGORIES_KEY = 'etims.cert_categories_config';
export const ISSUED_CERTIFICATES_KEY = 'etims.issued_certificates_list';

export const DEFAULT_CERT_CATEGORIES: CertificateCategoryConfig[] = [
  { code: 'Best Paper', title: 'Best Paper Certificate', description: 'Awarded for outstanding technical quality, methodology, and scientific rigor.', isReleased: false, updatedAt: new Date().toISOString() },
  { code: 'Best Student Paper', title: 'Best Student Paper Certificate', description: 'Conferred to exceptional original research authored and presented by students.', isReleased: false, updatedAt: new Date().toISOString() },
  { code: 'Best Poster', title: 'Best Poster Certificate', description: 'Awarded for clarity, visual communication, and depth of technical discussion.', isReleased: false, updatedAt: new Date().toISOString() },
  { code: 'Participant', title: 'Participant Certificate', description: 'Awarded to registered conference participants, presenters, and physical attendees.', isReleased: false, updatedAt: new Date().toISOString() },
  { code: 'Volunteer Certificate', title: 'Volunteer Certificate', description: 'Awarded to approved NSIT Student Volunteers for dedicated conference service.', isReleased: false, updatedAt: new Date().toISOString() },
];

export const CertificateService = {
  getCategories(): CertificateCategoryConfig[] {
    if (typeof window === 'undefined') return DEFAULT_CERT_CATEGORIES;
    try {
      const raw = localStorage.getItem(CERTIFICATE_CATEGORIES_KEY);
      if (!raw) {
        localStorage.setItem(CERTIFICATE_CATEGORIES_KEY, JSON.stringify(DEFAULT_CERT_CATEGORIES));
        return DEFAULT_CERT_CATEGORIES;
      }
      return JSON.parse(raw);
    } catch {
      return DEFAULT_CERT_CATEGORIES;
    }
  },

  saveCategories(cats: CertificateCategoryConfig[]): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(CERTIFICATE_CATEGORIES_KEY, JSON.stringify(cats));
  },

  setCategoryRelease(code: string, isReleased: boolean): void {
    const list = this.getCategories();
    const updated = list.map(c => c.code === code ? { ...c, isReleased, updatedAt: new Date().toISOString() } : c);
    this.saveCategories(updated);
  },

  setAllRelease(isReleased: boolean): void {
    const list = this.getCategories();
    const updated = list.map(c => ({ ...c, isReleased, updatedAt: new Date().toISOString() }));
    this.saveCategories(updated);
  },

  uploadSampleTemplate(code: string, fileName: string, dataUrl: string): void {
    const list = this.getCategories();
    const updated = list.map(c => c.code === code ? { ...c, sampleTemplateUrl: dataUrl, templateFileName: fileName, updatedAt: new Date().toISOString() } : c);
    this.saveCategories(updated);
  },

  generateCertificateId(category: string, name: string): string {
    const hash = Math.abs(name.split('').reduce((acc, char) => ((acc << 5) - acc) + char.charCodeAt(0), 0)).toString(36).toUpperCase();
    return `CERT-ETIMS27-${category.slice(0, 3).toUpperCase()}-${hash}-${Math.floor(1000 + Math.random() * 9000)}`;
  },

  deterministicCertificateId(category: string, identifier: string): string {
    const input = `${category}:${identifier}`.toLowerCase();
    let hash = 5381;
    for (let i = 0; i < input.length; i++) {
      hash = ((hash << 5) + hash) + input.charCodeAt(i);
      hash = hash & 0xffffff;
    }
    return `CERT-ETIMS27-${category.slice(0, 3).toUpperCase()}-${hash.toString(16).toUpperCase().padStart(6, '0')}`;
  },

  async fetchConfig(): Promise<{ categories: CertificateCategoryConfig[]; awards: Record<string, any> }> {
    const res = await api.get<{ success: boolean; categories: CertificateCategoryConfig[]; awards: Record<string, any> }>('/certificates/config');
    const cats = res.categories && res.categories.length > 0 ? res.categories : this.getCategories();
    this.saveCategories(cats);
    return { categories: cats, awards: res.awards || {} };
  },

  async saveCategoriesRemote(cats: CertificateCategoryConfig[]): Promise<CertificateCategoryConfig[]> {
    this.saveCategories(cats);
    const res = await api.put<{ success: boolean; categories: CertificateCategoryConfig[] }>('/certificates/categories', { categories: cats });
    return res.categories || cats;
  },

  async issueCertificateRemote(payload: {
    id?: string;
    recipientName: string;
    recipientEmail?: string;
    category: string;
    institution: string;
    referenceId?: string;
    issueDate?: string;
  }) {
    const res = await api.post<{ success: boolean; certificate: any }>('/certificates/issue', payload);
    return res.certificate;
  },

  async verifyCertificateRemote(certId: string): Promise<{ valid: boolean; certificate?: any }> {
    const res = await api.get<{ success: boolean; valid: boolean; certificate?: any }>(
      `/certificates/verify/${encodeURIComponent(certId.trim())}`
    );
    return { valid: Boolean(res.valid), certificate: res.certificate };
  },
};
