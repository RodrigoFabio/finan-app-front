import { describe, expect, it } from 'vitest';
import { ValidationError } from '@/backend/shared/errors';
import { buildSchedule } from './parcelamentos.schedule';

const base = { description: 'Notebook', totalAmount: 1200, totalInstallments: 3, startDate: '2026-01-10' };

describe('buildSchedule', () => {
  it('generates one installment per month, numbered in the description', () => {
    expect(buildSchedule(base)).toEqual([
      { description: 'Notebook (1/3)', amount: 400, date: '2026-01-10' },
      { description: 'Notebook (2/3)', amount: 400, date: '2026-02-10' },
      { description: 'Notebook (3/3)', amount: 400, date: '2026-03-10' },
    ]);
  });

  it('puts the division remainder on the last installment so the sum matches the total', () => {
    const parcelas = buildSchedule({ ...base, totalAmount: 100 });

    expect(parcelas.map((p) => p.amount)).toEqual([33.33, 33.33, 33.34]);
    expect(Math.round(parcelas.reduce((sum, p) => sum + p.amount * 100, 0))).toBe(10000);
  });

  it('clamps to the last day of shorter months instead of spilling into the next one', () => {
    const parcelas = buildSchedule({ ...base, startDate: '2026-01-31', totalInstallments: 4 });

    expect(parcelas.map((p) => p.date)).toEqual(['2026-01-31', '2026-02-28', '2026-03-31', '2026-04-30']);
  });

  it('crosses the year boundary', () => {
    const parcelas = buildSchedule({ ...base, startDate: '2026-11-15' });

    expect(parcelas.map((p) => p.date)).toEqual(['2026-11-15', '2026-12-15', '2027-01-15']);
  });

  it('rejects a total too small to give every installment at least one cent', () => {
    expect(() => buildSchedule({ ...base, totalAmount: 0.02 })).toThrow(ValidationError);
  });
});
