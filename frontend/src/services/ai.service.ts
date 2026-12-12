import { BROCHURE_DATA } from "@/data/brochureData";
import { StorageService } from "./storage.service";
import { STORE_KEYS } from "@/config/store-keys";

export interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  sourceUrl?: string;
  sourceLabel?: string;
  timestamp: string;
  feedback?: 'like' | 'dislike';
}

export interface CustomKnowledgeEntry {
  id: string;
  title: string;
  category: 'Dates' | 'Fees' | 'Venue' | 'Tracks' | 'Rules' | 'FAQs' | 'Custom Notes';
  content: string;
  isActive: boolean;
  source: 'Custom' | 'Brochure';
  updatedBy: string;
  createdAt: string;
}

interface KnowledgeChunk {
  keywords: string[];
  answer: string;
  sourceUrl: string;
  sourceLabel: string;
}

export const INITIAL_BROCHURE_ENTRIES: CustomKnowledgeEntry[] = [
  {
    id: 'brochure-about',
    title: 'About ETIMS 2027 & NSIT Bihta Venue',
    category: 'Venue',
    content: 'ETIMS 2027 (1st National Conference on Emerging Technologies, Innovation and Multidisciplinary Studies) is scheduled for 23–24 July 2027 in physical mode at Netaji Subhas Institute of Technology (NSIT), Amhara, Bihta, Patna – 801106, Bihar, India. Established in 2007 on a 9.2-acre campus, approved by AICTE & DST Bihar, and affiliated with BEU, SBTE & AKU. Expected attendance: ~200–300 participants featuring keynote and invited lectures, oral and poster sessions, and panel discussions. Awards include Best Paper, Best Student Paper, and Best Poster.\n\nLeadership:\n• Chief Patron: Mr. M. M. Singh\n• Patron: Mrs. Nitu Singh\n• Co-Patron: Dr. Jyotirmayee Dalei\n• Convenor: Dr. Atif Hussain (etims2027@nsiterp.in | +91 83402 58426)\n• Co-Convenors: Dr. Rajan, Mr. Deepansh, Dr. Gautam Kumar Yadav, Md. Farrukh, Mr. Nilanjan Manna',
    isActive: true,
    source: 'Brochure',
    updatedBy: 'Official Brochure',
    createdAt: new Date().toISOString()
  },
  {
    id: 'brochure-tracks-all',
    title: 'All 8 Technical Tracks (T1–T8) & Submission Guidelines',
    category: 'Tracks',
    content: 'ETIMS 2027 spans 8 Technical Tracks:\n• T1: Computer Science and AI\n• T2: Civil Engineering and Infrastructure\n• T3: Electrical Engineering\n• T4: Mechanical and Manufacturing Engineering\n• T5: Electronics and Communication Engineering\n• T6: Applied Science\n• T7: Management\n• T8: Humanities and Library Science\n\nSubmission Guidelines:\n• Abstract Word Count: Strictly 250 to 300 words.\n• Manuscript Type: Original, unpublished research or review papers.\n• File Format: PDF or DOCX (max 10 MB).\n• Peer Review & Presentation: Rigorous peer review; at least one author of each accepted manuscript must complete registration and present in person at NSIT Bihta.',
    isActive: true,
    source: 'Brochure',
    updatedBy: 'Official Brochure',
    createdAt: new Date().toISOString()
  },
  {
    id: 'brochure-reg-login',
    title: 'Participant Registration, Login & Profile Details',
    category: 'Rules',
    content: 'Participants can sign up at /participant/signup/, log in at /participant/login/, and manage conference profile details at /participant/profile/. Registration includes conference participation, kit/materials, physical session refreshments/meals, and applicable certificate.',
    isActive: true,
    source: 'Brochure',
    updatedBy: 'Official Brochure',
    createdAt: new Date().toISOString()
  },
  {
    id: 'brochure-sponsors',
    title: 'Sponsors & Partners & Sponsorship Inquiry',
    category: 'Custom Notes',
    content: 'ETIMS 2027 is proudly supported by leading academic bodies (IEEE Bihar Subsection, Springer Nature, Elsevier Publications), affiliating universities (BEU, SBTE, AKU), and industry technology pioneers. View active patrons and partners on the landing page at /#sponsors. For sponsorship inquiries, contact Convenor Dr. Atif Hussain at etims2027@nsiterp.in.',
    isActive: true,
    source: 'Brochure',
    updatedBy: 'Official Brochure',
    createdAt: new Date().toISOString()
  },
  {
    id: 'brochure-volunteers',
    title: 'NSIT Student Volunteers Registration & Login',
    category: 'Custom Notes',
    content: 'NSIT student volunteers can register at /volunteers/register and log in at /admin/login/ using staff credentials to assist with guest check-ins, delegate badge scanning, and venue management.',
    isActive: true,
    source: 'Brochure',
    updatedBy: 'Official Brochure',
    createdAt: new Date().toISOString()
  },
  {
    id: 'brochure-fee',
    title: 'Registration & Participant Fee Structure',
    category: 'Fees',
    content: 'Registration Fee Structure (INR — Early Bird / Regular):\n• Faculty / Academicians: Early Bird ₹2,500 | Regular ₹3,000\n• Industry Professionals: Early Bird ₹3,500 | Regular ₹4,000\n• Research Scholars / PG Students: Early Bird ₹1,500 | Regular ₹2,000\n• UG Students: Early Bird ₹800 | Regular ₹1,000\n• Non-presenting Co-author / Attendee: ₹500 | Regular ₹500\n\nNote: Registration includes conference participation, participant kit/materials, physical session refreshments/meals, and applicable certificate. Publication charges, if any, will be notified separately following publisher confirmation. No general free registration slab is listed in current brochure records. For special waiver or institutional queries, contact Convenor Dr. Atif Hussain at etims2027@nsiterp.in.',
    isActive: true,
    source: 'Brochure',
    updatedBy: 'Official Brochure',
    createdAt: new Date().toISOString()
  },
  {
    id: 'brochure-dates',
    title: 'Important Milestones & Dates',
    category: 'Dates',
    content: 'Important Conference Dates (Tentative / Provisional):\n• Call for Papers Opens: 5 January 2027\n• Full Paper Submission Deadline: 30 March 2027\n• Notification of Acceptance: 31 May 2027\n• Camera-ready Full Manuscript Deadline: 20 June 2027\n• Early Bird Registration Deadline: 20 June 2027\n• Final Registration Deadline: 10 July 2027\n• Conference Dates: 23–24 July 2027 (Physical Mode at NSIT Bihta, Patna)',
    isActive: true,
    source: 'Brochure',
    updatedBy: 'Official Brochure',
    createdAt: new Date().toISOString()
  },
  {
    id: 'brochure-payment-process',
    title: 'Payment Process, Receipt & QR Pass',
    category: 'Fees',
    content: 'Participants can pay registration fees via UPI/QR or Bank Transfer (NEFT/RTGS) inside /participant/fees/, enter the UTR/transaction reference, and upload a payment screenshot proof. After Finance Committee verification, the Official Payment Receipt PDF and Verified QR Participant Pass unlock automatically. For payment queries, contact Convenor Dr. Atif Hussain (etims2027@nsiterp.in | +91 83402 58426).',
    isActive: true,
    source: 'Brochure',
    updatedBy: 'Official Brochure',
    createdAt: new Date().toISOString()
  },
  {
    id: 'brochure-paper-format',
    title: 'Paper Format & Submission Workflow',
    category: 'Rules',
    content: 'Papers are submitted online at /participant/submit-paper/ in 3 steps (Paper Details, Authors & File, Final Review). Requirements: original unpublished research/review paper, abstract strictly 250–300 words, PDF manuscript up to 10 MB, and at least one author presenting in person at NSIT Bihta. Track status anytime at /papers/status/. Note: Specific IEEE/Springer template download files are not currently published on the site.',
    isActive: true,
    source: 'Brochure',
    updatedBy: 'Official Brochure',
    createdAt: new Date().toISOString()
  },
  {
    id: 'brochure-certificates',
    title: 'Certificates & QR Verification',
    category: 'FAQs',
    content: 'Verified digital certificates (Participant, Best Paper, Best Student Paper, Best Poster, Volunteer) are accessible in /participant/certificates/. Each certificate carries a QR code linking directly to /verify-certificate/?id=<CERTIFICATE_ID>, which auto-verifies name, certificate category, issuing authority, issue date, and valid/invalid status without displaying any phone number or email.',
    isActive: true,
    source: 'Brochure',
    updatedBy: 'Official Brochure',
    createdAt: new Date().toISOString()
  },
  {
    id: 'brochure-contacts-directions',
    title: 'Venue Directions & Organizing Contacts',
    category: 'Venue',
    content: 'Venue: Netaji Subhas Institute of Technology (NSIT), Amhara, Bihta, Patna – 801106, Bihar, India (Physical Mode, 23–24 July 2027 tentative). Primary Contact: Convenor Dr. Atif Hussain (Assistant Professor, Civil Engineering) | Email: etims2027@nsiterp.in | Phone: +91 83402 58426. See /venue/ and /contact/ for campus info. Note: Exact bus/train/airport shuttle timings and accommodation details are not currently published on the site.',
    isActive: true,
    source: 'Brochure',
    updatedBy: 'Official Brochure',
    createdAt: new Date().toISOString()
  },
  {
    id: 'brochure-venue',
    title: 'Venue & Secretariat Contact',
    category: 'Venue',
    content: 'Netaji Subhas Institute of Technology (NSIT), Amhara, Bihta, Patna – 801106, Bihar, India.\nConference Convenor: Dr. Atif Hussain\nEmail: etims2027@nsiterp.in\nPhone: +91 83402 58426\nTravel: Bihta is located ~30 km west of Patna, well connected by rail (Bihta/Patna Junction) and air (Jay Prakash Narayan International Airport, Patna) with campus transit support.',
    isActive: true,
    source: 'Brochure',
    updatedBy: 'Official Brochure',
    createdAt: new Date().toISOString()
  }
];

