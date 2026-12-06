import type { Book } from '../api/books';

export function countTotal(books: Book[]): number {
  return books.filter((book) => book.finishedAt !== null).length;
}

export function countFinished(books: Book[]): number {
  return books.filter((book) => book.finishedAt !== null).length;
}
