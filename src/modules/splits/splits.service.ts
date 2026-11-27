import { prisma } from '../../config/prisma';
import { AppError } from '../../errors/AppError';
import { calculateSplits } from './splits.calculator';
import type { CreateSplitExpenseInput } from './splits.schema';

export class SplitsService {
  async createExpense(paidById: string, data: CreateSplitExpenseInput) {
    const group = await prisma.group.findUnique({
      where: { id: data.groupId },
      include: { members: true },
    });

    if (!group) {
      throw new AppError('Group not found', 404);
    }

    const memberIds = new Set(group.members.map((m) => m.userId));
    if (!memberIds.has(paidById)) {
      throw new AppError('Payer must be a member of the group', 403);
    }

    for (const participant of data.participants) {
      if (!memberIds.has(participant.userId)) {
        throw new AppError(`User ${participant.userId} is not a member of this group`, 400);
      }
    }

    const calculatedSplits = calculateSplits(
      data.totalInCents,
      data.splitType,
      data.participants
    );

    // Transação atômica garantindo consistência entre a despesa e os rateios
    return prisma.$transaction(async (tx) => {
      const expense = await tx.groupExpense.create({
        data: {
          description: data.description,
          totalInCents: data.totalInCents,
          splitType: data.splitType,
          groupId: data.groupId,
          paidById,
          splits: {
            create: calculatedSplits.map((split) => ({
              userId: split.userId,
              owedInCents: split.owedInCents,
              // Quem pagou a despesa já tem sua própria cota quitada automaticamente
              isPaid: split.userId === paidById,
            })),
          },
        },
        include: {
          splits: {
            include: { user: { select: { id: true, name: true, email: true } } },
          },
        },
      });

      return expense;
    });
  }

  async settleSplit(userId: string, splitId: string) {
    const split = await prisma.expenseSplit.findUnique({
      where: { id: splitId },
      include: { expense: true },
    });

    if (!split) {
      throw new AppError('Split record not found', 404);
    }

    if (split.userId !== userId && split.expense.paidById !== userId) {
      throw new AppError('Not authorized to settle this split', 403);
    }

    return prisma.expenseSplit.update({
      where: { id: splitId },
      data: { isPaid: true },
    });
  }
}