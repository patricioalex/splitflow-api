import type { Request, Response } from 'express';
import { TransactionsService } from './transactions.service';
import {
  createTransactionSchema,
  listTransactionsQuerySchema,
  transactionIdParamSchema,
} from './transactions.schema';

const transactionsService = new TransactionsService();

export class TransactionsController {
  async create(req: Request, res: Response) {
    const data = createTransactionSchema.parse(req.body);
    const transaction = await transactionsService.create(req.userId, data);
    return res.status(201).json(transaction);
  }

  async list(req: Request, res: Response) {
    const filters = listTransactionsQuerySchema.parse(req.query);
    const transactions = await transactionsService.list(req.userId, filters);
    return res.status(200).json(transactions);
  }

  async summary(req: Request, res: Response) {
    const summary = await transactionsService.getSummary(req.userId);
    return res.status(200).json(summary);
  }

  async delete(req: Request, res: Response) {
    const { id } = transactionIdParamSchema.parse(req.params);
    await transactionsService.delete(req.userId, id);
    return res.status(204).send();
  }
}