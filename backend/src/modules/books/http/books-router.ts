import { Router } from 'express';
import {
  BookChanges,
  BookRepository,
  type BookFilters,
  type BookSort,
  type BookStatus,
} from '../domain/book-repository';
import type { TokenService } from '../../users/domain/token-service';
import { createAuthMiddleware } from '../../users/http/auth-middleware';
import {
  createdResponse,
  okResponse,
  noContentResponse,
} from '../../../shared/http/http-responses';
import { failureResponse } from './book-responses';
import { createBook } from '../application/create-book';
import { listBooks } from '../application/list-books';
import { getBookById } from '../application/get-book-by-id';
import { updateBook } from '../application/update-book';
import { deleteBook } from '../application/delete-book';
import { listFinishedBooksByMonth } from '../application/finished-books-by-month';

function parseBookId(raw: string): number | null {
  const id = Number(raw);

  if (!Number.isInteger(id) || id <= 0) {
    return null;
  }

  return id;
}

const INVALID_ID_MESSAGE = 'El id debe ser un entero positivo.';
const INVALID_BODY_MESSAGE = 'El cuerpo debe estar en formato JSON.';
const STATUS_VALUES: readonly string[] = ['terminado', 'pendiente'];
const SORT_VALUES: readonly string[] = ['title', 'published_year', 'finished_at'];

type ListFiltersResult = { ok: true; filters: BookFilters } | { ok: false; message: string };

function parseListFilters(query: Record<string, unknown>): ListFiltersResult {
  const filters: BookFilters = {};
  const { status, favorite } = query;

  if (status !== undefined) {
    if (typeof status !== 'string' || !STATUS_VALUES.includes(status)) {
      return { ok: false, message: 'El estado debe ser terminado o pendiente.' };
    }
    filters.status = status as BookStatus;
  }

  if (favorite !== undefined) {
    if (favorite !== 'true' && favorite !== 'false') {
      return { ok: false, message: 'El filtro de favorito debe ser true o false.' };
    }
    filters.favorite = favorite === 'true';
  }

  const { search, sort } = query;

  if (search !== undefined) {
    if (typeof search !== 'string' || search.trim().length > 100) {
      return { ok: false, message: 'La busqueda no puede tener mas de 100 caracteres.' };
    }
    const trimmed = search.trim();
    if (trimmed) {
      filters.search = trimmed;
    }
  }

  if (sort !== undefined) {
    if (typeof sort !== 'string' || !SORT_VALUES.includes(sort)) {
      return {
        ok: false,
        message: 'El orden debe ser title, published_year o finished_at.',
      };
    }
    filters.sort = sort as BookSort;
  }

  return { ok: true, filters };
}

export function createBooksRouter(repository: BookRepository, tokenService: TokenService) {
  const router = Router();

  router.use(createAuthMiddleware(tokenService));

  router.post('/books', (req, res) => {
    if (typeof req.body !== 'object' || req.body === null) {
      return res.status(400).json({ errors: [INVALID_BODY_MESSAGE] });
    }

    if (req.body.isFavorite !== undefined && typeof req.body.isFavorite !== 'boolean') {
      return res.status(400).json({ errors: ['El favorito debe ser verdadero o falso.'] });
    }

    if (
      req.body.author !== undefined &&
      req.body.author !== null &&
      typeof req.body.author !== 'string'
    ) {
      return res.status(400).json({ errors: ['El autor debe ser texto.'] });
    }

    const newBook = {
      userId: req.userId!,
      title: req.body.title,
      isbn: req.body.isbn,
      author: req.body.author ?? null,
      publishedYear: req.body.publishedYear ?? null,
      available: req.body.available ?? true,
      finishedAt: req.body.finishedAt ?? null,
      isFavorite: req.body.isFavorite ?? false,
    };

    const result = createBook(repository, newBook);

    if (!result.ok) {
      const response = failureResponse(result);
      return res.status(response.status).json(response.body);
    }

    const response = createdResponse(result.book);
    return res.status(response.status).json(response.body);
  });

  router.get('/books', (req, res) => {
    const parsed = parseListFilters(req.query);
    if (!parsed.ok) {
      return res.status(400).json({ errors: [parsed.message] });
    }

    const books = listBooks(repository, req.userId!, parsed.filters);
    const response = okResponse(books);
    return res.status(response.status).json(response.body);
  });

  router.get('/books/stats/finished-by-month', (req, res) => {
    const stats = listFinishedBooksByMonth(repository, req.userId!);
    const response = okResponse(stats);
    return res.status(response.status).json(response.body);
  });

  router.get('/books/:id', (req, res) => {
    const id = parseBookId(req.params.id);

    if (id === null) {
      return res.status(400).json({ errors: [INVALID_ID_MESSAGE] });
    }

    const result = getBookById(repository, id, req.userId!);

    if (!result.ok) {
      const response = failureResponse(result);
      return res.status(response.status).json(response.body);
    }

    const response = okResponse(result.book);
    return res.status(response.status).json(response.body);
  });

  router.put('/books/:id', (req, res) => {
    const id = parseBookId(req.params.id);

    if (id === null) {
      return res.status(400).json({ errors: [INVALID_ID_MESSAGE] });
    }

    if (typeof req.body !== 'object' || req.body === null) {
      return res.status(400).json({ errors: [INVALID_BODY_MESSAGE] });
    }

    const changes: BookChanges = {};

    if (req.body.title !== undefined) {
      changes.title = req.body.title;
    }
    if (req.body.isbn !== undefined) {
      changes.isbn = req.body.isbn;
    }
    if (req.body.author !== undefined) {
      if (req.body.author !== null && typeof req.body.author !== 'string') {
        return res.status(400).json({ errors: ['El autor debe ser texto.'] });
      }
      changes.author = req.body.author;
    }
    if (req.body.publishedYear !== undefined) {
      changes.publishedYear = req.body.publishedYear;
    }
    if (req.body.available !== undefined) {
      changes.available = req.body.available;
    }
    if (req.body.finishedAt !== undefined) {
      changes.finishedAt = req.body.finishedAt;
    }
    if (req.body.isFavorite !== undefined) {
      if (typeof req.body.isFavorite !== 'boolean') {
        return res.status(400).json({ errors: ['El favorito debe ser verdadero o falso.'] });
      }
      changes.isFavorite = req.body.isFavorite;
    }

    const result = updateBook(repository, id, req.userId!, changes);

    if (!result.ok) {
      const response = failureResponse(result);
      return res.status(response.status).json(response.body);
    }

    const response = okResponse(result.book);
    return res.status(response.status).json(response.body);
  });

  router.delete('/books/:id', (req, res) => {
    const id = parseBookId(req.params.id);

    if (id === null) {
      return res.status(400).json({ errors: [INVALID_ID_MESSAGE] });
    }

    const result = deleteBook(repository, id, req.userId!);

    if (!result.ok) {
      const response = failureResponse(result);
      return res.status(response.status).json(response.body);
    }

    const response = noContentResponse();
    return res.status(response.status).end();
  });

  return router;
}
