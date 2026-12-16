'use server';

// Server actions do módulo Relatórios: ponto de entrada das telas no backend.
// Identificam o usuário pela sessão, validam a entrada e delegam ao service.

import { requireUserId } from '@/backend/shared/session';
import { parseInput } from '@/backend/shared/validation';
import { periodoRelatorioSchema, listTransacoesQuerySchema } from './relatorios.schema';
import { relatoriosService } from './relatorios.service';
import type {
  ResumoFinanceiro,
  PeriodoRelatorio,
  ListTransacoesQuery,
  PaginatedRelatorios,
} from './relatorios.types';

export async function getResumoFinanceiro(periodo: PeriodoRelatorio): Promise<ResumoFinanceiro> {
  const userId = await requireUserId();
  return relatoriosService.getResumoFinanceiro(userId, parseInput(periodoRelatorioSchema, periodo));
}

export async function getTransacoesPorPeriodo(
  periodo: PeriodoRelatorio,
  query: Omit<ListTransacoesQuery, 'startDate' | 'endDate'> = {}
): Promise<PaginatedRelatorios> {
  const userId = await requireUserId();
  return relatoriosService.getTransacoesPorPeriodo(
    userId,
    parseInput(periodoRelatorioSchema, periodo),
    parseInput(listTransacoesQuerySchema.omit({ startDate: true, endDate: true }), query)
  );
}
