import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  createBook,
  deleteBook,
  listBooks,
  toggleFavorite,
  updateBook,
  type Book,
  type BookFilters,
  type BookFormData,
} from '../api/books';
import { BookModal } from '../components/BookModal';
import { FilterBar } from '../components/FilterBar';

function todayAsIsoDate(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

export function BooksPage() {
  const navigate = useNavigate();
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState<string[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Book | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null);
  const [filters, setFilters] = useState<BookFilters>({});
  const [searchInput, setSearchInput] = useState('');

  async function reload() {
    const result = await listBooks(filters);
    if (result.ok) {
      setBooks(result.data);
      setErrors([]);
    } else if (result.status === 401) {
      navigate('/login', { replace: true });
      return;
    } else {
      setErrors(result.errors);
    }
    setLoading(false);
  }

  useEffect(() => {
    void reload();
  }, [filters]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setFilters((current) => {
        const { search: _previous, ...rest } = current;
        const trimmed = searchInput.trim();
        return trimmed ? { ...rest, search: trimmed } : rest;
      });
    }, 300);

    return () => clearTimeout(timer);
  }, [searchInput]);

  async function handleCreate(data: BookFormData): Promise<string[]> {
    const result = await createBook(data);
    if (!result.ok) {
      if (result.status === 401) {
        navigate('/login', { replace: true });
        return [];
      }
      return result.errors;
    }
    setModalOpen(false);
    await reload();
    return [];
  }

  async function handleUpdate(data: BookFormData): Promise<string[]> {
    if (!editing) {
      return ['No hay libro seleccionado.'];
    }
    const result = await updateBook(editing.id, data);
    if (!result.ok) {
      if (result.status === 401) {
        navigate('/login', { replace: true });
        return [];
      }
      return result.errors;
    }
    setEditing(null);
    setModalOpen(false);
    await reload();
    return [];
  }

  function openEdit(book: Book) {
    setEditing(book);
    setModalOpen(true);
  }

  async function handleDelete(id: number) {
    const result = await deleteBook(id);
    setPendingDeleteId(null);
    if (!result.ok) {
      if (result.status === 401) {
        navigate('/login', { replace: true });
        return;
      }
      setErrors(result.errors);
      return;
    }
    await reload();
  }

  async function handleToggleFinished(book: Book) {
    const finishedAt = book.finishedAt ? null : todayAsIsoDate();
    const result = await updateBook(book.id, { finishedAt });
    if (!result.ok) {
      if (result.status === 401) {
        navigate('/login', { replace: true });
        return;
      }
      setErrors(result.errors);
      return;
    }
    await reload();
  }

  async function handleToggleFavorite(book: Book) {
    const result = await toggleFavorite(book.id, !book.isFavorite);
    if (!result.ok) {
      if (result.status === 401) {
        navigate('/login', { replace: true });
        return;
      }
      setErrors(result.errors);
      return;
    }
    await reload();
  }

  const hasActiveFilters = Object.keys(filters).length > 0;

  return (
    <section>
      <h1>Biblioteca</h1>

      <button type="button" onClick={() => setModalOpen(true)}>
        Nuevo libro
      </button>

      <FilterBar
        filters={filters}
        searchInput={searchInput}
        onSearchInput={setSearchInput}
        onChange={setFilters}
      />

      {modalOpen && (
        <BookModal
          book={editing}
          onSave={editing ? handleUpdate : handleCreate}
          onClose={() => {
            setEditing(null);
            setModalOpen(false);
          }}
        />
      )}

      {loading && <p>Cargando libros...</p>}
      {errors.length > 0 && <p role="alert">{errors.join(' ')}</p>}
      {!loading && errors.length === 0 && books.length === 0 && (
        <p>
          {hasActiveFilters
            ? 'No se encontraron libros con los filtros actuales.'
            : 'Aun no tienes libros.'}
        </p>
      )}

      <ul>
        {books.map((book) => (
          <li key={book.id}>
            {book.title} - {book.isbn}
            {book.author ? ` - ${book.author}` : ''}{' '}
            <button type="button" onClick={() => handleToggleFavorite(book)}>
              {book.isFavorite ? 'Quitar favorito' : 'Favorito'}
            </button>{' '}
            <button type="button" onClick={() => handleToggleFinished(book)}>
              {book.finishedAt ? 'Desmarcar' : 'Marcar terminado'}
            </button>{' '}
            <button type="button" onClick={() => openEdit(book)}>
              Editar
            </button>
            {pendingDeleteId === book.id ? (
              <>
                <button type="button" onClick={() => handleDelete(book.id)}>
                  Confirmar eliminacion
                </button>
                <button type="button" onClick={() => setPendingDeleteId(null)}>
                  Cancelar
                </button>
              </>
            ) : (
              <button type="button" onClick={() => setPendingDeleteId(book.id)}>
                Eliminar
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
