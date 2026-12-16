// Service do módulo Despesas.
// Despesa é uma transação do tipo EXPENSE: as regras (dono do registro, paginação,
// categoria compatível com o tipo) ficam em transactionsService.

import { TransactionType } from '@/backend/shared/categories';
import { transactionsService, type TransactionScope } from '@/backend/modules/transactions';
import type {
  Despesa,
  CreateDespesaDto,
  UpdateDespesaDto,
  ListDespesasQuery,
  PaginatedDespesas,
} from './despesas.types';

const SCOPE: TransactionScope = { type: TransactionType.EXPENSE, resource: 'Despesa' };

export const despesasService = {
  async list(userId: string, query: ListDespesasQuery = {}): Promise<PaginatedDespesas> {
    return transactionsService.list(userId, { ...query, type: TransactionType.EXPENSE });
  },

  async getById(userId: string, id: string): Promise<Despesa> {
    return transactionsService.getById(userId, id, SCOPE);
  },

  async create(userId: string, data: CreateDespesaDto): Promise<Despesa> {
    return transactionsService.create(userId, { ...data, type: TransactionType.EXPENSE });
  },

  async update(userId: string, id: string, data: UpdateDespesaDto): Promise<Despesa> {
    return transactionsService.update(userId, id, { ...data, type: TransactionType.EXPENSE }, SCOPE);
  },

  async remove(userId: string, id: string): Promise<void> {
    return transactionsService.remove(userId, id, SCOPE);
  },
};
