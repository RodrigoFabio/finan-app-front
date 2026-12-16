// Ponto único de acesso a dados (PostgreSQL via Prisma).
//
// Os repositórios de cada módulo devem obter o client a partir deste
// arquivo, para que exista um único lugar de configuração de conexão.
//
// Este arquivo é somente de servidor e NÃO é reexportado pelo barrel de
// `shared/`: importe de '@/backend/shared/database' explicitamente, nunca a
// partir de um client component.

import 'server-only';
import { PrismaClient } from '@prisma/client';
import { getEnv } from './env';

export type DatabaseClient = PrismaClient;

// Reaproveita a instância entre recargas do hot reload em desenvolvimento,
// evitando esgotar o pool de conexões do Postgres.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export function getDatabaseClient(): DatabaseClient {
  if (globalForPrisma.prisma) return globalForPrisma.prisma;

  const env = getEnv();
  const client = new PrismaClient({
    datasourceUrl: env.DATABASE_URL,
    log: env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  });

  if (env.NODE_ENV !== 'production') {
    globalForPrisma.prisma = client;
  }
  return client;
}
