import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { title, abstractText, keywords, wordCount, trackName } = await req.json();
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json({
        success: false,
        message: 'AI analysis is unavailable right now (API key not configured).'
      }, { status: 200 });
    }

    const defaultModel = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
    const fallbackModel = 'gemini-3.8-flash';

    const prompt = `You are an expert academic peer reviewer for ETIMS 2027 conference.
Analyze this paper:
Title: "${title}"
Track: "${trackName || 'General Track'}"
Keywords: "${(keywords || []).join(', ')}"
Word Count: ${wordCount}
Abstract: "${abstractText}"

Return valid JSON with these exact keys:
- "summary": string (3-4 sentences summarizing the manuscript)
- "strengths": array of strings
- "weaknesses": array of strings
- "methodologyConcerns": array of strings
- "trackFit": string (explanation of whether the paper matches track)
- "languageQuality": string
- "suggestedQuestions": array of strings (questions for the reviewer to ask the author)
Return ONLY valid JSON without markdown wrapping.`;

    const makeReq = async (model: string) => {
      return await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: 'You are an expert academic peer reviewer for ETIMS 2027.' }] },
          contents: [{ role: 'user', parts: [{ text: prompt }] }]
        })
      });
    };

    let response = await makeReq(defaultModel);
    if (!response.ok && (response.status === 404 || response.status === 400)) {
      response = await makeReq(fallbackModel);
    }

    if (!response.ok) {
      if (response.status === 429) {
        return NextResponse.json({
          success: false,
          message: 'Please try again in a minute as the AI service is currently rate limited.'
        }, { status: 200 });
      }
      return NextResponse.json({
        success: false,
        message: 'AI analysis is unavailable right now.'
      }, { status: 200 });
    }

    const data = await response.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    if (!rawText) {
      return NextResponse.json({
        success: false,
        message: 'AI analysis returned empty response.'
      }, { status: 200 });
    }

    const cleanedJson = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
    const parsed = JSON.parse(cleanedJson);

    return NextResponse.json({
      success: true,
      summary: parsed.summary || 'Summary unavailable.',
      strengths: Array.isArray(parsed.strengths) ? parsed.strengths : [],
      weaknesses: Array.isArray(parsed.weaknesses) ? parsed.weaknesses : [],
      methodologyConcerns: Array.isArray(parsed.methodologyConcerns) ? parsed.methodologyConcerns : [],
      trackFit: parsed.trackFit || 'Track fit evaluated.',
      languageQuality: parsed.languageQuality || 'Standard academic writing.',
      suggestedQuestions: Array.isArray(parsed.suggestedQuestions) ? parsed.suggestedQuestions : []
    });
  } catch (err: any) {
    console.error('AI Paper Review Route Error:', err?.message || err);
    return NextResponse.json({
      success: false,
      message: 'AI analysis is unavailable right now.'
    }, { status: 200 });
  }
}
