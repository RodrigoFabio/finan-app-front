// Schemas zod do módulo Despesas (backend).
// Validam em runtime os DTOs definidos em ./despesas.types.ts.

import { z } from 'zod';
import { TransactionType, validateCategory } from '@/backend/shared/categories';
import { dateSchema, paginationQuerySchema } from '@/backend/shared/schemas';

const categorySchema = z
  .number()
  .int()
  .refine((category) => validateCategory(TransactionType.EXPENSE, category), {
    message: 'Categoria inválida para despesa',
  });

export const createDespesaSchema = z.object({
  description: z.string().min(1, 'Descrição é obrigatória'),
  amount: z.number().positive('O valor deve ser positivo'),
  type: z.literal(TransactionType.EXPENSE).optional(),
  date: dateSchema,
  notes: z.string().optional(),
  category: categorySchema,
});

export const updateDespesaSchema = createDespesaSchema.omit({ type: true }).partial();

export const listDespesasQuerySchema = paginationQuerySchema.extend({
  startDate: dateSchema.optional(),
  endDate: dateSchema.optional(),
  category: z.coerce.number().int().optional(),
});
