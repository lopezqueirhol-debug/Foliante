const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateCredentials(email: string, password: string): string | null {
  if (!email.trim() || !password) {
    return 'Completa el correo y la contraseña.';
  }
  if (!EMAIL_PATTERN.test(email.trim())) {
    return 'El correo no tiene un formato valido.';
  }
  return null;
}
