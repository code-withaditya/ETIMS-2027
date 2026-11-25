import { BROCHURE_DATA } from "@/data/brochureData";

export interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  sourceUrl?: string;
  sourceLabel?: string;
  timestamp: string;
  feedback?: 'like' | 'dislike';
}

interface KnowledgeChunk {
  keywords: string[];
  answer: string;
  sourceUrl: string;
  sourceLabel: string;
}

const KNOWLEDGE_BASE: KnowledgeChunk[] = [
  {
    keywords: ['fee', 'fees', 'cost', 'charge', 'price', 'registration fee', 'payment', 'phonepe', 'amount', 'inr'],
    answer: `The conference delegate fee structure is:
• Faculty / academicians: Early ₹2,500 | Regular ₹3,000
• Industry professionals: Early ₹3,500 | Regular ₹4,000
• Research scholars / PG: Early ₹1,500 | Regular ₹2,000
• UG students: Early ₹800 | Regular ₹1,000
• Non-presenting co-author / attendee: Early ₹500 | Regular ₹500

Early bird registration ends on 20 June 2027. Regular registration is open until 10 July 2027. Category rules to be confirmed by the Convenor.`,
    sourceUrl: '/registration',
    sourceLabel: 'Registration & Fees'
  },
  {
    keywords: ['date', 'dates', 'milestone', 'timeline', 'deadline', 'when', 'schedule', 'july', 'calendar'],
    answer: `Key Provisional Milestones for ETIMS 2027:
• Call for Papers: January 2027
• Full Paper Submission: 30 March 2027
• Acceptance Notification: 31 May 2027
• Camera-ready & Early Registration Deadline: 20 June 2027
• Final Registration Deadline: 10 July 2027
• Conference Dates: 23–24 July 2027 (Tentative)`,
    sourceUrl: '/important-dates',
    sourceLabel: 'Important Dates & Milestones'
  },
  {
    keywords: ['track', 'tracks', 't1', 't2', 't3', 't4', 't5', 't6', 't7', 't8', 'topics', 'scope', 'themes', 'technical tracks'],
    answer: `ETIMS 2027 features 8 Technical Tracks across Science, Engineering, Management, and Humanities:
• T1: Computer Science and Artificial Intelligence
• T2: Civil Engineering and Infrastructure
• T3: Electrical Engineering
• T4: Mechanical and Manufacturing Engineering
• T5: Electronics and Communication Engineering
• T6: Applied Science
• T7: Management
• T8: Humanities and Library Science`,
    sourceUrl: '/tracks',
    sourceLabel: '8 Technical Tracks (T1–T8)'
  },
  {
    keywords: ['abstract', 'word limit', 'length', 'word count', 'format', 'paper submission', 'words'],
    answer: `Author Guidelines:
• Abstract Word Limit: Strictly 250 to 300 words.
• Submissions must be original and unpublished full-length papers.
• File formats accepted: PDF or DOCX (max 10 MB).
• At least one author of each accepted paper must register and present in person at NSIT Bihta.`,
    sourceUrl: '/papers/submit',
    sourceLabel: 'Paper Submission Guidelines'
  },
  {
    keywords: ['venue', 'location', 'where', 'address', 'patna', 'bihta', 'contact', 'convenor', 'email', 'phone', 'reach', 'map'],
    answer: `Venue & Contact Details:
• Venue: Netaji Subhas Institute of Technology (NSIT), Amhara, Bihta, Patna – 801106, Bihar (~30 km west of Patna).
• Conference Convenor: Dr. Atif Hussain (Assistant Professor, Department of Civil Engineering, NSIT).
• Email: etims2027@nsiterp.in
• Phone: +91 83402 58426`,
    sourceUrl: '/contact',
    sourceLabel: 'Venue & Contact'
  },
  {
    keywords: ['nsit', 'institute', 'college', 'campus', 'approval', 'aicte', 'affiliated', 'departments'],
    answer: `About NSIT:
• Established in 2007 at Amhara, Bihta, Patna (~9.2-acre campus).
• Approved by AICTE, New Delhi and Govt. of Bihar (Dept. of Science & Technology).
• Affiliated with Bihar Engineering University (B.Tech), State Board of Technical Education (Diploma), and Aryabhatta Knowledge University (Management).
• 7 Academic Departments: Civil, Mechanical, EEE, CSE, Applied Sciences, Management, and English & Humanities.`,
    sourceUrl: '/about-nsit',
    sourceLabel: 'About Host Institution (NSIT)'
  },
  {
    keywords: ['committee', 'patron', 'convenor', 'organizers', 'advisory', 'who is', 'chair'],
    answer: `Key Organising Committee:
• Chief Patron: Mr. M. M. Singh (Chairman, NSIT)
• Patron: Mrs. Nitu Singh (Managing Director, NSIT)
• Co-Patron: Dr. Jyotirmayee Dalei (Director, NSIT)
• Convenor: Dr. Atif Hussain (Assistant Professor, Civil Engineering, NSIT)
• Co-Convenors: Dr. Rajan Kumar, Dr. Gautam, Mr. Deepansh Yadav, Md. Farrukh, Mr. Nilanjan Manna
• Advisory Committee includes senior professors from IIT Patna, NIT Surathkal, GEC Munger, and GEC Bhojpur.`,
    sourceUrl: '/committees',
    sourceLabel: 'Organising Committees'
  },
  {
    keywords: ['publish', 'publication', 'scopus', 'springer', 'ieee', 'wos', 'indexing', 'proceedings', 'journal'],
    answer: `Official Review & Publication Statement:
All submissions undergo preliminary screening for relevance, originality, and similarity, followed by independent peer review. Publication arrangements with an academic publisher are currently being explored; proceedings outlet, indexing, manuscript requirements, and publication charges will be announced only after formal confirmation. No publication or indexing guarantee is made.`,
    sourceUrl: '/about',
    sourceLabel: 'Publication Policy'
  },
  {
    keywords: ['award', 'awards', 'best paper', 'poster', 'student award', 'prizes'],
    answer: `Conference Awards:
• Best Paper Award
• Best Student Paper Award
• Best Poster Award
Awards may be presented based on originality, research quality, and technical presentation, subject to committee evaluation.`,
    sourceUrl: '/about',
    sourceLabel: 'Conference Awards'
  },
  {
    keywords: ['accommodation', 'hotel', 'stay', 'hostel', 'boarding', 'lodge'],
    answer: `Accommodation Information:
Limited accommodation may be available on prior request, subject to availability. Travel and local transit details will be communicated through the conference website as milestones approach.`,
    sourceUrl: '/contact',
    sourceLabel: 'Venue Information'
  }
];

