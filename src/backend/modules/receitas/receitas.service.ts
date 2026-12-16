// Service do módulo Receitas.
// Receita é uma transação do tipo INCOME: as regras (dono do registro, paginação,
// categoria compatível com o tipo) ficam em transactionsService.

import { TransactionType } from '@/backend/shared/categories';
import { transactionsService, type TransactionScope } from '@/backend/modules/transactions';
import type {
  Receita,
  CreateReceitaDto,
  UpdateReceitaDto,
  ListReceitasQuery,
  PaginatedReceitas,
} from './receitas.types';

const SCOPE: TransactionScope = { type: TransactionType.INCOME, resource: 'Receita' };

export const receitasService = {
  async list(userId: string, query: ListReceitasQuery = {}): Promise<PaginatedReceitas> {
    return transactionsService.list(userId, { ...query, type: TransactionType.INCOME });
  },

  async getById(userId: string, id: string): Promise<Receita> {
    return transactionsService.getById(userId, id, SCOPE);
  },

  async create(userId: string, data: CreateReceitaDto): Promise<Receita> {
    return transactionsService.create(userId, { ...data, type: TransactionType.INCOME });
  },

  async update(userId: string, id: string, data: UpdateReceitaDto): Promise<Receita> {
    return transactionsService.update(userId, id, { ...data, type: TransactionType.INCOME }, SCOPE);
  },

  async remove(userId: string, id: string): Promise<void> {
    return transactionsService.remove(userId, id, SCOPE);
  },
};
