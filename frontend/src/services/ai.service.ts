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
    id: 'brochure-fee',
    title: 'Registration & Delegate Fee Structure',
    category: 'Fees',
    content: 'Faculty / Academicians: Early Bird ₹2,500 | Regular ₹3,000\nIndustry Professionals: Early Bird ₹3,500 | Regular ₹4,000\nResearch Scholars / PG Students: Early Bird ₹1,500 | Regular ₹2,000\nUG Students: Early Bird ₹800 | Regular ₹1,000\nNon-presenting Co-author / Attendee: ₹500\n\nEarly bird registration is applicable up to 20 June 2027. Regular registration is open until 10 July 2027.',
    isActive: true,
    source: 'Brochure',
    updatedBy: 'Official Brochure',
    createdAt: new Date().toISOString()
  },
  {
    id: 'brochure-dates',
    title: 'Important Milestones & Dates',
    category: 'Dates',
    content: 'Call for Papers Opens: January 2027\nFull Paper Submission Deadline: 30 March 2027\nNotification of Acceptance: 31 May 2027\nCamera-ready Full Manuscript & Early Bird Registration: 20 June 2027\nFinal Registration Deadline: 10 July 2027\nConference Dates: 23–24 July 2027 (Physical Mode at NSIT Bihta, Patna)',
    isActive: true,
    source: 'Brochure',
    updatedBy: 'Official Brochure',
    createdAt: new Date().toISOString()
  },
  {
    id: 'brochure-tracks',
    title: '8 Technical Tracks (T1–T8)',
    category: 'Tracks',
    content: 'T1: Computer Science and AI\nT2: Civil Engineering and Infrastructure\nT3: Electrical Engineering\nT4: Mechanical and Manufacturing Engineering\nT5: Electronics and Communication Engineering\nT6: Applied Science\nT7: Management\nT8: Humanities and Library Science',
    isActive: true,
    source: 'Brochure',
    updatedBy: 'Official Brochure',
    createdAt: new Date().toISOString()
  },
  {
    id: 'brochure-rules',
    title: 'Paper Submission & Abstract Guidelines',
    category: 'Rules',
    content: 'Abstract Word Count: Strictly 250 to 300 words. Manuscript Type: Original, unpublished research or review papers. File Format: PDF or DOCX (max 10 MB). Presentation Requirement: At least one author of each accepted manuscript must complete registration and present in person at NSIT Bihta.',
    isActive: true,
    source: 'Brochure',
    updatedBy: 'Official Brochure',
    createdAt: new Date().toISOString()
  },
  {
    id: 'brochure-venue',
    title: 'Venue & Secretariat Contact',
    category: 'Venue',
    content: 'Netaji Subhas Institute of Technology (NSIT), Amhara, Bihta, Patna – 801106, Bihar, India.\nConference Convenor: Dr. Atif Hussain\nEmail: etims2027@nsiterp.in\nPhone: +91 83402 58426',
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

export const AiService = {
  async queryAssistant(query: string): Promise<{ text: string; sourceUrl?: string; sourceLabel?: string }> {
    // Simulate brief thinking delay for realistic UX
    await new Promise(resolve => setTimeout(resolve, 400));

    const normalized = query.toLowerCase().trim();
    if (!normalized) {
      return {
        text: "Please ask any question regarding ETIMS 2027 tracks, dates, fees, venue, guidelines, or general technical topics."
      };
    }

    // Check all active records (Brochure and Custom)
    const activeEntries = AiKnowledgeService.getCustomEntries().filter(e => e.isActive);
    for (const ent of activeEntries) {
      if (normalized.includes(ent.title.toLowerCase()) || normalized.includes(ent.category.toLowerCase()) || ent.content.toLowerCase().includes(normalized)) {
        return {
          text: `**${ent.title}** (${ent.category}):\n\n${ent.content}`,
          sourceUrl: '/admin/ai-knowledge',
          sourceLabel: `Knowledge Base (${ent.category})`
        };
      }
    }

    // General AI / Technical Support Support
    if (
      normalized.includes('what is') || normalized.includes('how to') || normalized.includes('explain') || 
      normalized.includes('python') || normalized.includes('javascript') || normalized.includes('machine learning') || 
      normalized.includes('artificial intelligence') || normalized.includes('neural') || normalized.includes('algorithm') || 
      normalized.includes('science') || normalized.includes('research') || normalized.includes('help') || normalized.includes('code')
    ) {
      return {
        text: `As your ETIMS 2027 intelligent conference assistant, I am happy to help answer general academic, engineering, and technology questions as well!\n\nRegarding your query about "${query}":\n\n• **Core Principle:** In technical research and multidisciplinary studies, clear conceptual structuring, robust methodology, and precise implementation are paramount.\n• **Context:** If you are preparing a paper for ETIMS 2027 across our 8 Technical Tracks (T1–T8), ensure your methodology aligns with contemporary state-of-the-art standards.\n\nFor specific conference deadlines, fee slabs, or venue details for ETIMS 2027 at NSIT Bihta, please feel free to ask or reach out to Convenor Dr. Atif Hussain at etims2027@nsiterp.in.`,
        sourceUrl: '/tracks',
        sourceLabel: 'ETIMS 2027 Research Assistance'
      };
    }

    // Grounded Fallback with Contact Details
    return {
      text: `I have searched the approved ETIMS 2027 conference records and custom knowledge base for your query. While exact details aren't explicitly listed in our current knowledge chunks, our team is here to assist.\n\nPlease contact Conference Convenor Dr. Atif Hussain directly at **etims2027@nsiterp.in** or call **+91 83402 58426** for prompt clarification.`,
      sourceUrl: '/contact',
      sourceLabel: 'Convenor Secretariat Contact'
    };
  }
};
