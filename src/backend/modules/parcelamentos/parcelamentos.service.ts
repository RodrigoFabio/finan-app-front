// Service do módulo Parcelamentos.
// Um parcelamento é sempre despesa e gera, na criação, uma despesa por mês
// para cada parcela.

import { TransactionType, validateCategory } from '@/backend/shared/categories';
import { todayDateOnly } from '@/backend/shared/dates';
import { ConflictError, NotFoundError, ValidationError } from '@/backend/shared/errors';
import { parcelamentosRepository } from './parcelamentos.repository';
import { buildSchedule } from './parcelamentos.schedule';
import type {
  Parcelamento,
  CreateParcelamentoDto,
  UpdateParcelamentoDto,
} from './parcelamentos.types';

function assertExpenseCategory(category: number): void {
  if (!validateCategory(TransactionType.EXPENSE, category)) {
    throw new ValidationError('Categoria de despesa inválida para parcelamento');
  }
}

export const parcelamentosService = {
  async list(userId: string): Promise<Parcelamento[]> {
    return parcelamentosRepository.findMany(userId);
  },

  // Único ponto que confere se o parcelamento pertence ao usuário.
  async getById(userId: string, id: string): Promise<Parcelamento> {
    const parcelamento = await parcelamentosRepository.findById(id);
    if (!parcelamento || parcelamento.userId !== userId) {
      throw new NotFoundError('Parcelamento', id);
    }
    return parcelamento;
  },

  async create(userId: string, data: CreateParcelamentoDto): Promise<Parcelamento> {
    assertExpenseCategory(data.category);
    return parcelamentosRepository.createWithParcelas(userId, data, buildSchedule(data));
  },

  // Só parcelamentos ativos podem ser editados. Como valor, quantidade e
  // data inicial definem as parcelas, a edição regera todas elas.
  async update(userId: string, id: string, data: UpdateParcelamentoDto): Promise<Parcelamento> {
    const current = await this.getById(userId, id);
    if (current.status !== 'active') {
      throw new ConflictError('Apenas parcelamentos ativos podem ser editados');
    }
    const next: CreateParcelamentoDto = {
      description: data.description ?? current.description,
      totalAmount: data.totalAmount ?? current.totalAmount,
      totalInstallments: data.totalInstallments ?? current.totalInstallments,
      startDate: data.startDate ?? current.startDate,
      category: data.category ?? current.category,
    };
    assertExpenseCategory(next.category);
    return parcelamentosRepository.updateWithParcelas(id, next, buildSchedule(next));
  },

  // Remove as parcelas futuras (a de hoje, se houver, é mantida) e marca o
  // parcelamento como cancelado.
  async cancel(userId: string, id: string): Promise<void> {
    const current = await this.getById(userId, id);
    if (current.status !== 'active') {
      throw new ConflictError('Apenas parcelamentos ativos podem ser cancelados');
    }
    await parcelamentosRepository.cancel(id, todayDateOnly());
  },

  async remove(userId: string, id: string): Promise<void> {
    await this.getById(userId, id);
    await parcelamentosRepository.delete(id);
  },
};
