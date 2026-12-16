// Schemas zod do módulo Auth (backend).
// Validam em runtime os DTOs definidos em ./auth.types.ts.

import { z } from 'zod';

export const registerSchema = z.object({
  email: z.email('E-mail inválido'),
  name: z.string().min(1, 'Nome é obrigatório'),
  password: z.string().min(8, 'A senha deve ter ao menos 8 caracteres'),
});

export const loginSchema = z.object({
  email: z.email('E-mail inválido'),
  password: z.string().min(1, 'Senha é obrigatória'),
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token é obrigatório'),
});

export const logoutSchema = refreshTokenSchema;
