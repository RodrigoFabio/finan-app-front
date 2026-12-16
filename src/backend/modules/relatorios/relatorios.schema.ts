// Schemas zod do módulo Relatórios (backend).
// Validam em runtime os DTOs definidos em ./relatorios.types.ts.

import { z } from 'zod';
import { TransactionType } from '@/backend/shared/categories';
import { dateSchema, paginationQuerySchema } from '@/backend/shared/schemas';

export const queryResumoSchema = z.object({
  startDate: dateSchema.optional(),
  endDate: dateSchema.optional(),
});

export const periodoRelatorioSchema = z.object({
  startDate: dateSchema,
  endDate: dateSchema,
});

export const listTransacoesQuerySchema = paginationQuerySchema.extend({
  startDate: dateSchema.optional(),
  endDate: dateSchema.optional(),
  type: z.coerce
    .number()
    .pipe(z.union([z.literal(TransactionType.EXPENSE), z.literal(TransactionType.INCOME)]))
    .optional(),
  category: z.coerce.number().int().optional(),
});