export const AiKnowledgeService = {
  getCustomEntries(): CustomKnowledgeEntry[] {
    const stored = StorageService.get<CustomKnowledgeEntry[]>(STORE_KEYS.AI_KNOWLEDGE_CUSTOM, []);
    if (!stored || stored.length === 0) {
      StorageService.set(STORE_KEYS.AI_KNOWLEDGE_CUSTOM, INITIAL_BROCHURE_ENTRIES);
      return INITIAL_BROCHURE_ENTRIES;
    }
    return stored;
  },

  saveCustomEntries(list: CustomKnowledgeEntry[]): void {
    StorageService.set(STORE_KEYS.AI_KNOWLEDGE_CUSTOM, list);
  },

  addEntry(entry: Omit<CustomKnowledgeEntry, 'id' | 'createdAt' | 'source'>, actorName: string): CustomKnowledgeEntry {
    const list = this.getCustomEntries();
    const newItem: CustomKnowledgeEntry = {
      ...entry,
      id: `CK-${Date.now().toString(36)}`,
      source: 'Custom',
      updatedBy: actorName,
      createdAt: new Date().toISOString()
    };
    list.unshift(newItem);
    this.saveCustomEntries(list);
    return newItem;
  },

  updateEntry(id: string, updated: Partial<CustomKnowledgeEntry>, actorName: string): void {
    let list = this.getCustomEntries();
    list = list.map(e => e.id === id ? { ...e, ...updated, updatedBy: actorName, createdAt: new Date().toISOString() } : e);
    this.saveCustomEntries(list);
  },

  removeEntry(id: string): void {
    let list = this.getCustomEntries();
    list = list.filter(e => e.id !== id);
    this.saveCustomEntries(list);
  }
};

