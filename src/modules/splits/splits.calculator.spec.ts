import { describe, it, expect } from 'vitest';
import { calculateSplits } from './splits.calculator';
import { AppError } from '../../errors/AppError';

describe('Split Calculator', () => {
  it('should split equally and distribute remainder cents accurately', () => {
    // R$ 10,00 (1000 centavos) dividido por 3 pessoas = 334, 333, 333
    const result = calculateSplits(1000, 'EQUAL', [
      { userId: 'user-1' },
      { userId: 'user-2' },
      { userId: 'user-3' },
    ]);

    expect(result).toEqual([
      { userId: 'user-1', owedInCents: 334 },
      { userId: 'user-2', owedInCents: 333 },
      { userId: 'user-3', owedInCents: 333 },
    ]);

    const totalDistributed = result.reduce((sum, item) => sum + item.owedInCents, 0);
    expect(totalDistributed).toBe(1000);
  });

  it('should split by percentage accurately', () => {
    const result = calculateSplits(20000, 'PERCENTAGE', [
      { userId: 'user-1', value: 70 },
      { userId: 'user-2', value: 30 },
    ]);

    expect(result).toEqual([
      { userId: 'user-1', owedInCents: 14000 },
      { userId: 'user-2', owedInCents: 6000 },
    ]);
  });

  it('should throw AppError when percentages do not sum to 100%', () => {
    expect(() =>
      calculateSplits(10000, 'PERCENTAGE', [
        { userId: 'user-1', value: 50 },
        { userId: 'user-2', value: 40 },
      ])
    ).toThrow(AppError);
  });

  it('should split by exact amounts when sum matches totalInCents', () => {
    const result = calculateSplits(5000, 'EXACT', [
      { userId: 'user-1', value: 3200 },
      { userId: 'user-2', value: 1800 },
    ]);

    expect(result).toEqual([
      { userId: 'user-1', owedInCents: 3200 },
      { userId: 'user-2', owedInCents: 1800 },
    ]);
  });

  it('should throw AppError when exact amounts do not match totalInCents', () => {
    expect(() =>
      calculateSplits(5000, 'EXACT', [
        { userId: 'user-1', value: 3000 },
        { userId: 'user-2', value: 1500 },
      ])
    ).toThrow(AppError);
  });
});