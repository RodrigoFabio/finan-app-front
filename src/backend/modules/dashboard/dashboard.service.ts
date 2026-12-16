// Service do módulo Dashboard.
// Agrega receitas, despesas e parcelamentos do usuário para a visão geral.
// Receitas e despesas consideram o mês corrente; parcelamentos, os ativos.

import { TransactionType, getCategoryLabel } from '@/backend/shared/categories';
import { monthRange, todayDateOnly } from '@/backend/shared/dates';
import { transactionsRepository } from '@/backend/modules/transactions';
import { parcelamentosRepository } from '@/backend/modules/parcelamentos';
import type { DashboardData, ReceitaResumo, CategoriaResumo } from './dashboard.types';

const RECEITAS_RECENTES = 4;

export const dashboardService = {
  async getDashboardData(userId: string): Promise<DashboardData> {
    const period = monthRange(todayDateOnly());

    const [receitasDoMes, totals, parcelamentos] = await Promise.all([
      transactionsRepository.findAll(userId, { ...period, type: TransactionType.INCOME }),
      transactionsRepository.sumByType(userId, period),
      parcelamentosRepository.findMany(userId),
    ]);

    // findAll já devolve da mais recente para a mais antiga.
    const receitas: ReceitaResumo[] = receitasDoMes.map((r) => ({
      id: r.id,
      descricao: r.description,
      valor: r.amount,
      data: r.date,
      categoria: getCategoryLabel(TransactionType.INCOME, r.category),
      recorrente: false,
      ...(r.notes !== undefined ? { observacao: r.notes } : {}),
    }));

    const totalReceitas = totals.income;
    const totalDespesas = totals.expense;
    const totalParcelamentos = parcelamentos
      .filter((p) => p.status === 'active')
      .reduce((sum, p) => sum + p.totalAmount, 0);

    const totalPorCategoria = new Map<string, number>();
    for (const receita of receitas) {
      totalPorCategoria.set(receita.categoria, (totalPorCategoria.get(receita.categoria) ?? 0) + receita.valor);
    }
    const porCategoria: CategoriaResumo[] = [...totalPorCategoria].map(([nome, total]) => ({
      nome,
      total,
      percentual: totalReceitas > 0 ? Math.round((total / totalReceitas) * 100) : 0,
    }));

    return {
      totalReceitas,
      totalDespesas,
      saldo: totalReceitas - totalDespesas,
      totalParcelamentos,
      totalEntradas: receitas.length,
      receitasRecorrentes: receitas.filter((r) => r.recorrente).length,
      maiorReceita: receitas.length > 0 ? Math.max(...receitas.map((r) => r.valor)) : 0,
      mediaReceita: receitas.length > 0 ? totalReceitas / receitas.length : 0,
      receitasRecentes: receitas.slice(0, RECEITAS_RECENTES),
      porCategoria,
    };
  },
};
