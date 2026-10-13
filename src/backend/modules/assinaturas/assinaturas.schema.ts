// Schemas zod do módulo Assinaturas (backend).
// Validam em runtime os DTOs definidos em ./assinaturas.types.ts.

import { z } from 'zod';

// Frequência da assinatura (independente de TransactionType):
// 1 = Mensal, 2 = Anual, 3 = Semanal
const tipoAssinaturaSchema = z.union([z.literal(1), z.literal(2), z.literal(3)]);

// Categorias próprias de assinaturas:
// 1=Streaming, 2=Música, 3=Academia, 4=Software, 5=Educação,
// 6=Notícias, 7=Saúde, 8=Jogos, 9=Serviços Contratados, 99=Outros
const categoriaAssinaturaSchema = z.number().int().positive();

export const createAssinaturaSchema = z.object({
  description: z.string().min(1, 'Descrição é obrigatória'),
  amount: z.number().positive('O valor deve ser positivo'),
  billingDay: z.number().int().min(1).max(28),
  type: tipoAssinaturaSchema,
  category: categoriaAssinaturaSchema,
});

export const updateAssinaturaSchema = createAssinaturaSchema.partial().extend({
  isActive: z.boolean().optional(),
});

export const getAssinaturasQuerySchema = z.object({
  isActive: z.enum(['true', 'false']).optional(),
});
