import type { Book } from '../api/books';

export function countTotal(books: Book[]): number {
  return books.filter((book) => book.finishedAt !== null).length;
}

export function countFinished(books: Book[]): number {
  return books.filter((book) => book.finishedAt !== null).length;
}

export function countFavorites(books: Book[]): number {
  return books.filter((book) => book.isFavorite).length;
}

export interface FinishedByYear {
  year: string;
  count: number;
}

export function groupFinishedByYear(books: Book[]): FinishedByYear[] {
  const counts = new Map<string, number>();

  for (const book of books) {
    if (!book.finishedAt) continue;
    const year = book.finishedAt.slice(0, 4);
    counts.set(year, (counts.get(year) ?? 0) + 1);
  }

  return Array.from(counts.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([year, count]) => ({ year, count }));
}
