'use client';

import { api } from './apiClient';
import { CmsService } from './cms.service';

export interface VolunteerApplication {
  id: string;
  fullName: string;
  email: string;
  mobile: string;
  rollNumber: string;
  photoUrl?: string;
  course: string;
  branch: string;
  session: string;
  section?: string;
  status: 'pending' | 'approved' | 'rejected';
  assignedPermissions: string[];
  password: string;
  createdAt: string;
}

const STORAGE_KEY = 'etims2027_volunteers_db';

const defaultVolunteers: VolunteerApplication[] = [
  {
    id: 'VOL-101',
    fullName: 'Anushka Pathak',
    email: '251043@nsiterp.in',
    mobile: '+91 9876543210',
    rollNumber: '251043',
    photoUrl: '',
    course: 'B.Tech',
    branch: 'Computer Science and Engineering',
    session: '2025–2029',
    section: 'A',
    status: 'approved',
    assignedPermissions: ['Registration & Helpdesk', 'Hall & Session Management', 'Check-In & Badge Desk'],
    password: 'anushka251043',
    createdAt: new Date().toISOString()
  },
  {
    id: 'VOL-102',
    fullName: 'Aditya Raj',
    email: '251050@nsiterp.in',
    mobile: '+91 9123456789',
    rollNumber: '251050',
    photoUrl: '',
    course: 'B.Tech',
    branch: 'Computer Science and Engineering',
    session: '2025–2029',
    section: 'A',
    status: 'approved',
    assignedPermissions: ['AV & IT Support', 'Photography & Outreach', 'Check-In & Badge Desk'],
    password: 'aditya251050',
    createdAt: new Date().toISOString()
  }
];

export const STORE_KEYS_VOL_CONTROLS = {
  REG_OPEN: 'etims_volunteer_reg_open',
  MAX_LIMIT: 'etims_volunteer_max_limit',
  CLOSED_MSG: 'etims_volunteer_closed_msg',
  LIMIT_MSG: 'etims_volunteer_limit_msg',
};

