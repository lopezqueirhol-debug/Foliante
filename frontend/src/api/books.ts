import { apiRequest, type ApiResult } from './client';

export interface Book {
  id: number;
  userId: number;
  title: string;
  isbn: string;
  author: string | null;
  publishedYear: number | null;
  available: boolean;
  isFavorite: boolean;
  finishedAt: string | null;
  createdAt: string;
}

export type BookStatus = 'terminado' | 'pendiente';
export type BookSort = 'title' | 'published_year' | 'finished_at';

export interface BookFilters {
  status?: BookStatus;
  favorite?: boolean;
  search?: string;
  sort?: BookSort;
}

export interface BookFormData {
  title: string;
  isbn: string;
  author: string | null;
  publishedYear: number | null;
  finishedAt: string | null;
}

export function listBooks(filters: BookFilters = {}): Promise<ApiResult<Book[]>> {
  const params = new URLSearchParams();
  if (filters.status) params.set('status', filters.status);
  if (filters.favorite !== undefined) params.set('favorite', String(filters.favorite));
  if (filters.search) params.set('search', filters.search);
  if (filters.sort) params.set('sort', filters.sort);

  const query = params.toString();
  return apiRequest<Book[]>(query ? `/books?${query}` : '/books');
}

export function createBook(data: BookFormData): Promise<ApiResult<Book>> {
  return apiRequest<Book>('/books', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export function updateBook(
  id: number,
  data: Partial<BookFormData> & { isFavorite?: boolean }
): Promise<ApiResult<Book>> {
  return apiRequest<Book>(`/books/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export function toggleFavorite(id: number, isFavorite: boolean): Promise<ApiResult<Book>> {
  return updateBook(id, { isFavorite });
}

export function deleteBook(id: number): Promise<ApiResult<void>> {
  return apiRequest<void>(`/books/${id}`, { method: 'DELETE' });
}
