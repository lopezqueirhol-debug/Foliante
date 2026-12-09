import type { Book, FinishedByMonth, NewBook } from './book';

export type BookChanges = Partial<Omit<Book, 'id' | 'userId' | 'createdAt'>>;

export type BookStatus = 'terminado' | 'pendiente';
export type BookSort = 'title' | 'published_year' | 'finished_at';

export interface BookFilters {
  status?: BookStatus;
  favorite?: boolean;
  search?: string;
  sort?: BookSort;
}

export interface BookRepository {
  create(newBook: NewBook): Book;
  findAll(userId: number, filters?: BookFilters): Book[];
  findById(id: number, userId: number): Book | null;
  update(id: number, userId: number, changes: BookChanges): Book | null;
  delete(id: number, userId: number): boolean;
  countFinishedByMonth(userId: number): FinishedByMonth[];
}
