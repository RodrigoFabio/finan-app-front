'use server';

// Server actions do módulo Assinaturas: ponto de entrada das telas no backend.
// Identificam o usuário pela sessão, validam a entrada e delegam ao service.

import { NotFoundError } from '@/backend/shared/errors';
import { requireUserId } from '@/backend/shared/session';
import { parseInput } from '@/backend/shared/validation';
import {
  createAssinaturaSchema,
  updateAssinaturaSchema,
  getAssinaturasQuerySchema,
} from './assinaturas.schema';
import { assinaturasService } from './assinaturas.service';
import type {
  Assinatura,
  CreateAssinaturaDto,
  UpdateAssinaturaDto,
  GetAssinaturasQuery,
} from './assinaturas.types';

export async function listAssinaturas(query: GetAssinaturasQuery = {}): Promise<Assinatura[]> {
  const userId = await requireUserId();
  return assinaturasService.list(userId, parseInput(getAssinaturasQuerySchema, query));
}

export async function getAssinaturaById(id: string): Promise<Assinatura | null> {
  const userId = await requireUserId();
  try {
    return await assinaturasService.getById(userId, id);
  } catch (error) {
    if (error instanceof NotFoundError) return null;
    throw error;
  }
}

export async function createAssinatura(data: CreateAssinaturaDto): Promise<Assinatura> {
  const userId = await requireUserId();
  return assinaturasService.create(userId, parseInput(createAssinaturaSchema, data));
}

export async function updateAssinatura(id: string, data: UpdateAssinaturaDto): Promise<Assinatura> {
  const userId = await requireUserId();
  return assinaturasService.update(userId, id, parseInput(updateAssinaturaSchema, data));
}

export async function deleteAssinatura(id: string): Promise<void> {
  const userId = await requireUserId();
  return assinaturasService.remove(userId, id);
}
