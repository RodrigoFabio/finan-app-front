import 'server-only';
import { randomUUID } from 'node:crypto';
import jwt from 'jsonwebtoken';
import { getEnv } from './env';

export interface TokenPayload {
  sub: string;
  email: string;
}

export const ACCESS_TOKEN_EXPIRES_SECONDS = 15 * 60;
export const REFRESH_TOKEN_EXPIRES_SECONDS = 7 * 24 * 60 * 60;

export function generateAccessToken(payload: TokenPayload): string {
  return jwt.sign(payload, getEnv().JWT_SECRET, { expiresIn: ACCESS_TOKEN_EXPIRES_SECONDS });
}

// O jwtid torna cada refresh token único mesmo quando dois são emitidos no
// mesmo segundo para o mesmo usuário (a coluna `token` é única no banco).
export function generateRefreshToken(payload: TokenPayload): string {
  return jwt.sign(payload, getEnv().JWT_REFRESH_SECRET, {
    expiresIn: REFRESH_TOKEN_EXPIRES_SECONDS,
    jwtid: randomUUID(),
  });
}

export function verifyAccessToken(token: string): TokenPayload {
  return jwt.verify(token, getEnv().JWT_SECRET) as TokenPayload;
}

export function verifyRefreshToken(token: string): TokenPayload {
  return jwt.verify(token, getEnv().JWT_REFRESH_SECRET) as TokenPayload;
}
