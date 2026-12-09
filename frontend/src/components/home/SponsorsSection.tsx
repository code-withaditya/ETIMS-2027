'use client';

import React, { useState, useEffect } from 'react';
import { Award, ExternalLink } from 'lucide-react';
import { api } from '@/services/apiClient';

export interface SponsorItem {
  id: string;
  name: string;
  tier?: string;
  logoUrl?: string;
  websiteUrl?: string;
  displayOrder: number;
  isActive: boolean;
}

export const STORAGE_KEY_SPONSORS = 'etims.sponsorsList';

export const DEFAULT_SPONSORS: SponsorItem[] = [
  { id: 'sp-1', name: 'Netaji Subhas Institute of Technology (NSIT)', tier: 'Host & Principal Organizer', logoUrl: '/college-logo.png', websiteUrl: 'https://nsit.ac.in', displayOrder: 1, isActive: true },
  { id: 'sp-2', name: 'Bihar Engineering University (BEU)', tier: 'Affiliating University', logoUrl: '', websiteUrl: 'https://beu-bih.ac.in', displayOrder: 2, isActive: true },
  { id: 'sp-3', name: 'SBTE & AKU Partners', tier: 'Academic Collaborator', logoUrl: '', websiteUrl: '', displayOrder: 3, isActive: true },
  { id: 'sp-4', name: 'Industry Research & R&D Cell', tier: 'Sponsorship Slot', logoUrl: '', websiteUrl: '', displayOrder: 4, isActive: true },
  { id: 'sp-5', name: 'IEEE Bihar Subsection', tier: 'Title Sponsor', logoUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=200&auto=format&fit=crop&q=80', websiteUrl: 'https://ieee.org', displayOrder: 5, isActive: true },
  { id: 'sp-6', name: 'Springer Nature', tier: 'Gold Sponsor', logoUrl: 'https://images.unsplash.com/photo-1599305445671-ac291c95aaa9?w=200&auto=format&fit=crop&q=80', websiteUrl: 'https://springer.com', displayOrder: 6, isActive: true },
  { id: 'sp-7', name: 'Elsevier Publications', tier: 'Gold Sponsor', logoUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=200&auto=format&fit=crop&q=80', websiteUrl: 'https://elsevier.com', displayOrder: 7, isActive: true },
  { id: 'sp-8', name: 'TechCorp India', tier: 'Silver Sponsor', logoUrl: 'https://images.unsplash.com/photo-1572044162444-ad60f128bdea?w=200&auto=format&fit=crop&q=80', websiteUrl: 'https://example.com', displayOrder: 8, isActive: true },
];

export const SponsorsService = {
  getAll(): SponsorItem[] {
    if (typeof window === 'undefined') return DEFAULT_SPONSORS;
    const raw = localStorage.getItem(STORAGE_KEY_SPONSORS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_SPONSORS, JSON.stringify(DEFAULT_SPONSORS));
      return DEFAULT_SPONSORS;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return DEFAULT_SPONSORS;
    }
  },

  getActive(): SponsorItem[] {
    return this.getAll()
      .filter((s) => s.isActive !== false)
      .sort((a, b) => (a.displayOrder || 99) - (b.displayOrder || 99));
  },

  saveAll(list: SponsorItem[]): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEY_SPONSORS, JSON.stringify(list));
  },

  add(item: Omit<SponsorItem, 'id'>): SponsorItem {
    const list = this.getAll();
    const newItem: SponsorItem = {
      ...item,
      id: `SP-${Date.now().toString(36)}`,
    };
    list.push(newItem);
    this.saveAll(list);
    return newItem;
  },

  update(id: string, updated: Partial<SponsorItem>): void {
    let list = this.getAll();
    list = list.map((s) => (s.id === id ? { ...s, ...updated } : s));
    this.saveAll(list);
  },

  remove(id: string): void {
    let list = this.getAll();
    list = list.filter((s) => s.id !== id);
    this.saveAll(list);
  },

  async fetchAll(): Promise<SponsorItem[]> {
    const res = await api.get<{ success: boolean; sponsors: SponsorItem[] }>('/sponsors');
    const list = res.sponsors || [];
    this.saveAll(list);
    return list;
  },

  async fetchActive(): Promise<SponsorItem[]> {
    const res = await api.get<{ success: boolean; sponsors: SponsorItem[] }>('/sponsors?activeOnly=true');
    return (res.sponsors || []).sort((a, b) => (a.displayOrder || 99) - (b.displayOrder || 99));
  },

  async createRemote(item: Omit<SponsorItem, 'id'>): Promise<SponsorItem> {
    const res = await api.post<{ success: boolean; sponsor: SponsorItem }>('/sponsors', item);
    await this.fetchAll().catch(() => {});
    return res.sponsor;
  },

  async updateRemote(id: string, updated: Partial<SponsorItem>): Promise<SponsorItem> {
    const res = await api.put<{ success: boolean; sponsor: SponsorItem }>(`/sponsors/${id}`, updated);
    await this.fetchAll().catch(() => {});
    return res.sponsor;
  },

  async removeRemote(id: string): Promise<void> {
    await api.delete(`/sponsors/${id}`);
    await this.fetchAll().catch(() => {});
  },
};

