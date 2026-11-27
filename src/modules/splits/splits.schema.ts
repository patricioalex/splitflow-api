import { z } from 'zod';

const participantSplitSchema = z.object({
  userId: z.string().uuid(),
  value: z.number().nonnegative().optional(), // Usado para PERCENTAGE (0-100) ou EXACT (em centavos)
});

export const createSplitExpenseSchema = z.object({
  groupId: z.string().uuid(),
  description: z.string().min(2),
  totalInCents: z.number().int().positive(),
  splitType: z.enum(['EQUAL', 'PERCENTAGE', 'EXACT']),
  participants: z.array(participantSplitSchema).min(1, 'At least one participant is required'),
});

export const splitIdParamSchema = z.object({
  splitId: z.string().uuid(),
});

export type CreateSplitExpenseInput = z.infer<typeof createSplitExpenseSchema>;