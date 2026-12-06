import { apiRequest, type ApiResult } from './client';

export interface Book {
  id: number;
  userId: number;
  title: string;
  isbn: string;
  publishedYear: number | null;
  available: boolean;
  finishedAt: string | null;
  createdAt: string;
}

export interface BookFormData {
  title: string;
  isbn: string;
  publishedYear: number | null;
  finishedAt: string | null;
}

export function listBooks(): Promise<ApiResult<Book[]>> {
  return apiRequest<Book[]>('/books');
}

export function createBook(data: BookFormData): Promise<ApiResult<Book>> {
  return apiRequest<Book>('/books', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export function updateBook(id: number, data: Partial<BookFormData>): Promise<ApiResult<Book>> {
  return apiRequest<Book>(`/books/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export function deleteBook(id: number): Promise<ApiResult<void>> {
  return apiRequest<void>(`/books/${id}`, { method: 'DELETE' });
}
