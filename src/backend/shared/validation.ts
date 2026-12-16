// Validação de entrada com zod na fronteira do backend (server actions).

import type { z } from 'zod';
import { ValidationError } from './errors';

// Remove `| undefined` das propriedades opcionais: os DTOs usam
// exactOptionalPropertyTypes, e o zod infere `prop?: T | undefined`.
type Compact<T> = { [K in keyof T]: Exclude<T[K], undefined> };

export function parseInput<S extends z.ZodType>(schema: S, input: unknown): Compact<z.output<S>> {
  const result = schema.safeParse(input);
  if (!result.success) {
    throw new ValidationError(result.error.issues.map((issue) => issue.message).join('; '));
  }
  const data = result.data as Record<string, unknown>;
  return Object.fromEntries(
    Object.entries(data).filter(([, value]) => value !== undefined)
  ) as Compact<z.output<S>>;
}
