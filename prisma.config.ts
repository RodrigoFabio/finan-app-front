import { defineConfig } from 'prisma/config';

// O Prisma CLI não lê .env.local (convenção do Next.js) por conta própria.
// Carrega o arquivo aqui para que DATABASE_URL tenha uma única origem.
try {
  process.loadEnvFile('.env.local');
} catch {
  // Sem .env.local (ex.: CI): as variáveis vêm do ambiente.
}

export default defineConfig({
  schema: 'src/backend/prisma/schema.prisma',
});
