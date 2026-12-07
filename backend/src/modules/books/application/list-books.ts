import { Book } from '../domain/book';
import { BookFilters, BookRepository } from '../domain/book-repository';

export function listBooks(
  repository: BookRepository,
  userId: number,
  filters: BookFilters = {}
): Book[] {
  return repository.findAll(userId, filters);
}