export const VolunteerService = {
  getAll: (): VolunteerApplication[] => {
    if (typeof window === 'undefined') return defaultVolunteers;
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultVolunteers));
        return defaultVolunteers;
      }
      return JSON.parse(stored);
    } catch {
      return defaultVolunteers;
    }
  },

  getControls() {
    if (typeof window === 'undefined') {
      return { isOpen: true, maxLimit: 100, closedMsg: 'Student volunteer registrations have been temporarily closed by the Admin.', limitMsg: 'Maximum volunteer registration capacity has been reached.' };
    }
    const isOpen = localStorage.getItem(STORE_KEYS_VOL_CONTROLS.REG_OPEN) !== 'false';
    const maxLimitStr = localStorage.getItem(STORE_KEYS_VOL_CONTROLS.MAX_LIMIT);
    const maxLimit = maxLimitStr !== null ? parseInt(maxLimitStr, 10) || 100 : 100;
    const closedMsg = localStorage.getItem(STORE_KEYS_VOL_CONTROLS.CLOSED_MSG) || 'Student volunteer registrations have been temporarily closed by the Admin.';
    const limitMsg = localStorage.getItem(STORE_KEYS_VOL_CONTROLS.LIMIT_MSG) || 'Maximum volunteer registration capacity has been reached.';
    return { isOpen, maxLimit, closedMsg, limitMsg };
  },

  saveControls(controls: { isOpen: boolean; maxLimit: number; closedMsg: string; limitMsg: string }) {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORE_KEYS_VOL_CONTROLS.REG_OPEN, String(controls.isOpen));
    localStorage.setItem(STORE_KEYS_VOL_CONTROLS.MAX_LIMIT, String(controls.maxLimit));
    localStorage.setItem(STORE_KEYS_VOL_CONTROLS.CLOSED_MSG, controls.closedMsg);
    localStorage.setItem(STORE_KEYS_VOL_CONTROLS.LIMIT_MSG, controls.limitMsg);
  },

  save: (vols: VolunteerApplication[]) => {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(vols));
    } catch (e) {
      console.error('Failed to save volunteers', e);
    }
  },

  register: (data: Omit<VolunteerApplication, 'id' | 'status' | 'assignedPermissions' | 'password' | 'createdAt'>): VolunteerApplication => {
    const list = VolunteerService.getAll();
    const cleanName = data.fullName.toLowerCase().replace(/[^a-z]/g, '');
    const generatedPassword = `${cleanName}${data.rollNumber}`;
    
    const newVol: VolunteerApplication = {
      ...data,
      id: `VOL-${Math.floor(1000 + Math.random() * 9000)}`,
      status: 'pending',
      assignedPermissions: ['Registration & Helpdesk', 'Check-In & Badge Desk'],
      password: generatedPassword,
      createdAt: new Date().toISOString()
    };

    list.unshift(newVol);
    VolunteerService.save(list);
    return newVol;
  },

  approve: (id: string, permissions: string[], customPassword?: string) => {
    const list = VolunteerService.getAll();
    const updated = list.map(v => {
      if (v.id === id) {
        return {
          ...v,
          status: 'approved' as const,
          assignedPermissions: permissions,
          password: customPassword ? customPassword.trim() : v.password
        };
      }
      return v;
    });
    VolunteerService.save(updated);
  },

  reject: (id: string) => {
    const list = VolunteerService.getAll();
    const updated = list.map(v => (v.id === id ? { ...v, status: 'rejected' as const } : v));
    VolunteerService.save(updated);
  },

  login: (email: string, pass: string): VolunteerApplication | null => {
    const list = VolunteerService.getAll();
    const found = list.find(v => v.email.toLowerCase() === email.toLowerCase() && v.password === pass && v.status === 'approved');
    return found || null;
  },

  async fetchAll(): Promise<VolunteerApplication[]> {
    const res = await api.get<{ success: boolean; volunteers: VolunteerApplication[] }>('/volunteers');
    const list = res.volunteers || [];
    VolunteerService.save(list);
    return list;
  },

  async fetchPublicApproved(): Promise<{ volunteers: VolunteerApplication[]; totalCount: number }> {
    const res = await api.get<{ success: boolean; volunteers: VolunteerApplication[]; totalCount: number }>('/volunteers/approved');
    return { volunteers: res.volunteers || [], totalCount: res.totalCount || 0 };
  },

  async fetchControls(): Promise<{ isOpen: boolean; maxLimit: number; closedMsg: string; limitMsg: string; totalCount?: number }> {
    const { settings, counts } = await CmsService.fetchPublicSettings();
    const vc = settings?.volunteer_controls || {};
    return {
      isOpen: vc.isOpen !== false,
      maxLimit: Number(vc.maxLimit) || 100,
      closedMsg: vc.closedMsg || 'Student volunteer registrations have been temporarily closed by the Admin.',
      limitMsg: vc.limitMsg || 'Maximum volunteer registration capacity has been reached.',
      totalCount: counts?.volunteers ?? 0,
    };
  },

  async saveControlsRemote(controls: { isOpen: boolean; maxLimit: number; closedMsg: string; limitMsg: string }): Promise<void> {
    VolunteerService.saveControls(controls);
    await CmsService.saveSetting('volunteer_controls', controls);
  },

  async registerRemote(
    data: Omit<VolunteerApplication, 'id' | 'status' | 'assignedPermissions' | 'password' | 'createdAt'>
  ): Promise<VolunteerApplication> {
    const res = await api.post<{ success: boolean; volunteer: VolunteerApplication }>('/volunteers/register', data);
    const list = VolunteerService.getAll();
    VolunteerService.save([res.volunteer, ...list.filter((v) => v.id !== res.volunteer.id)]);
    return res.volunteer;
  },

  async approveRemote(id: string, permissions: string[], customPassword?: string): Promise<VolunteerApplication> {
    const res = await api.patch<{ success: boolean; volunteer: VolunteerApplication }>(`/volunteers/${id}/approve`, {
      permissions,
      password: customPassword,
    });
    const list = VolunteerService.getAll().map((v) => (v.id === id ? res.volunteer : v));
    VolunteerService.save(list);
    return res.volunteer;
  },

  async rejectRemote(id: string): Promise<void> {
    await api.patch(`/volunteers/${id}/reject`, {});
    const list = VolunteerService.getAll().map((v) => (v.id === id ? { ...v, status: 'rejected' as const } : v));
    VolunteerService.save(list);
  },

  async loginRemote(email: string, pass: string): Promise<VolunteerApplication | null> {
    try {
      const res = await api.post<{ success: boolean; volunteer?: VolunteerApplication }>('/volunteers/login', {
        email,
        password: pass,
      });
      return res.volunteer || null;
    } catch {
      return null;
    }
  },
};
