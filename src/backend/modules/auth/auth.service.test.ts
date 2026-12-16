import { beforeEach, describe, expect, it, vi } from 'vitest';

const repository = vi.hoisted(() => ({
  findUserByEmail: vi.fn(),
  findUserById: vi.fn(),
  createUser: vi.fn(),
  saveRefreshToken: vi.fn(),
  findRefreshToken: vi.fn(),
  revokeRefreshToken: vi.fn(),
}));

vi.mock('./auth.repository', () => ({ authRepository: repository }));
// bcrypt de verdade (custo 12) deixaria a suíte lenta sem testar nada daqui.
vi.mock('@/backend/shared/hash', () => ({
  hashPassword: async (plain: string) => `hashed:${plain}`,
  comparePassword: async (plain: string, hash: string) => hash === `hashed:${plain}`,
}));

import { ConflictError, UnauthorizedError } from '@/backend/shared/errors';
import { authService } from './auth.service';

const user = { id: 'user-1', email: 'ana@example.com', name: 'Ana' };

describe('authService', () => {
  beforeEach(() => {
    vi.stubEnv('DATABASE_URL', 'postgresql://test:test@localhost:5432/test');
    vi.stubEnv('JWT_SECRET', 'test-access-secret-0123456789');
    vi.stubEnv('JWT_REFRESH_SECRET', 'test-refresh-secret-0123456789');
    Object.values(repository).forEach((mock) => mock.mockReset());
    repository.findUserByEmail.mockResolvedValue({ ...user, passwordHash: 'hashed:correct-password' });
    repository.findUserById.mockResolvedValue(user);
  });

  it('refuses to register an e-mail that is already taken', async () => {
    await expect(
      authService.register({ email: user.email, name: 'Ana', password: 'whatever-123' })
    ).rejects.toThrow(ConflictError);
    expect(repository.createUser).not.toHaveBeenCalled();
  });

  it('stores the password hash, never the password, and issues both tokens', async () => {
    repository.findUserByEmail.mockResolvedValue(null);
    repository.createUser.mockResolvedValue(user);

    const response = await authService.register({ email: user.email, name: 'Ana', password: 'whatever-123' });

    expect(repository.createUser).toHaveBeenCalledWith({
      email: user.email,
      name: 'Ana',
      passwordHash: 'hashed:whatever-123',
    });
    expect(response).toMatchObject({ user, expiresIn: 900 });
    expect(repository.saveRefreshToken).toHaveBeenCalledWith('user-1', response.refreshToken, expect.any(Date));
  });

  it('answers an unknown e-mail and a wrong password with the same error', async () => {
    const wrongPassword = await authService.login({ email: user.email, password: 'nope' }).catch((e) => e);
    repository.findUserByEmail.mockResolvedValue(null);
    const unknownEmail = await authService.login({ email: 'x@example.com', password: 'nope' }).catch((e) => e);

    expect(wrongPassword).toBeInstanceOf(UnauthorizedError);
    expect(unknownEmail).toBeInstanceOf(UnauthorizedError);
    expect(unknownEmail.message).toBe(wrongPassword.message);
  });

  it('rotates the refresh token: the used one is revoked and a new pair is issued', async () => {
    const { refreshToken } = await authService.login({ email: user.email, password: 'correct-password' });
    repository.findRefreshToken.mockResolvedValue({ userId: 'user-1', expiresAt: new Date(Date.now() + 60_000) });

    const refreshed = await authService.refresh({ refreshToken });

    expect(repository.revokeRefreshToken).toHaveBeenCalledWith(refreshToken);
    expect(refreshed.user).toEqual(user);
    expect(repository.saveRefreshToken).toHaveBeenCalledTimes(2);
  });

  it('rejects a refresh token that was already revoked or is not a valid token', async () => {
    const { refreshToken } = await authService.login({ email: user.email, password: 'correct-password' });
    repository.findRefreshToken.mockResolvedValue(null);

    await expect(authService.refresh({ refreshToken })).rejects.toThrow(UnauthorizedError);
    await expect(authService.refresh({ refreshToken: 'garbage' })).rejects.toThrow(UnauthorizedError);
  });
});
