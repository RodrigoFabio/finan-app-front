// Repositório do módulo Assinaturas.
// Responsável exclusivamente por acesso a dados — sem regra de negócio.
// findById/update/delete não filtram por usuário: a checagem de dono é
// feita no service (assinaturasService.getById) antes de qualquer mutação.

import type { Subscription } from '@prisma/client';
import { getDatabaseClient } from '@/backend/shared/database';
import type {
  Assinatura,
  CreateAssinaturaDto,
  UpdateAssinaturaDto,
} from './assinaturas.types';

function toAssinatura(row: Subscription): Assinatura {
  return {
    id: row.id,
    userId: row.userId,
    description: row.description,
    amount: Number(row.amount),
    billingDay: row.billingDay,
    type: row.type,
    category: row.category,
    isActive: row.isActive,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export const assinaturasRepository = {
  async findMany(userId: string, isActive?: boolean): Promise<Assinatura[]> {
    const rows = await getDatabaseClient().subscription.findMany({
      where: { userId, ...(isActive !== undefined ? { isActive } : {}) },
      orderBy: { createdAt: 'desc' },
    });
    return rows.map(toAssinatura);
  },

  async findById(id: string): Promise<Assinatura | null> {
    const row = await getDatabaseClient().subscription.findUnique({ where: { id } });
    return row ? toAssinatura(row) : null;
  },

  async create(userId: string, data: CreateAssinaturaDto): Promise<Assinatura> {
    const row = await getDatabaseClient().subscription.create({
      data: {
        userId,
        description: data.description,
        amount: data.amount,
        billingDay: data.billingDay,
        type: data.type,
        category: data.category,
      },
    });
    return toAssinatura(row);
  },

  async update(id: string, data: UpdateAssinaturaDto): Promise<Assinatura> {
    const row = await getDatabaseClient().subscription.update({
      where: { id },
      data: {
        ...(data.description != null ? { description: data.description } : {}),
        ...(data.amount != null ? { amount: data.amount } : {}),
        ...(data.billingDay != null ? { billingDay: data.billingDay } : {}),
        ...(data.type != null ? { type: data.type } : {}),
        ...(data.category != null ? { category: data.category } : {}),
        ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
      },
    });
    return toAssinatura(row);
  },

  async delete(id: string): Promise<void> {
    await getDatabaseClient().subscription.delete({ where: { id } });
  },
};
