// Repositório do módulo Parcelamentos.
// Responsável exclusivamente por acesso a dados — sem regra de negócio.
// As operações que mexem no parcelamento e nas suas parcelas rodam em uma
// única transação de banco, para nunca ficarem pela metade.
// Nenhum método filtra por usuário: a checagem de dono é feita no service.

import type { Installment, InstallmentStatus, Prisma } from '@prisma/client';
import { getDatabaseClient } from '@/backend/shared/database';
import { TransactionType } from '@/backend/shared/categories';
import { fromDateOnly, toDateOnly } from '@/backend/shared/dates';
import type {
  Parcelamento,
  ParcelamentoStatus,
  CreateParcelamentoDto,
  ParcelaGerada,
} from './parcelamentos.types';

const STATUS_FROM_DB: Record<InstallmentStatus, ParcelamentoStatus> = {
  ACTIVE: 'active',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
};

function toParcelamento(row: Installment): Parcelamento {
  return {
    id: row.id,
    userId: row.userId,
    description: row.description,
    totalAmount: Number(row.totalAmount),
    totalInstallments: row.totalInstallments,
    startDate: toDateOnly(row.startDate),
    category: row.category,
    status: STATUS_FROM_DB[row.status],
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function toTransactionRows(
  installment: Installment,
  parcelas: ParcelaGerada[]
): Prisma.TransactionCreateManyInput[] {
  return parcelas.map((parcela) => ({
    userId: installment.userId,
    description: parcela.description,
    amount: parcela.amount,
    type: TransactionType.EXPENSE,
    category: installment.category,
    date: fromDateOnly(parcela.date),
    installmentId: installment.id,
  }));
}

export const parcelamentosRepository = {
  async findMany(userId: string): Promise<Parcelamento[]> {
    const rows = await getDatabaseClient().installment.findMany({
      where: { userId },
      orderBy: { startDate: 'desc' },
    });
    return rows.map(toParcelamento);
  },

  async findById(id: string): Promise<Parcelamento | null> {
    const row = await getDatabaseClient().installment.findUnique({ where: { id } });
    return row ? toParcelamento(row) : null;
  },

  async createWithParcelas(
    userId: string,
    data: CreateParcelamentoDto,
    parcelas: ParcelaGerada[]
  ): Promise<Parcelamento> {
    return getDatabaseClient().$transaction(async (tx) => {
      const installment = await tx.installment.create({
        data: {
          userId,
          description: data.description,
          totalAmount: data.totalAmount,
          totalInstallments: data.totalInstallments,
          startDate: fromDateOnly(data.startDate),
          category: data.category,
        },
      });
      await tx.transaction.createMany({ data: toTransactionRows(installment, parcelas) });
      return toParcelamento(installment);
    });
  },

  // Atualiza o parcelamento e substitui todas as parcelas pelas novas.
  async updateWithParcelas(
    id: string,
    data: CreateParcelamentoDto,
    parcelas: ParcelaGerada[]
  ): Promise<Parcelamento> {
    return getDatabaseClient().$transaction(async (tx) => {
      const installment = await tx.installment.update({
        where: { id },
        data: {
          description: data.description,
          totalAmount: data.totalAmount,
          totalInstallments: data.totalInstallments,
          startDate: fromDateOnly(data.startDate),
          category: data.category,
        },
      });
      await tx.transaction.deleteMany({ where: { installmentId: id } });
      await tx.transaction.createMany({ data: toTransactionRows(installment, parcelas) });
      return toParcelamento(installment);
    });
  },

  // Remove as parcelas com data posterior a `afterDate` e marca como cancelado.
  async cancel(id: string, afterDate: string): Promise<void> {
    await getDatabaseClient().$transaction([
      getDatabaseClient().transaction.deleteMany({
        where: { installmentId: id, date: { gt: fromDateOnly(afterDate) } },
      }),
      getDatabaseClient().installment.update({ where: { id }, data: { status: 'CANCELLED' } }),
    ]);
  },

  // Exclui o parcelamento mantendo as parcelas já lançadas como despesas
  // avulsas (apenas desvinculadas dele).
  async delete(id: string): Promise<void> {
    await getDatabaseClient().$transaction([
      getDatabaseClient().transaction.updateMany({
        where: { installmentId: id },
        data: { installmentId: null },
      }),
      getDatabaseClient().installment.delete({ where: { id } }),
    ]);
  },
};
