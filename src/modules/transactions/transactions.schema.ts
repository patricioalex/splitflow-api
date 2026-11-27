import { z } from 'zod';

export const createTransactionSchema = z.object({
  title: z.string().min(2, 'Title must have at least 2 characters'),
  amountInCents: z.number().int().positive('Amount must be greater than zero'),
  type: z.enum(['INCOME', 'EXPENSE']),
  category: z.string().min(2, 'Category is required'),
  date: z.coerce.date().optional(),
});

export const listTransactionsQuerySchema = z.object({
  type: z.enum(['INCOME', 'EXPENSE']).optional(),
  category: z.string().optional(),
});

export const transactionIdParamSchema = z.object({
  id: z.uuid('Invalid transaction ID'),
});

export type CreateTransactionInput = z.infer<typeof createTransactionSchema>;
export type ListTransactionsQuery = z.infer<typeof listTransactionsQuerySchema>;