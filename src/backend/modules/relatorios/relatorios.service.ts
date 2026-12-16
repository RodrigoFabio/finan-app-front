// Service do módulo Relatórios.
// Relatórios são leituras sobre as transações do usuário em um período.

import { ValidationError } from '@/backend/shared/errors';
import { transactionsService } from '@/backend/modules/transactions';
import type {
  ResumoFinanceiro,
  QueryResumo,
  PeriodoRelatorio,
  ListTransacoesQuery,
  PaginatedRelatorios,
} from './relatorios.types';

// O período é sempre explícito: não existe padrão implícito de "mês atual".
function assertPeriodo(query: QueryResumo): PeriodoRelatorio {
  const { startDate, endDate } = query;
  if (!startDate || !endDate) {
    throw new ValidationError('Informe a data inicial e a data final do período');
  }
  if (startDate > endDate) {
    throw new ValidationError('A data inicial não pode ser posterior à data final');
  }
  return { startDate, endDate };
}

export const relatoriosService = {
  async getResumoFinanceiro(userId: string, query: QueryResumo = {}): Promise<ResumoFinanceiro> {
    const period = assertPeriodo(query);
    const summary = await transactionsService.getSummary(userId, period.startDate, period.endDate);
    return { ...summary, period };
  },

  async getTransacoesPorPeriodo(
    userId: string,
    periodo: PeriodoRelatorio,
    query: Omit<ListTransacoesQuery, 'startDate' | 'endDate'> = {}
  ): Promise<PaginatedRelatorios> {
    const period = assertPeriodo(periodo);
    const { items, total, page, limit } = await transactionsService.list(userId, { ...query, ...period });
    return { data: items, total, page, limit, totalPages: Math.ceil(total / limit) };
  },
};
