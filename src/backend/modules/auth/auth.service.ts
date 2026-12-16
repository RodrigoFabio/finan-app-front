// Service do módulo Auth.
// Cadastro, login e ciclo de vida dos tokens (access de 15 min, refresh de
// 7 dias persistido no banco para poder ser revogado).

import { ConflictError, UnauthorizedError } from '@/backend/shared/errors';
import { comparePassword, hashPassword } from '@/backend/shared/hash';
import {
  ACCESS_TOKEN_EXPIRES_SECONDS,
  REFRESH_TOKEN_EXPIRES_SECONDS,
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  type TokenPayload,
} from '@/backend/shared/token';
import { authRepository } from './auth.repository';
import type {
  RegisterDto,
  LoginDto,
  RefreshTokenDto,
  LogoutDto,
  AuthResponse,
  AuthUser,
} from './auth.types';

// A mesma mensagem para e-mail desconhecido e senha errada: não revela se o
// e-mail está cadastrado.
const INVALID_CREDENTIALS = 'E-mail ou senha inválidos';
const INVALID_REFRESH_TOKEN = 'Sessão inválida ou expirada';

async function issueTokens(user: AuthUser): Promise<AuthResponse> {
  const payload: TokenPayload = { sub: user.id, email: user.email };
  const accessToken = generateAccessToken(payload);
  const refreshToken = generateRefreshToken(payload);

  await authRepository.saveRefreshToken(
    user.id,
    refreshToken,
    new Date(Date.now() + REFRESH_TOKEN_EXPIRES_SECONDS * 1000)
  );

  return {
    user: { id: user.id, email: user.email, name: user.name },
    accessToken,
    refreshToken,
    expiresIn: ACCESS_TOKEN_EXPIRES_SECONDS,
  };
}

export const authService = {
  async register(data: RegisterDto): Promise<AuthResponse> {
    const existing = await authRepository.findUserByEmail(data.email);
    if (existing) {
      throw new ConflictError('Já existe um usuário com este e-mail');
    }

    const passwordHash = await hashPassword(data.password);
    const user = await authRepository.createUser({ email: data.email, name: data.name, passwordHash });
    return issueTokens(user);
  },

  async login(data: LoginDto): Promise<AuthResponse> {
    const user = await authRepository.findUserByEmail(data.email);
    if (!user || !(await comparePassword(data.password, user.passwordHash))) {
      throw new UnauthorizedError(INVALID_CREDENTIALS);
    }
    return issueTokens(user);
  },

  // Rotação: cada refresh token só pode ser usado uma vez. O token
  // apresentado é revogado e um novo par é emitido.
  async refresh(data: RefreshTokenDto): Promise<AuthResponse> {
    let payload: TokenPayload;
    try {
      const { sub, email } = verifyRefreshToken(data.refreshToken);
      payload = { sub, email };
    } catch {
      throw new UnauthorizedError(INVALID_REFRESH_TOKEN);
    }

    const stored = await authRepository.findRefreshToken(data.refreshToken);
    if (!stored || stored.userId !== payload.sub || stored.expiresAt < new Date()) {
      throw new UnauthorizedError(INVALID_REFRESH_TOKEN);
    }
    await authRepository.revokeRefreshToken(data.refreshToken);

    const user = await authRepository.findUserById(payload.sub);
    if (!user) {
      throw new UnauthorizedError(INVALID_REFRESH_TOKEN);
    }
    return issueTokens(user);
  },

  // Sem token informado, não há o que revogar.
  async logout(data: Partial<LogoutDto>): Promise<void> {
    if (data.refreshToken) {
      await authRepository.revokeRefreshToken(data.refreshToken);
    }
  },
};
