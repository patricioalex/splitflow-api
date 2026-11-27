import { prisma } from '../../config/prisma';
import { AppError } from '../../errors/AppError';
import type { CreateTransactionInput, ListTransactionsQuery } from './transactions.schema';

export class TransactionsService {
  async create(userId: string, data: CreateTransactionInput) {
    return prisma.transaction.create({
      data: {
        title: data.title,
        amountInCents: data.amountInCents,
        type: data.type,
        category: data.category,
        date: data.date ?? new Date(),
        userId,
      },
    });
  }

  async list(userId: string, filters: ListTransactionsQuery) {
    return prisma.transaction.findMany({
      where: {
        userId,
        ...(filters.type && { type: filters.type }),
        ...(filters.category && {
          category: { contains: filters.category, mode: 'insensitive' },
        }),
      },
      orderBy: { date: 'desc' },
    });
  }

  async getSummary(userId: string) {
    const grouped = await prisma.transaction.groupBy({
      by: ['type'],
      where: { userId },
      _sum: { amountInCents: true },
    });

    const totalIncomeInCents =
      grouped.find((item) => item.type === 'INCOME')?._sum.amountInCents ?? 0;

    const totalExpenseInCents =
      grouped.find((item) => item.type === 'EXPENSE')?._sum.amountInCents ?? 0;

    return {
      totalIncomeInCents,
      totalExpenseInCents,
      balanceInCents: totalIncomeInCents - totalExpenseInCents,
    };
  }

  async delete(userId: string, transactionId: string) {
    const transaction = await prisma.transaction.findUnique({
      where: { id: transactionId },
    });

    if (!transaction || transaction.userId !== userId) {
      throw new AppError('Transaction not found', 404);
    }

    await prisma.transaction.delete({
      where: { id: transactionId },
    });
  }
}