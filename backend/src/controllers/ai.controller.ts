import { Request, Response } from 'express';

export class AiController {
  static async chat(req: Request, res: Response) {
    try {
      const { message } = req.body;
      if (!message) {
        return res.status(400).json({ success: false, message: 'Message is required.' });
      }

      return res.json({
        success: true,
        reply: `Hello! I am the ETIMS 2027 Virtual Assistant. The 1st National Conference on Emerging Technologies, Innovation and Multidisciplinary Studies takes place on 23–24 July 2027 at Netaji Subhas Institute of Technology (NSIT), Bihta, Patna. You can submit papers across 8 technical tracks and register via the Delegate Portal!`
      });
    } catch (error: any) {
      console.error('[AI Chat Error]:', error);
      res.json({
        success: true,
        reply: 'Welcome to ETIMS 2027! For immediate assistance, please email nsit.etims2027@gmail.com or call +91 9876543210.'
      });
    }
  }

  static async getKnowledge(req: Request, res: Response) {
    res.json({
      success: true,
      knowledge: {
        conference: 'ETIMS 2027',
        dates: '23-24 July 2027',
        venue: 'Netaji Subhas Institute of Technology (NSIT), Amhara, Bihta, Patna - 801106',
        tracksCount: 8
      }
    });
  }

  static async getChunks(req: Request, res: Response) {
    res.json({ success: true, chunks: [] });
  }
}
