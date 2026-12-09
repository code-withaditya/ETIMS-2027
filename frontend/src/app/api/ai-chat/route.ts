import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { query, activeKnowledge } = await req.json();
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json({
        text: "Gemini API key is not configured on the server (process.env.GEMINI_API_KEY). Please configure your environment variables.",
        sourceLabel: "Server Configuration Notice"
      }, { status: 200 });
    }

    const knowledgeContext = Array.isArray(activeKnowledge)
      ? activeKnowledge.map((k: any) => `[${k.category}] ${k.title}:\n${k.content}`).join('\n\n')
      : '';

    const systemPrompt = `You are the official AI Assistant for ETIMS 2027 (1st National Conference on Emerging Technologies, Innovation and Multidisciplinary Studies), scheduled for 23–24 July 2027 (tentative/provisional) in physical mode at Netaji Subhas Institute of Technology (NSIT), Amhara, Bihta, Patna – 801106, Bihar, India (Est. 2007; affiliated with BEU, SBTE, AKU; approved by AICTE & DST Bihar).
Leadership: Chief Patron Mr. M. M. Singh, Patron Mrs. Nitu Singh, Co-Patron Dr. Jyotirmayee Dalei, Convenor Dr. Atif Hussain (etims2027@nsiterp.in, +91 83402 58426).
8 Technical Tracks: T1 Computer Science & AI, T2 Civil Engineering & Infrastructure, T3 Electrical Engineering, T4 Mechanical & Manufacturing Engineering, T5 Electronics & Communication Engineering, T6 Applied Science, T7 Management, T8 Humanities & Library Science.
Registration Fees (INR - Early Bird till 20 June 2027 / Regular till 10 July 2027): Faculty ₹2,500 / ₹3,000; Industry ₹3,500 / ₹4,000; Research Scholars/PG ₹1,500 / ₹2,000; UG Students ₹800 / ₹1,000; Non-Presenting Co-Author/Attendee ₹500 / ₹500. Publication charges (if any) notified separately after confirmation. Indexing arrangements are under exploration with no guarantee.
Awards: Best Paper, Best Student Paper, Best Poster.

Active CMS Knowledge Base & Uploaded Records:
${knowledgeContext}

Instructions:
1. Provide accurate, helpful, professional, and well-structured answers grounded strictly in ETIMS 2027 facts.
2. If information is provisional, tentative, or unconfirmed, explicitly state so.
3. If specific details are not found in the knowledge base, state so clearly and direct the user to Convenor Dr. Atif Hussain at etims2027@nsiterp.in or +91 83402 58426.
4. Keep formatting clean with markdown headings/bullet points where helpful.`;

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          { role: 'user', parts: [{ text: `${systemPrompt}\n\nUser Question: ${query}` }] }
        ]
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error('Gemini API error:', errText);
      return NextResponse.json({
        text: "I encountered an error communicating with Google Gemini AI. Please try again or contact Convenor Dr. Atif Hussain at etims2027@nsiterp.in.",
        sourceLabel: "AI Gateway Error"
      }, { status: 200 });
    }

    const data = await response.json();
    const candidateText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "No response generated.";

    let sourceUrl = '/admin/ai-knowledge';
    let sourceLabel = 'ETIMS 2027 Knowledge Base';
    const qLower = query.toLowerCase();
    if (qLower.includes('track')) { sourceUrl = '/tracks'; sourceLabel = 'Technical Tracks Overview'; }
    else if (qLower.includes('fee') || qLower.includes('cost') || qLower.includes('registration')) { sourceUrl = '/fees'; sourceLabel = 'Delegate Fee Schedule'; }
    else if (qLower.includes('date') || qLower.includes('deadline')) { sourceUrl = '/important-dates'; sourceLabel = 'Important Conference Dates'; }
    else if (qLower.includes('venue') || qLower.includes('reach') || qLower.includes('map')) { sourceUrl = '/venue'; sourceLabel = 'Venue & Travel Guide'; }
    else if (qLower.includes('signup') || qLower.includes('register')) { sourceUrl = '/participant/signup/'; sourceLabel = 'Participant Registration Portal'; }
    else if (qLower.includes('login')) { sourceUrl = '/participant/login/'; sourceLabel = 'Participant Login Portal'; }
    else if (qLower.includes('profile')) { sourceUrl = '/participant/profile/'; sourceLabel = 'Participant Profile Portal'; }
    else if (qLower.includes('volunteer')) { sourceUrl = '/volunteers/register'; sourceLabel = 'Student Volunteer Registration'; }
    else if (qLower.includes('sponsor')) { sourceUrl = '/#sponsors'; sourceLabel = 'Sponsors & Partners Section'; }

    return NextResponse.json({
      text: candidateText,
      sourceUrl,
      sourceLabel
    });
  } catch (err: any) {
    console.error('AI chat route exception:', err);
    return NextResponse.json({
      text: "An unexpected error occurred while processing your request. Please contact Convenor Dr. Atif Hussain at etims2027@nsiterp.in.",
      sourceLabel: "System Support"
    }, { status: 200 });
  }
}
