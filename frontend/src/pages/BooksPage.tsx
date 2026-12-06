import { useEffect, useState } from 'react';
import { createBook, listBooks, updateBook, type Book, type BookFormData } from '../api/books';
import { BookModal } from '../components/BookModal';

export function BooksPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState<string[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Book | null>(null);

  async function reload() {
    const result = await listBooks();
    if (result.ok) {
      setBooks(result.data);
      setErrors([]);
    } else {
      setErrors(result.errors);
    }
    setLoading(false);
  }

  useEffect(() => {
    void reload();
  }, []);

  async function handleCreate(data: BookFormData): Promise<string[]> {
    const result = await createBook(data);
    if (!result.ok) {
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

  return (
    <main>
      <h1>Biblioteca</h1>

      <button type="button" onClick={() => setModalOpen(true)}>
        Nuevo libro
      </button>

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
      {!loading && errors.length === 0 && books.length === 0 && <p>Aun no tienes libros.</p>}

      <ul>
        {books.map((book) => (
          <li key={book.id}>
            {book.title} - {book.isbn}{' '}
            <button type="button" onClick={() => openEdit(book)}>
              Editar
            </button>
          </li>
        ))}
      </ul>
    </main>
  );
}
