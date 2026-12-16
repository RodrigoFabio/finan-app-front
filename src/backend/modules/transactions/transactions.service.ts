// Service do módulo Transactions.
// Regras comuns a despesas e receitas: paginação, dono do registro e
// compatibilidade entre tipo e categoria.

import { validateCategory } from '@/backend/shared/categories';
import { NotFoundError, ValidationError } from '@/backend/shared/errors';
import { transactionsRepository } from './transactions.repository';
import type {
  TransactionRecord,
  ListTransactionsQuery,
  PaginatedTransactions,
  CreateTransactionData,
  UpdateTransactionData,
  TransactionSummary,
} from './transactions.types';

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

// Restringe a busca por id a um tipo (despesa/receita) e define o nome usado
// na mensagem de "não encontrado".
export interface TransactionScope {
  type?: number;
  resource: string;
}

const ANY_TRANSACTION: TransactionScope = { resource: 'Transação' };

function assertCategory(type: number, category: number): void {
  if (!validateCategory(type, category)) {
    throw new ValidationError('Categoria inválida para o tipo de transação');
  }
}

export const transactionsService = {
  async list(userId: string, query: ListTransactionsQuery = {}): Promise<PaginatedTransactions> {
    const { page: rawPage, limit: rawLimit, ...filters } = query;
    const page = Math.max(rawPage ?? DEFAULT_PAGE, 1);
    const limit = Math.min(Math.max(rawLimit ?? DEFAULT_LIMIT, 1), MAX_LIMIT);
    const { items, total } = await transactionsRepository.findMany(userId, { ...filters, page, limit });
    return { items, total, page, limit };
  },

  // Único ponto que confere se a transação pertence ao usuário. Responde
  // "não encontrado" também quando ela existe mas é de outra pessoa.
  async getById(
    userId: string,
    id: string,
    scope: TransactionScope = ANY_TRANSACTION
  ): Promise<TransactionRecord> {
    const transaction = await transactionsRepository.findById(id);
    const outOfScope = scope.type != null && transaction?.type !== scope.type;
    if (!transaction || transaction.userId !== userId || outOfScope) {
      throw new NotFoundError(scope.resource, id);
    }
    return transaction;
  },

  async create(userId: string, data: CreateTransactionData): Promise<TransactionRecord> {
    assertCategory(data.type, data.category);
    return transactionsRepository.create(userId, data);
  },

  async update(
    userId: string,
    id: string,
    data: UpdateTransactionData,
    scope: TransactionScope = ANY_TRANSACTION
  ): Promise<TransactionRecord> {
    const current = await this.getById(userId, id, scope);
    if (data.type != null || data.category != null) {
      assertCategory(data.type ?? current.type, data.category ?? current.category);
    }
    return transactionsRepository.update(id, data);
  },

  async remove(userId: string, id: string, scope: TransactionScope = ANY_TRANSACTION): Promise<void> {
    await this.getById(userId, id, scope);
    await transactionsRepository.delete(id);
  },

  async getSummary(userId: string, startDate: string, endDate: string): Promise<TransactionSummary> {
    const { income, expense } = await transactionsRepository.sumByType(userId, { startDate, endDate });
    return { income, expense, balance: income - expense };
  },
};
