// Tipos do módulo Auth (backend)

export interface RegisterDto {
  email: string;
  name: string;
  password: string;
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface RefreshTokenDto {
  refreshToken: string;
}

export interface LogoutDto {
  refreshToken: string;
}

export interface AuthUser {
  id: string;
  email: string;
  name: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number; // validade do access token, em segundos
  user: AuthUser;
}

// Retorno das server actions de auth. O erro volta como dado (e não como
// exceção) para que a mensagem chegue à tela de login também em produção.
export type AuthActionResult =
  | { ok: true; data: AuthResponse }
  | { ok: false; error: string };
