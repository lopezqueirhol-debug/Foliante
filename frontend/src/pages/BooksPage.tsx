import { useEffect, useState } from 'react';
import { listBooks, type Book } from '../api/books';

export function BooksPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState<string[]>([]);

  useEffect(() => {
    let active = true;

    listBooks().then((result) => {
      if (!active) return;
      if (result.ok) {
        setBooks(result.data);
      } else {
        setErrors(result.errors);
      }
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, []);

  return (
    <main>
      <h1>Biblioteca</h1>

      {loading && <p>Cargando libros...</p>}
      {errors.length > 0 && <p role="alert">{errors.join(' ')}</p>}
      {!loading && errors.length === 0 && books.length === 0 && <p>Aun no tienes libros.</p>}

      <ul>
        {books.map((book) => (
          <li key={book.id}>
            {book.title} - {book.isbn}
          </li>
        ))}
      </ul>
    </main>
  );
}
