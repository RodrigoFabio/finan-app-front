'use server';

// Server actions do módulo Receitas: ponto de entrada das telas no backend.
// Identificam o usuário pela sessão, validam a entrada e delegam ao service.

import { NotFoundError } from '@/backend/shared/errors';
import { requireUserId } from '@/backend/shared/session';
import { parseInput } from '@/backend/shared/validation';
import { createReceitaSchema, updateReceitaSchema, listReceitasQuerySchema } from './receitas.schema';
import { receitasService } from './receitas.service';
import type {
  Receita,
  CreateReceitaDto,
  UpdateReceitaDto,
  ListReceitasQuery,
  PaginatedReceitas,
} from './receitas.types';

export async function listReceitas(query: ListReceitasQuery = {}): Promise<PaginatedReceitas> {
  const userId = await requireUserId();
  return receitasService.list(userId, parseInput(listReceitasQuerySchema, query));
}

export async function getReceitaById(id: string): Promise<Receita | null> {
  const userId = await requireUserId();
  try {
    return await receitasService.getById(userId, id);
  } catch (error) {
    if (error instanceof NotFoundError) return null;
    throw error;
  }
}

export async function createReceita(data: CreateReceitaDto): Promise<Receita> {
  const userId = await requireUserId();
  return receitasService.create(userId, parseInput(createReceitaSchema, data));
}

export async function updateReceita(id: string, data: UpdateReceitaDto): Promise<Receita> {
  const userId = await requireUserId();
  return receitasService.update(userId, id, parseInput(updateReceitaSchema, data));
}

export async function deleteReceita(id: string): Promise<void> {
  const userId = await requireUserId();
  return receitasService.remove(userId, id);
}
