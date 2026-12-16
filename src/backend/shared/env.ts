// Variáveis de ambiente do backend, validadas com zod.
// A validação é feita sob demanda (e não no import) para que o build do
// Next.js não dependa das variáveis estarem definidas.

import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  DATABASE_URL: z
    .string('DATABASE_URL é obrigatória')
    .regex(/^postgres(ql)?:\/\//, 'DATABASE_URL deve ser uma URL postgresql://'),
  JWT_SECRET: z.string('JWT_SECRET é obrigatória').min(16, 'JWT_SECRET deve ter ao menos 16 caracteres'),
  JWT_REFRESH_SECRET: z
    .string('JWT_REFRESH_SECRET é obrigatória')
    .min(16, 'JWT_REFRESH_SECRET deve ter ao menos 16 caracteres'),
});

export type Env = z.infer<typeof envSchema>;

let cached: Env | undefined;

export function getEnv(): Env {
  if (cached) return cached;

  const result = envSchema.safeParse(process.env);
  if (!result.success) {
    const message = result.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('\n');
    throw new Error(`Variáveis de ambiente inválidas:\n${message}`);
  }

  cached = result.data;
  return cached;
}
