'use server';

// Server actions do módulo Parcelamentos: ponto de entrada das telas no backend.
// Identificam o usuário pela sessão, validam a entrada e delegam ao service.

import { NotFoundError } from '@/backend/shared/errors';
import { requireUserId } from '@/backend/shared/session';
import { parseInput } from '@/backend/shared/validation';
import { createParcelamentoSchema, updateParcelamentoSchema } from './parcelamentos.schema';
import { parcelamentosService } from './parcelamentos.service';
import type {
  Parcelamento,
  CreateParcelamentoDto,
  UpdateParcelamentoDto,
} from './parcelamentos.types';

export async function listParcelamentos(): Promise<Parcelamento[]> {
  const userId = await requireUserId();
  return parcelamentosService.list(userId);
}

export async function getParcelamentoById(id: string): Promise<Parcelamento | null> {
  const userId = await requireUserId();
  try {
    return await parcelamentosService.getById(userId, id);
  } catch (error) {
    if (error instanceof NotFoundError) return null;
    throw error;
  }
}

export async function createParcelamento(data: CreateParcelamentoDto): Promise<Parcelamento> {
  const userId = await requireUserId();
  return parcelamentosService.create(userId, parseInput(createParcelamentoSchema, data));
}

export async function updateParcelamento(id: string, data: UpdateParcelamentoDto): Promise<Parcelamento> {
  const userId = await requireUserId();
  return parcelamentosService.update(userId, id, parseInput(updateParcelamentoSchema, data));
}

export async function cancelParcelamento(id: string): Promise<void> {
  const userId = await requireUserId();
  return parcelamentosService.cancel(userId, id);
}

export async function deleteParcelamento(id: string): Promise<void> {
  const userId = await requireUserId();
  return parcelamentosService.remove(userId, id);
}
