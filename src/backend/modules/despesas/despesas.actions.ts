'use server';

// Server actions do módulo Despesas: ponto de entrada das telas no backend.
// Identificam o usuário pela sessão, validam a entrada e delegam ao service.

import { NotFoundError } from '@/backend/shared/errors';
import { requireUserId } from '@/backend/shared/session';
import { parseInput } from '@/backend/shared/validation';
import { createDespesaSchema, updateDespesaSchema, listDespesasQuerySchema } from './despesas.schema';
import { despesasService } from './despesas.service';
import type {
  Despesa,
  CreateDespesaDto,
  UpdateDespesaDto,
  ListDespesasQuery,
  PaginatedDespesas,
} from './despesas.types';

export async function listDespesas(query: ListDespesasQuery = {}): Promise<PaginatedDespesas> {
  const userId = await requireUserId();
  return despesasService.list(userId, parseInput(listDespesasQuerySchema, query));
}

export async function getDespesaById(id: string): Promise<Despesa | null> {
  const userId = await requireUserId();
  try {
    return await despesasService.getById(userId, id);
  } catch (error) {
    if (error instanceof NotFoundError) return null;
    throw error;
  }
}

export async function createDespesa(data: CreateDespesaDto): Promise<Despesa> {
  const userId = await requireUserId();
  return despesasService.create(userId, parseInput(createDespesaSchema, data));
}

export async function updateDespesa(id: string, data: UpdateDespesaDto): Promise<Despesa> {
  const userId = await requireUserId();
  return despesasService.update(userId, id, parseInput(updateDespesaSchema, data));
}

export async function deleteDespesa(id: string): Promise<void> {
  const userId = await requireUserId();
  return despesasService.remove(userId, id);
}
