// Schemas zod do módulo Receitas (backend).
// Validam em runtime os DTOs definidos em ./receitas.types.ts.

import { z } from 'zod';
import { TransactionType, validateCategory } from '@/backend/shared/categories';
import { dateSchema, paginationQuerySchema } from '@/backend/shared/schemas';

const categorySchema = z
  .number()
  .int()
  .refine((category) => validateCategory(TransactionType.INCOME, category), {
    message: 'Categoria inválida para receita',
  });

export const createReceitaSchema = z.object({
  description: z.string().min(1, 'Descrição é obrigatória'),
  amount: z.number().positive('O valor deve ser positivo'),
  type: z.literal(TransactionType.INCOME),
  date: dateSchema,
  notes: z.string().optional(),
  category: categorySchema,
});

export const updateReceitaSchema = createReceitaSchema.partial();

export const listReceitasQuerySchema = paginationQuerySchema.extend({
  startDate: dateSchema.optional(),
  endDate: dateSchema.optional(),
  category: z.coerce.number().int().optional(),
});
