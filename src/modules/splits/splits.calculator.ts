import { AppError } from '../../errors/AppError';

export interface SplitParticipantInput {
  userId: string;
  value?: number;
}

export interface CalculatedSplit {
  userId: string;
  owedInCents: number;
}

export function calculateSplits(
  totalInCents: number,
  splitType: 'EQUAL' | 'PERCENTAGE' | 'EXACT',
  participants: SplitParticipantInput[]
): CalculatedSplit[] {
  if (participants.length === 0) {
    throw new AppError('At least one participant is required', 400);
  }

  if (splitType === 'EQUAL') {
    const count = participants.length;
    const baseAmount = Math.floor(totalInCents / count);
    const remainder = totalInCents % count;

    return participants.map((p, index) => ({
      userId: p.userId,
      // Distribui os centavos de resto nos primeiros participantes para fechar 100% da conta
      owedInCents: index < remainder ? baseAmount + 1 : baseAmount,
    }));
  }

  if (splitType === 'PERCENTAGE') {
    const totalPercentage = participants.reduce((acc, p) => acc + (p.value ?? 0), 0);
    if (Math.abs(totalPercentage - 100) > 0.01) {
      throw new AppError('Percentages must sum to 100%', 400);
    }

    let allocated = 0;
    return participants.map((p, index) => {
      if (index === participants.length - 1) {
        return { userId: p.userId, owedInCents: totalInCents - allocated };
      }
      const share = Math.round((totalInCents * (p.value ?? 0)) / 100);
      allocated += share;
      return { userId: p.userId, owedInCents: share };
    });
  }

  // EXACT
  const totalExact = participants.reduce((acc, p) => acc + (p.value ?? 0), 0);
  if (totalExact !== totalInCents) {
    throw new AppError('Exact split amounts must equal totalInCents', 400);
  }

  return participants.map((p) => ({
    userId: p.userId,
    owedInCents: p.value ?? 0,
  }));
}