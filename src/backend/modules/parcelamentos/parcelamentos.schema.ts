// Schemas zod do módulo Parcelamentos (backend).
// Validam em runtime os DTOs definidos em ./parcelamentos.types.ts.

import { z } from 'zod';
import { TransactionType, validateCategory } from '@/backend/shared/categories';
import { dateSchema } from '@/backend/shared/schemas';

// Parcelamento é sempre despesa.
const categorySchema = z
  .number()
  .int()
  .refine((category) => validateCategory(TransactionType.EXPENSE, category), {
    message: 'Categoria de despesa inválida para parcelamento',
  });

export const createParcelamentoSchema = z.object({
  description: z.string().min(1, 'Descrição é obrigatória'),
  totalAmount: z.number().positive('O valor total deve ser positivo'),
  totalInstallments: z.number().int().min(1, 'Informe ao menos 1 parcela'),
  startDate: dateSchema,
  category: categorySchema,
});

export const updateParcelamentoSchema = createParcelamentoSchema.partial();
