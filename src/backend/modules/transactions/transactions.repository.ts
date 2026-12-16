// Repositório do módulo Transactions.
// Responsável exclusivamente por acesso a dados — sem regra de negócio.
// findById/update/delete não filtram por usuário: a checagem de dono é
// feita no service (transactionsService.getById) antes de qualquer mutação.

import type { Prisma, Transaction } from '@prisma/client';
import { getDatabaseClient } from '@/backend/shared/database';
import { TransactionType } from '@/backend/shared/categories';
import { fromDateOnly, toDateOnly } from '@/backend/shared/dates';
import type {
  TransactionRecord,
  TransactionFilters,
  CreateTransactionData,
  UpdateTransactionData,
} from './transactions.types';

function toRecord(row: Transaction): TransactionRecord {
  return {
    id: row.id,
    userId: row.userId,
    description: row.description,
    amount: Number(row.amount),
    type: row.type,
    date: toDateOnly(row.date),
    ...(row.notes != null ? { notes: row.notes } : {}),
    category: row.category,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function buildWhere(userId: string, filters: TransactionFilters): Prisma.TransactionWhereInput {
  const where: Prisma.TransactionWhereInput = { userId };
  if (filters.startDate || filters.endDate) {
    where.date = {
      ...(filters.startDate ? { gte: fromDateOnly(filters.startDate) } : {}),
      ...(filters.endDate ? { lte: fromDateOnly(filters.endDate) } : {}),
    };
  }
  if (filters.type != null) where.type = filters.type;
  if (filters.category != null) where.category = filters.category;
  return where;
}

export const transactionsRepository = {
  async findMany(
    userId: string,
    filters: TransactionFilters & { page: number; limit: number }
  ): Promise<{ items: TransactionRecord[]; total: number }> {
    const db = getDatabaseClient();
    const where = buildWhere(userId, filters);
    const [rows, total] = await Promise.all([
      db.transaction.findMany({
        where,
        orderBy: { date: 'desc' },
        skip: (filters.page - 1) * filters.limit,
        take: filters.limit,
      }),
      db.transaction.count({ where }),
    ]);
    return { items: rows.map(toRecord), total };
  },

  async findAll(userId: string, filters: TransactionFilters): Promise<TransactionRecord[]> {
    const rows = await getDatabaseClient().transaction.findMany({
      where: buildWhere(userId, filters),
      orderBy: { date: 'desc' },
    });
    return rows.map(toRecord);
  },

  async findById(id: string): Promise<TransactionRecord | null> {
    const row = await getDatabaseClient().transaction.findUnique({ where: { id } });
    return row ? toRecord(row) : null;
  },

  async create(userId: string, data: CreateTransactionData): Promise<TransactionRecord> {
    const row = await getDatabaseClient().transaction.create({
      data: {
        userId,
        description: data.description,
        amount: data.amount,
        type: data.type,
        category: data.category,
        date: fromDateOnly(data.date),
        notes: data.notes ?? null,
      },
    });
    return toRecord(row);
  },

  async update(id: string, data: UpdateTransactionData): Promise<TransactionRecord> {
    const row = await getDatabaseClient().transaction.update({
      where: { id },
      data: {
        ...(data.description != null ? { description: data.description } : {}),
        ...(data.amount != null ? { amount: data.amount } : {}),
        ...(data.type != null ? { type: data.type } : {}),
        ...(data.date != null ? { date: fromDateOnly(data.date) } : {}),
        ...(data.notes !== undefined ? { notes: data.notes } : {}),
        ...(data.category != null ? { category: data.category } : {}),
      },
    });
    return toRecord(row);
  },

  async delete(id: string): Promise<void> {
    await getDatabaseClient().transaction.delete({ where: { id } });
  },

  async sumByType(
    userId: string,
    filters: Pick<TransactionFilters, 'startDate' | 'endDate'>
  ): Promise<{ income: number; expense: number }> {
    const result = await getDatabaseClient().transaction.groupBy({
      by: ['type'],
      where: buildWhere(userId, filters),
      _sum: { amount: true },
    });
    const sumOf = (type: TransactionType) =>
      Number(result.find((r) => r.type === type)?._sum.amount ?? 0);
    return { income: sumOf(TransactionType.INCOME), expense: sumOf(TransactionType.EXPENSE) };
  },
};
