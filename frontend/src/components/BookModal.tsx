import { useState, type SyntheticEvent } from 'react';
import type { Book, BookFormData } from '../api/books';

interface BookModalProps {
  book: Book | null;
  onSave: (data: BookFormData) => Promise<string[]>;
  onClose: () => void;
}

export function BookModal({ book, onSave, onClose }: BookModalProps) {
  const [title, setTitle] = useState(book?.title ?? '');
  const [isbn, setIsbn] = useState(book?.isbn ?? '');
  const [author, setAuthor] = useState(book?.author ?? '');
  const [publishedYear, setPublishedYear] = useState(book?.publishedYear?.toString() ?? '');

  const [finishedAt, setFinishedAt] = useState(book?.finishedAt ?? '');
  const [errors, setErrors] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!title.trim()) {
      setErrors(['El titulo es obligatorio.']);
      return;
    }

    setSaving(true);
    const serverErrors = await onSave({
      title: title.trim(),
      isbn: isbn.trim(),
      author: author.trim() || null,
      publishedYear: publishedYear ? Number(publishedYear) : null,
      finishedAt: finishedAt || null,
    });
    setSaving(false);

    if (serverErrors.length > 0) {
      setErrors(serverErrors);
    }
  }
  return (
    <div role="dialog" aria-modal="true" aria-labelledby="book-modal-title">
      <form onSubmit={handleSubmit}>
        <h2 id="book-modal-title">{book ? 'Editar libro' : 'Nuevo libro'}</h2>

        <label>
          Titulo
          <input value={title} onChange={(event) => setTitle(event.target.value)} />
        </label>

        <label>
          ISBN
          <input value={isbn} onChange={(event) => setIsbn(event.target.value)} />
        </label>

        <label>
          Autor
          <input value={author} onChange={(event) => setAuthor(event.target.value)} />
        </label>

        <label>
          Año de publicacion
          <input
            type="number"
            value={publishedYear}
            onChange={(event) => setPublishedYear(event.target.value)}
          />
        </label>

        <label>
          Fecha de fin
          <input
            type="date"
            value={finishedAt}
            onChange={(event) => setFinishedAt(event.target.value)}
          />
        </label>

        {errors.length > 0 && <p role="alert">{errors.join(' ')}</p>}

        <button type="button" onClick={onClose}>
          Cancelar
        </button>
        <button type="submit" disabled={saving}>
          Guardar
        </button>
      </form>
    </div>
  );
}
