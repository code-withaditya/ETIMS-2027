import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { query, activeKnowledge } = await req.json();
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json({
        text: "Gemini API key is not configured on the server. Please configure GEMINI_API_KEY.",
        sourceLabel: "Server Configuration Notice"
      }, { status: 200 });
    }

    const defaultModel = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
    const fallbackModel = 'gemini-2.0-flash';

    const activeList = Array.isArray(activeKnowledge) ? activeKnowledge.filter((k: any) => k.isActive !== false) : [];
    const qLower = (query || '').toLowerCase();
    const scored = activeList.map((k: any) => {
      let score = 0;
      const titleL = (k.title || '').toLowerCase();
      const contentL = (k.content || '').toLowerCase();
      const catL = (k.category || '').toLowerCase();

      // Synonym expansion & boosting
      const queryKeywords = qLower.split(/\s+/).filter((w: string) => w.length > 2);
      if (qLower.includes('fee') || qLower.includes('cost') || qLower.includes('price') || qLower.includes('kitni')) {
        queryKeywords.push('fee', 'faculty', 'industry', 'rs', 'rupees');
      }
      if (qLower.includes('date') || qLower.includes('deadline') || qLower.includes('last date')) {
        queryKeywords.push('deadline', 'provisional', 'march', 'july');
      }
      if (qLower.includes('scopus') || qLower.includes('indexing') || qLower.includes('publication')) {
        queryKeywords.push('indexing', 'publisher', 'organising', 'explore');
      }
      if (qLower.includes('convenor') || qLower.includes('contact') || qLower.includes('phone') || qLower.includes('email')) {
        queryKeywords.push('atif', 'hussain', 'etims2027@nsiterp.in');
      }
      if (qLower.includes('t6') || qLower.includes('track 6')) {
        queryKeywords.push('t6', 'applied science');
      }

      for (const w of queryKeywords) {
        if (titleL.includes(w)) score += 4;
        if (contentL.includes(w)) score += 1;
        if (catL.includes(w)) score += 2;
      }
      return { k, score };
    });

    scored.sort((a, b) => b.score - a.score);
    const topRelevant = scored.filter(s => s.score > 0).slice(0, 4).map(s => s.k);
    if (topRelevant.length === 0 && activeList.length > 0) {
      const notAnnounced = activeList.find((k: any) => (k.title || '').toLowerCase().includes('not announced')) || activeList[0];
      if (notAnnounced) topRelevant.push(notAnnounced);
    }

    const knowledgeContext = topRelevant.map((k: any) => `[${k.category}] ${k.title}:\n${k.content}`).join('\n\n');

    const systemPrompt = `You are the ETIMS 2027 AI Assistant for the 1st National Conference at NSIT Bihta, Patna. Answer ONLY from the provided context. If the answer is not in the context, say it has not been announced yet and give etims2027@nsiterp.in and +91 83402 58426. Never invent dates, fees, speakers, indexing or publisher names. Dates are tentative. Reply in the user's language (English or Hindi). Keep answers to 3-5 short sentences, plain text with no markdown symbols, so they sound natural when spoken.`;

    const makeGeminiRequest = async (modelToUse: string) => {
      return await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${modelToUse}:generateContent`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: systemPrompt }]
          },
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text: `Context:\n${knowledgeContext}\n\nQuestion: ${query}`
                }
              ]
            }
          ]
        })
      });
    };

    let response = await makeGeminiRequest(defaultModel);

    if (!response.ok && (response.status === 404 || response.status === 400)) {
      const errPeek = await response.text();
      console.warn(`Model ${defaultModel} returned ${response.status}, retrying with fallback model ${fallbackModel}. Details:`, errPeek);
      response = await makeGeminiRequest(fallbackModel);
    }

    if (!response.ok) {
      const errText = await response.text();
      console.error(`Gemini API error (Status ${response.status}):`, errText);
      if (response.status === 429) {
        return NextResponse.json({
          text: "Please try again in a minute as the AI service is currently rate limited.",
          sourceLabel: "Rate Limit Notice"
        }, { status: 200 });
      }
      if (topRelevant.length > 0) {
        const best = topRelevant[0];
        const combined = topRelevant.slice(0, 2).map((k: any) => `${k.title}: ${k.content}`).join('\n\n');
        return NextResponse.json({
          text: combined,
          sourceUrl: '/admin/ai-knowledge',
          sourceLabel: best.title || 'ETIMS 2027 Knowledge Base'
        }, { status: 200 });
      }
      return NextResponse.json({
        text: "This information has not been announced yet. Please contact Convenor Dr. Atif Hussain at etims2027@nsiterp.in or +91 83402 58426.",
        sourceLabel: "ETIMS 2027 Helpdesk"
      }, { status: 200 });
    }

    const data = await response.json();
    const candidateText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "No response generated.";

    let sourceUrl = '/admin/ai-knowledge';
    let sourceLabel = 'ETIMS 2027 Knowledge Base';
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
    console.error('AI chat route exception:', err?.message || err);
    return NextResponse.json({
      text: "An unexpected error occurred while processing your request. Please contact Convenor Dr. Atif Hussain at etims2027@nsiterp.in.",
      sourceLabel: "System Support"
    }, { status: 200 });
  }
}