export const AiService = {
  async queryAssistant(query: string): Promise<{ text: string; sourceUrl?: string; sourceLabel?: string }> {
    // Simulate brief thinking delay for realistic UX
    await new Promise(resolve => setTimeout(resolve, 350));

    const normalized = query.toLowerCase().trim();
    if (!normalized) {
      return {
        text: "Please ask any question regarding ETIMS 2027 tracks, dates, fees, venue, or guidelines."
      };
    }

    // Score knowledge chunks
    let bestChunk: KnowledgeChunk | null = null;
    let maxScore = 0;

    for (const chunk of KNOWLEDGE_BASE) {
      let score = 0;
      for (const kw of chunk.keywords) {
        if (normalized.includes(kw)) {
          // Weight multi-word keywords higher
          score += kw.includes(' ') ? 4 : 2;
        }
      }
      if (score > maxScore) {
        maxScore = score;
        bestChunk = chunk;
      }
    }

    if (bestChunk && maxScore >= 2) {
      return {
        text: bestChunk.answer,
        sourceUrl: bestChunk.sourceUrl,
        sourceLabel: bestChunk.sourceLabel
      };
    }

    // Strict guardrail fallback
    return {
      text: "I can't confirm that from the approved conference documents. For specific inquiries not covered in the official brochure, please contact Conference Convenor Dr. Atif Hussain directly at etims2027@nsiterp.in or call +91 83402 58426.",
      sourceUrl: '/contact',
      sourceLabel: 'Convenor Contact'
    };
  }
};
