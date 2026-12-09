export function uniqueEmail(): string {
  return `prueba-${Date.now()}@example.com`;
}

export function uniqueIsbn(): string {
  return String(Date.now()).slice(-10).padStart(10, '0');
}
