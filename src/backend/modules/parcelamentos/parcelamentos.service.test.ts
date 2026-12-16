import { beforeEach, describe, expect, it, vi } from 'vitest';

const repository = vi.hoisted(() => ({
  findMany: vi.fn(),
  findById: vi.fn(),
  createWithParcelas: vi.fn(),
  updateWithParcelas: vi.fn(),
  cancel: vi.fn(),
  delete: vi.fn(),
}));

vi.mock('./parcelamentos.repository', () => ({ parcelamentosRepository: repository }));

import { ConflictError, NotFoundError, ValidationError } from '@/backend/shared/errors';
import { parcelamentosService } from './parcelamentos.service';
import type { Parcelamento } from './parcelamentos.types';

const parcelamento: Parcelamento = {
  id: 'p1',
  userId: 'user-1',
  description: 'Notebook',
  totalAmount: 1200,
  totalInstallments: 3,
  startDate: '2026-01-10',
  category: 9,
  status: 'active',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};

describe('parcelamentosService', () => {
  beforeEach(() => {
    Object.values(repository).forEach((mock) => mock.mockReset());
    repository.findById.mockResolvedValue(parcelamento);
  });

  it('creates the plan together with its generated installments', async () => {
    const { description, totalAmount, totalInstallments, startDate, category } = parcelamento;
    const data = { description, totalAmount, totalInstallments, startDate, category };

    await parcelamentosService.create('user-1', data);

    const [userId, saved, parcelas] = repository.createWithParcelas.mock.calls[0]!;
    expect(userId).toBe('user-1');
    expect(saved).toEqual(data);
    expect(parcelas).toHaveLength(3);
  });

  it('rejects a category that is not an expense category', async () => {
    const { description, totalAmount, totalInstallments, startDate } = parcelamento;

    await expect(
      parcelamentosService.create('user-1', { description, totalAmount, totalInstallments, startDate, category: 50 })
    ).rejects.toThrow(ValidationError);
    expect(repository.createWithParcelas).not.toHaveBeenCalled();
  });

  it("treats another user's plan as not found", async () => {
    await expect(parcelamentosService.cancel('user-2', 'p1')).rejects.toThrow(NotFoundError);
    expect(repository.cancel).not.toHaveBeenCalled();
  });

  it('only cancels active plans', async () => {
    repository.findById.mockResolvedValue({ ...parcelamento, status: 'cancelled' });

    await expect(parcelamentosService.cancel('user-1', 'p1')).rejects.toThrow(ConflictError);
    expect(repository.cancel).not.toHaveBeenCalled();
  });

  it('only edits active plans', async () => {
    repository.findById.mockResolvedValue({ ...parcelamento, status: 'cancelled' });

    await expect(parcelamentosService.update('user-1', 'p1', { totalAmount: 900 })).rejects.toThrow(ConflictError);
    expect(repository.updateWithParcelas).not.toHaveBeenCalled();
  });

  it('regenerates the installments from the merged data on edit', async () => {
    await parcelamentosService.update('user-1', 'p1', { totalAmount: 900 });

    const [id, saved, parcelas] = repository.updateWithParcelas.mock.calls[0]!;
    expect(id).toBe('p1');
    expect(saved).toMatchObject({ description: 'Notebook', totalAmount: 900, totalInstallments: 3 });
    expect(parcelas.map((p: { amount: number }) => p.amount)).toEqual([300, 300, 300]);
  });
});
