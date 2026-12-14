import { Request, Response } from 'express';
import { ENV } from '../config/env';

export class AiController {
  static async chat(req: Request, res: Response) {
    const { query } = req.body;
    if (!query || typeof query !== 'string') {
      return res.status(400).json({ success: false, message: 'Query string required.' });
    }

    const clean = query.trim();

    // If GEMINI_API_KEY is configured, call official Gemini API directly
    if (ENV.GEMINI_API_KEY) {
      try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${ENV.GEMINI_MODEL}:generateContent?key=${ENV.GEMINI_API_KEY}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [
              {
                role: 'user',
                parts: [
                  {
                    text: `You are the official AI Assistant for ETIMS 2027 (1st National Conference on Emerging Technologies, Innovation and Multidisciplinary Studies at NSIT Bihta, Patna, 23-24 July 2027). Answer the following query thoroughly and professionally: ${clean}`
                  }
                ]
              }
            ]
          })
        });

        const data = await response.json();
        if (data && data.candidates && data.candidates[0]?.content?.parts?.[0]?.text) {
          return res.json({
            success: true,
            answer: data.candidates[0].content.parts[0].text,
            source: 'Google Gemini AI Engine'
          });
        }
      } catch (err) {
        console.error('[Gemini API Error]', err);
      }
    }

    // Fallback built-in assistant response if Gemini API key not configured or failed
    return res.json({
      success: true,
      answer: `Regarding your query about "${clean}": ETIMS 2027 is the 1st National Conference on Emerging Technologies, Innovation and Multidisciplinary Studies held at Netaji Subhas Institute of Technology (NSIT), Bihta, Patna on 23–24 July 2027. Please ensure your research submissions comply with our 8 technical tracks and strict abstract word count guidelines.`,
      source: 'ETIMS 2027 Built-in Knowledge Engine'
    });
  }

  static getChunks(_req: Request, res: Response) {
    res.json({
      success: true,
      count: 2,
      chunks: [
        { id: '1', category: 'Dates & Venue', content: 'ETIMS 2027 at NSIT Bihta, 23-24 July 2027.' },
        { id: '2', category: 'Submission Rules', content: 'Abstract limit 250-300 words. PDF format required.' }
      ]
    });
  }

  static async reviewPaperWithGemini(paperTitle: string, paperAbstract: string, trackName: string): Promise<{ summary: string; strengths: string[]; weaknesses: string[]; methodologyConcerns: string[]; trackFit: string; languageQuality: string; suggestedQuestions: string[] }> {
    const defaultModel = ENV.GEMINI_MODEL || 'gemini-3.5-flash-lite';
    const fallbackModel = 'gemini-3.8-flash';

    if (!ENV.GEMINI_API_KEY) {
      throw new Error('AI analysis is unavailable right now (API key not configured).');
    }

    const prompt = `You are an expert academic peer reviewer for ETIMS 2027 conference.
Analyze this paper:
Title: "${paperTitle}"
Track: "${trackName}"
Abstract: "${paperAbstract}"

Return valid JSON with these exact keys:
- "summary": string (3-4 sentences summarizing the manuscript)
- "strengths": array of strings
- "weaknesses": array of strings
- "methodologyConcerns": array of strings
- "trackFit": string (explanation of whether the paper matches track ${trackName})
- "languageQuality": string
- "suggestedQuestions": array of strings (questions for the reviewer to ask the author)
Return ONLY JSON without markdown wrapping.`;

    const makeReq = async (model: string) => {
      return await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': ENV.GEMINI_API_KEY,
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
        throw new Error('Please try again in a minute as the AI service is currently rate limited.');
      }
      throw new Error('AI analysis is unavailable right now.');
    }

    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) {
      throw new Error('AI analysis returned empty response.');
    }

    const cleanJson = text.replace(/```json/g, '').replace(/```/g, '').trim();
    const parsed = JSON.parse(cleanJson);
    return {
      summary: parsed.summary || 'Summary unavailable.',
      strengths: Array.isArray(parsed.strengths) ? parsed.strengths : [],
      weaknesses: Array.isArray(parsed.weaknesses) ? parsed.weaknesses : [],
      methodologyConcerns: Array.isArray(parsed.methodologyConcerns) ? parsed.methodologyConcerns : [],
      trackFit: parsed.trackFit || 'Track fit evaluated.',
      languageQuality: parsed.languageQuality || 'Standard academic writing.',
      suggestedQuestions: Array.isArray(parsed.suggestedQuestions) ? parsed.suggestedQuestions : []
    };
  }
}
