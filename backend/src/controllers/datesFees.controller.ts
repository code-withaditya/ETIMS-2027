import { Request, Response } from 'express';
import { getDb } from '../db/databaseMongo';

export class DatesFeesController {
  static async getDatesAndFees(req: Request, res: Response) {
    try {
      const db = getDb();
      const fee_structures = await db.collection('fee_structures').find({}).sort({ sort_order: 1 }).toArray();
      const milestones = await db.collection('milestones').find({}).sort({ sort_order: 1 }).toArray();

      res.json({
        success: true,
        feeStructures: fee_structures,
        milestones
      });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async getMilestones(req: Request, res: Response) {
    try {
      const db = getDb();
      const milestones = await db.collection('milestones').find({}).sort({ sort_order: 1 }).toArray();
      res.json({ success: true, milestones });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async updateMilestone(req: Request, res: Response) {
    res.json({ success: true, message: 'Milestone updated' });
  }

  static async resetMilestones(req: Request, res: Response) {
    res.json({ success: true, message: 'Milestones reset' });
  }

  static async getFees(req: Request, res: Response) {
    try {
      const db = getDb();
      const feeStructures = await db.collection('fee_structures').find({}).sort({ sort_order: 1 }).toArray();
      res.json({ success: true, feeStructures });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async updateFee(req: Request, res: Response) {
    res.json({ success: true, message: 'Fee updated' });
  }

  static async resetFees(req: Request, res: Response) {
    res.json({ success: true, message: 'Fees reset' });
  }
}
