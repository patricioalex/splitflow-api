import type { Request, Response } from 'express';
import { SplitsService } from './splits.service';
import { createSplitExpenseSchema, splitIdParamSchema } from './splits.schema';

const splitsService = new SplitsService();

export class SplitsController {
  async create(req: Request, res: Response) {
    const data = createSplitExpenseSchema.parse(req.body);
    const expense = await splitsService.createExpense(req.userId, data);
    return res.status(201).json(expense);
  }

  async settle(req: Request, res: Response) {
    const { splitId } = splitIdParamSchema.parse(req.params);
    const updated = await splitsService.settleSplit(req.userId, splitId);
    return res.status(200).json(updated);
  }
}