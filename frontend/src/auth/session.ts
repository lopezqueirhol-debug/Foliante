const TOKEN_KEY = 'foliante_token';

export function saveToken(token: string): void {
  try {
    localStorage.setItem(TOKEN_KEY, token);
  } catch {
    // El navegador bloquea localStorage (modo privado). La sesion no se guarda.
  }
}

export function getToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function clearToken(): void {
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch {
    // Si el almacenamiento esta bloqueado no hay nada que borrar.
  }
}
