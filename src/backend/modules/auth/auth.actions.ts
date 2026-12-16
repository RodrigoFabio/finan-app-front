'use server';

// Server actions do módulo Auth: ponto de entrada do AuthContext no backend.
// Falhas esperadas (credenciais, e-mail duplicado, entrada inválida) voltam
// como { ok: false, error } em vez de exceção.

import { DomainError } from '@/backend/shared/errors';
import { parseInput } from '@/backend/shared/validation';
import { registerSchema, loginSchema, refreshTokenSchema } from './auth.schema';
import { authService } from './auth.service';
import type {
  RegisterDto,
  LoginDto,
  RefreshTokenDto,
  LogoutDto,
  AuthActionResult,
  AuthResponse,
} from './auth.types';

async function toResult(run: () => Promise<AuthResponse>): Promise<AuthActionResult> {
  try {
    return { ok: true, data: await run() };
  } catch (error) {
    if (error instanceof DomainError) return { ok: false, error: error.message };
    throw error;
  }
}

export async function register(data: RegisterDto): Promise<AuthActionResult> {
  return toResult(() => authService.register(parseInput(registerSchema, data)));
}

export async function login(data: LoginDto): Promise<AuthActionResult> {
  return toResult(() => authService.login(parseInput(loginSchema, data)));
}

export async function refreshToken(data: RefreshTokenDto): Promise<AuthActionResult> {
  return toResult(() => authService.refresh(parseInput(refreshTokenSchema, data)));
}

export async function logout(data: Partial<LogoutDto>): Promise<void> {
  if (typeof data?.refreshToken !== 'string') return;
  await authService.logout({ refreshToken: data.refreshToken });
}
