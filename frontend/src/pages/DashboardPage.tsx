import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { listBooks, type Book } from '../api/books';
import { StatCard } from '../components/StatCard';
import { countTotal, countFinished } from '../stats/book-totals';

export function DashboardPage() {
  const navigate = useNavigate();
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState<string[]>([]);

  useEffect(() => {
    let active = true;

    listBooks().then((result) => {
      if (!active) return;

      if (result.ok) {
        setBooks(result.data);
      } else if (result.status === 401) {
        navigate('/login', { replace: true });
        return;
      } else {
        setErrors(result.errors);
      }

      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [navigate]);

  return (
    <section>
      <h1>Resumen General</h1>

      {loading && <p>Cargando Resumen...</p>}
      {errors.length > 0 && <p role="alert">{errors.join(' ')}</p>}

      {!loading && errors.length === 0 && (
        <div>
          <StatCard title="Libros" value={countTotal(books)} />
          <StatCard title="Terminados" value={countFinished(books)} />
        </div>
      )}
    </section>
  );
}
