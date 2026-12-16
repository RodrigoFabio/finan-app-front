import { beforeEach, describe, expect, it, vi } from 'vitest';

const repository = vi.hoisted(() => ({
  findMany: vi.fn(),
  findAll: vi.fn(),
  findById: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  delete: vi.fn(),
  sumByType: vi.fn(),
}));

vi.mock('./transactions.repository', () => ({ transactionsRepository: repository }));

import { NotFoundError, ValidationError } from '@/backend/shared/errors';
import { transactionsService } from './transactions.service';
import type { TransactionRecord } from './transactions.types';

const despesa: TransactionRecord = {
  id: 't1',
  userId: 'user-1',
  description: 'Almoço',
  amount: 42,
  type: 1,
  date: '2026-01-05',
  category: 1,
  createdAt: '2026-01-05T12:00:00.000Z',
  updatedAt: '2026-01-05T12:00:00.000Z',
};

describe('transactionsService', () => {
  beforeEach(() => {
    Object.values(repository).forEach((mock) => mock.mockReset());
    repository.findById.mockResolvedValue(despesa);
    repository.findMany.mockResolvedValue({ items: [], total: 0 });
  });

  it('defaults to page 1 with 20 items and caps the limit at 100', async () => {
    expect(await transactionsService.list('user-1')).toMatchObject({ page: 1, limit: 20 });
    expect(await transactionsService.list('user-1', { limit: 500 })).toMatchObject({ limit: 100 });
  });

  it("treats another user's transaction as not found", async () => {
    await expect(transactionsService.getById('user-2', 't1')).rejects.toThrow(NotFoundError);
  });

  it('treats a transaction of another type as not found within a scope', async () => {
    await expect(
      transactionsService.getById('user-1', 't1', { type: 2, resource: 'Receita' })
    ).rejects.toThrow(NotFoundError);
  });

  it('rejects a category that does not belong to the transaction type', async () => {
    await expect(
      transactionsService.create('user-1', { description: 'x', amount: 1, type: 2, date: '2026-01-05', category: 10 })
    ).rejects.toThrow(ValidationError);
    expect(repository.create).not.toHaveBeenCalled();
  });

  it('checks a category-only update against the stored type', async () => {
    // 4 (Farmácia) é despesa; 50 não existe em nenhum dos conjuntos.
    await transactionsService.update('user-1', 't1', { category: 4 });
    expect(repository.update).toHaveBeenCalledWith('t1', { category: 4 });

    await expect(transactionsService.update('user-1', 't1', { category: 50 })).rejects.toThrow(ValidationError);
  });

  it('does not delete without checking ownership first', async () => {
    await expect(transactionsService.remove('user-2', 't1')).rejects.toThrow(NotFoundError);
    expect(repository.delete).not.toHaveBeenCalled();
  });

  it('computes the balance as income minus expense', async () => {
    repository.sumByType.mockResolvedValue({ income: 1000, expense: 350.5 });

    expect(await transactionsService.getSummary('user-1', '2026-01-01', '2026-01-31')).toEqual({
      income: 1000,
      expense: 350.5,
      balance: 649.5,
    });
  });
});
