// Repositório do módulo Auth.
// Responsável exclusivamente por acesso a dados (usuários, refresh tokens) —
// sem regra de negócio (hashing, geração de JWT, etc. ficam no service).

import { Prisma, type User } from '@prisma/client';
import { getDatabaseClient } from '@/backend/shared/database';
import { ConflictError } from '@/backend/shared/errors';
import type { AuthUser } from './auth.types';

export type AuthUserWithPassword = AuthUser & { passwordHash: string };

function toAuthUser(row: User): AuthUser {
  return { id: row.id, email: row.email, name: row.name };
}

export const authRepository = {
  async findUserByEmail(email: string): Promise<AuthUserWithPassword | null> {
    const row = await getDatabaseClient().user.findUnique({ where: { email } });
    return row ? { ...toAuthUser(row), passwordHash: row.passwordHash } : null;
  },

  async findUserById(id: string): Promise<AuthUser | null> {
    const row = await getDatabaseClient().user.findUnique({ where: { id } });
    return row ? toAuthUser(row) : null;
  },

  async createUser(data: { email: string; name: string; passwordHash: string }): Promise<AuthUser> {
    try {
      return toAuthUser(await getDatabaseClient().user.create({ data }));
    } catch (error) {
      // Dois cadastros simultâneos com o mesmo e-mail: a constraint única do
      // banco barra o segundo.
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictError('Já existe um usuário com este e-mail');
      }
      throw error;
    }
  },

  async saveRefreshToken(userId: string, refreshToken: string, expiresAt: Date): Promise<void> {
    await getDatabaseClient().refreshToken.create({
      data: { token: refreshToken, userId, expiresAt },
    });
  },

  async findRefreshToken(refreshToken: string): Promise<{ userId: string; expiresAt: Date } | null> {
    return getDatabaseClient().refreshToken.findUnique({
      where: { token: refreshToken },
      select: { userId: true, expiresAt: true },
    });
  },

  async revokeRefreshToken(refreshToken: string): Promise<void> {
    await getDatabaseClient().refreshToken.deleteMany({ where: { token: refreshToken } });
  },
};
