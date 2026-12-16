// Service do módulo Assinaturas.
// A assinatura guarda apenas a definição da cobrança recorrente: nada aqui
// gera transações a partir de billingDay.

import { NotFoundError } from '@/backend/shared/errors';
import { assinaturasRepository } from './assinaturas.repository';
import type {
  Assinatura,
  CreateAssinaturaDto,
  UpdateAssinaturaDto,
  GetAssinaturasQuery,
} from './assinaturas.types';

export const assinaturasService = {
  async list(userId: string, query: GetAssinaturasQuery = {}): Promise<Assinatura[]> {
    const isActive = query.isActive === undefined ? undefined : query.isActive === 'true';
    return assinaturasRepository.findMany(userId, isActive);
  },

  // Único ponto que confere se a assinatura pertence ao usuário.
  async getById(userId: string, id: string): Promise<Assinatura> {
    const assinatura = await assinaturasRepository.findById(id);
    if (!assinatura || assinatura.userId !== userId) {
      throw new NotFoundError('Assinatura', id);
    }
    return assinatura;
  },

  async create(userId: string, data: CreateAssinaturaDto): Promise<Assinatura> {
    return assinaturasRepository.create(userId, data);
  },

  async update(userId: string, id: string, data: UpdateAssinaturaDto): Promise<Assinatura> {
    await this.getById(userId, id);
    return assinaturasRepository.update(id, data);
  },

  async remove(userId: string, id: string): Promise<void> {
    await this.getById(userId, id);
    await assinaturasRepository.delete(id);
  },
};
