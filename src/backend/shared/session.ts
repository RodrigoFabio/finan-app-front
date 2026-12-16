// Sessão do usuário nas server actions.
// O AuthContext grava o access token no cookie `accessToken` após o login;
// aqui ele é verificado para descobrir de quem é a requisição. O id do
// usuário nunca é aceito como parâmetro vindo do cliente.

import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { verifyAccessToken } from './token';

const ACCESS_TOKEN_COOKIE = 'accessToken';
const SESSION_COOKIE = 'auth-session';

export async function requireUserId(): Promise<string> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ACCESS_TOKEN_COOKIE)?.value;

  if (token) {
    try {
      return verifyAccessToken(token).sub;
    } catch {
      // Token inválido ou expirado: segue para o encerramento da sessão.
    }
  }

  cookieStore.delete(ACCESS_TOKEN_COOKIE);
  cookieStore.delete(SESSION_COOKIE);
  redirect('/login');
}
