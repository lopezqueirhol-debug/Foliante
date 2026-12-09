import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { listBooks, type Book } from '../api/books';
import { StatCard } from '../components/StatCard';
import {
  countTotal,
  countFinished,
  countFavorites,
  groupFinishedByYear,
} from '../stats/book-totals';
import { getFinishedByMonth, type FinishedByMonth } from '../api/stats';
import { FavoritesChart } from '../components/FavoritesChart';
import { MonthlyChart } from '../components/MonthlyChart';
import { ReadingProgress } from '../components/ReadingProgress';
import { YearlyChart } from '../components/YearlyChart';

export function DashboardPage() {
  const navigate = useNavigate();
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState<string[]>([]);
  const [monthly, setMonthly] = useState<FinishedByMonth[]>([]);
  const [monthlyErrors, setMonthlyErrors] = useState<string[]>([]);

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

  useEffect(() => {
    let active = true;

    getFinishedByMonth().then((result) => {
      if (!active) return;

      if (result.ok) {
        setMonthly(result.data);
      } else if (result.status === 401) {
        navigate('/login', { replace: true });
      } else {
        setMonthlyErrors(result.errors);
      }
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
        <div className="stat-grid">
          <StatCard title="Libros" value={countTotal(books)} tone="books" />
          <StatCard title="Terminados" value={countFinished(books)} tone="finished" />
          <StatCard title="Favoritos" value={countFavorites(books)} tone="favorites" />
        </div>
      )}

      {!loading && errors.length === 0 && countTotal(books) > 0 && (
        <ReadingProgress finished={countFinished(books)} total={countTotal(books)} />
      )}

      {!loading && errors.length === 0 && (
        <div>
          <h2>Favoritos vs resto</h2>

          {countTotal(books) === 0 ? (
            <p className="chart-empty">Aun no tienes libros.</p>
          ) : (
            <FavoritesChart favorites={countFavorites(books)} total={countTotal(books)} />
          )}
        </div>
      )}

      <div>
        <h2>Libros terminados por mes</h2>

        {monthlyErrors.length > 0 && <p role="alert">{monthlyErrors.join(' ')}</p>}

        {monthlyErrors.length === 0 && monthly.length === 0 && (
          <p>Aun no tienes libros terminados.</p>
        )}

        {monthly.length > 0 && <MonthlyChart data={monthly} />}
      </div>

      {!loading && errors.length === 0 && (
        <div>
          <h2>Libros terminados por año</h2>

          {groupFinishedByYear(books).length === 0 ? (
            <p>Aun no tienes libros terminados.</p>
          ) : (
            <YearlyChart data={groupFinishedByYear(books)} />
          )}
        </div>
      )}
    </section>
  );
}
