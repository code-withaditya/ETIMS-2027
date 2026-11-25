import { Request, Response } from 'express';
import { BROCHURE_DATA } from '../config/brochureData';

export interface KnowledgeChunk {
  id: string;
  category: string;
  keywords: string[];
  content: string;
}

const KNOWLEDGE_BASE: KnowledgeChunk[] = [
  {
    id: "chunk-dates-venue",
    category: "Dates & Venue",
    keywords: ["date", "dates", "when", "venue", "where", "location", "address", "bihta", "patna", "mode", "physical"],
    content: `ETIMS 2027 is tentatively scheduled for 23–24 July 2027 at Netaji Subhas Institute of Technology (NSIT), Amhara, Bihta, Patna – 801106, Bihar, India (~30 km west of Patna). The conference is conducted strictly in Physical (In-Person) Mode. Official Notice Reference: NSIT/DO/NOT/128/26.`
  },
  {
    id: "chunk-scope-tracks",
    category: "Themes & Tracks",
    keywords: ["theme", "themes", "track", "tracks", "scope", "cse", "eee", "ece", "civil", "mechanical", "management", "humanities"],
    content: `ETIMS 2027 features 4 primary themes (Science, Engineering, Management, Humanities) across 8 technical tracks:
- Track T1: Computer Science and Artificial Intelligence
- Track T2: Electronics, Communication and Smart Systems
- Track T3: Electrical Engineering and Green Energy
- Track T4: Mechanical Systems, Materials and Manufacturing
- Track T5: Civil, Infrastructure and Environmental Engineering
- Track T6: Applied Sciences and Interdisciplinary Technologies
- Track T7: Management, Innovation, Entrepreneurship and Circular Economy
- Track T8: Humanities, Language, Ethics, Society and Library Science.`
  },
  {
    id: "chunk-submission-rules",
    category: "Paper Submission Rules",
    keywords: ["submission", "paper", "abstract", "word count", "limit", "format", "pdf", "docx", "screening", "similarity", "plagiarism"],
    content: `Author Guidelines:
- Abstract Word Limit: Strictly 250 to 300 words.
- Format: Complete original manuscripts in PDF or DOCX format (Max file size: 10 MB).
- Review Policy: All submissions undergo preliminary screening for relevance and originality, followed by peer review.
- Publication Statement: Arrangements with an academic publisher are currently being explored; proceedings outlet, indexing, and publication charges will be announced only after formal confirmation. No publication or indexing guarantee is made.
- Presentation: At least one author must register and present in person at NSIT Bihta.`
  },
  {
    id: "chunk-fees",
    category: "Registration Fees",
    keywords: ["fee", "fees", "cost", "price", "registration", "payment", "early bird", "regular", "student", "faculty", "industry"],
    content: `Registration Fee Slabs (Includes Kit, Technical Sessions, Working Lunches, High Tea & Certificates):
- Faculty / Academicians: Early Bird ₹2,500 | Regular ₹3,000
- Industry Professionals: Early Bird ₹3,500 | Regular ₹4,000
- Research Scholars / PG: Early Bird ₹1,500 | Regular ₹2,000
- UG Students: Early Bird ₹800 | Regular ₹1,000
- Non-presenting Co-author / Attendee: ₹500
Early Bird Deadline: 20 June 2027 (Provisional). Final Registration Deadline: 10 July 2027.`
  },
  {
    id: "chunk-contacts-convenors",
    category: "Convenor Contact & Leadership",
    keywords: ["contact", "convenor", "email", "phone", "organizer", "who", "patron", "atif"],
    content: `Conference Convenor:
- Dr. Atif Hussain (Assistant Professor, Department of Civil Engineering, NSIT)
- Email: etims2027@nsiterp.in
- Phone: +91 83402 58426
- Host Institution: Netaji Subhas Institute of Technology, Amhara, Bihta, Patna – 801106, Bihar.`
  }
];

export class AiController {
  static chat(req: Request, res: Response) {
    const { query } = req.body;
    if (!query || typeof query !== 'string') {
      return res.status(400).json({ success: false, message: 'Query string required.' });
    }

    const clean = query.trim().toLowerCase();

    // Check negative / unverified prompts
    if (clean.includes('scopus') || clean.includes('ugc-care') || clean.includes('springer') || clean.includes('ieee') || clean.includes('published in')) {
      return res.json({
        success: true,
        answer: "Per the official brochure statement: Publication arrangements with an academic publisher are currently being explored; proceedings outlet, indexing, manuscript requirements, and publication charges will be announced only after formal confirmation. No publication or indexing guarantee is made.",
        source: "Official Brochure Review & Publication Policy"
      });
    }

    // Rank matching chunks
    const scored = KNOWLEDGE_BASE.map(chunk => {
      let score = 0;
      chunk.keywords.forEach(kw => {
        if (clean.includes(kw)) score += 2;
      });
      return { chunk, score };
    }).sort((a, b) => b.score - a.score);

    if (scored.length > 0 && scored[0].score > 0) {
      return res.json({
        success: true,
        answer: scored[0].chunk.content,
        category: scored[0].chunk.category
      });
    }

    return res.json({
      success: true,
      answer: "I am the ETIMS 2027 Conference Assistant. I can assist you with conference dates, the 8 technical tracks, submission deadlines, abstract word limits (strictly 250–300 words), registration fee tiers, and venue information at NSIT Bihta, Patna. Please ask any conference question!",
      category: "General Assistant"
    });
  }

  static getChunks(_req: Request, res: Response) {
    res.json({
      success: true,
      count: KNOWLEDGE_BASE.length,
      chunks: KNOWLEDGE_BASE
    });
  }
}
