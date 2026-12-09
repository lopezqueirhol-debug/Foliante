export const BASE_URL = process.env.FOLIANTE_URL ?? 'http://localhost:5173';
export const API_URL = process.env.FOLIANTE_API_URL ?? 'http://localhost:3000';

export const DEMO_USER = {
  email: process.env.FOLIANTE_EMAIL ?? 'demo1@example.com',
  password: process.env.FOLIANTE_PASSWORD ?? 'clave-demo-1234',
};

export const HEADLESS = process.env.HEADLESS !== 'false';