export const PublicSponsorsSection: React.FC = () => {
  const [sponsors, setSponsors] = useState<SponsorItem[]>([]);

  useEffect(() => {
    setSponsors(SponsorsService.getActive());
    SponsorsService.fetchActive()
      .then((remote) => {
        if (remote) setSponsors(remote);
      })
      .catch(() => {});
  }, []);

  if (sponsors.length === 0) return null;

  return (
    <section style={{ padding: '4rem 0', backgroundColor: 'var(--bg-blush)', borderTop: '1px solid var(--border)' }}>
      <div className="container-custom" style={{ textAlign: 'center' }}>
        <div className="badge-pill" style={{ marginBottom: '1rem' }}>
          <Award size={14} /> Conference Patrons &amp; Partners
        </div>

        <h2 style={{ fontSize: 'clamp(1.5rem, 3vw, 2rem)', fontWeight: 800, color: 'var(--burgundy)', marginBottom: '0.5rem' }}>
          Our Esteemed Sponsors &amp; Collaborators
        </h2>
        <p style={{ fontSize: '0.9rem', color: 'var(--muted)', maxWidth: '650px', margin: '0 auto 2.5rem auto' }}>
          Proudly supported by leading academic bodies, publishing houses, and industry technology pioneers.
        </p>

        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
          {sponsors.map((sp) => {
            const hasLogo = sp.logoUrl && sp.logoUrl.trim().length > 0;
            const content = (
              <div
                key={sp.id}
                className="live-card"
                style={{
                  padding: '1.5rem',
                  width: '215px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '0.75rem',
                  cursor: sp.websiteUrl ? 'pointer' : 'default',
                }}
              >
                <div style={{ width: '68px', height: '68px', borderRadius: '50%', backgroundColor: 'var(--surface-alt)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', border: '1.5px solid var(--border-strong)' }}>
                  {hasLogo ? (
                    <img
                      src={sp.logoUrl}
                      alt={sp.name}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      onError={(e) => {
                        const parent = (e.target as HTMLElement).parentElement;
                        if (parent) {
                          parent.innerHTML = `<span style="font-weight: 800; font-size: 1.15rem; color: var(--burgundy);">${sp.name.substring(0, 2).toUpperCase()}</span>`;
                        }
                      }}
                    />
                  ) : (
                    <span style={{ fontWeight: 800, fontSize: '1.15rem', color: 'var(--burgundy)' }}>
                      {sp.name.substring(0, 2).toUpperCase()}
                    </span>
                  )}
                </div>

                <div style={{ textAlign: 'center' }}>
                  {sp.tier && (
                    <div style={{ fontSize: '0.6875rem', fontWeight: 800, color: 'var(--accent-gold)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.15rem' }}>
                      {sp.tier}
                    </div>
                  )}
                  <div style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--burgundy)' }}>
                    {sp.name}
                  </div>
                </div>

                {sp.websiteUrl && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.72rem', color: 'var(--info-blue)', fontWeight: 700 }}>
                    <span>Visit website</span>
                    <ExternalLink size={11} />
                  </div>
                )}
              </div>
            );

            if (sp.websiteUrl) {
              return (
                <a key={sp.id} href={sp.websiteUrl} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>
                  {content}
                </a>
              );
            }
            return <React.Fragment key={sp.id}>{content}</React.Fragment>;
          })}
        </div>
      </div>
    </section>
  );
};