export const STORE_KEYS_AI_TOGGLE = 'etims_ai_assistant_on';

export const AiService = {
  isAiEnabled(): boolean {
    if (typeof window === 'undefined') return true;
    const val = localStorage.getItem(STORE_KEYS_AI_TOGGLE);
    return val !== 'false';
  },

  setAiEnabled(enabled: boolean): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORE_KEYS_AI_TOGGLE, String(enabled));
  },

  async queryAssistant(query: string): Promise<{ text: string; sourceUrl?: string; sourceLabel?: string }> {
    const normalized = query.toLowerCase().trim();
    if (!normalized) {
      return {
        text: "Please ask any question regarding ETIMS 2027 tracks, dates, fees, venue, guidelines, or general technical topics."
      };
    }

    try {
      const activeEntries = AiKnowledgeService.getCustomEntries().filter(e => e.isActive);
      const res = await fetch('/api/ai-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, activeKnowledge: activeEntries })
      });

      if (res.ok) {
        const data = await res.json();
        return {
          text: data.text,
          sourceUrl: data.sourceUrl,
          sourceLabel: data.sourceLabel
        };
      }
    } catch (err) {
      console.error('API ai-chat call failed, falling back to local heuristic RAG:', err);
    }

    // Fallback local heuristic RAG if API fails
    await new Promise(resolve => setTimeout(resolve, 300));
    const activeEntries = AiKnowledgeService.getCustomEntries().filter(e => e.isActive);
    for (const ent of activeEntries) {
      if (normalized.includes(ent.title.toLowerCase()) || normalized.includes(ent.category.toLowerCase())) {
        return {
          text: `**${ent.title}** (${ent.category}):\n\n${ent.content}`,
          sourceUrl: '/admin/ai-knowledge',
          sourceLabel: `Knowledge Base (${ent.category})`
        };
      }
    }

    return {
      text: `I have searched the approved ETIMS 2027 conference records. For specific inquiries not covered here, please contact Conference Convenor Dr. Atif Hussain directly at **etims2027@nsiterp.in** or call **+91 83402 58426**.`,
      sourceUrl: '/contact',
      sourceLabel: 'Convenor Secretariat Contact'
    };
  }
};
