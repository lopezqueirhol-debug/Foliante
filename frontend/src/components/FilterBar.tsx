import type { BookFilters, BookStatus } from '../api/books';

interface FilterBarProps {
  filters: BookFilters;
  onChange: (next: BookFilters) => void;
}

export function FilterBar({ filters, onChange }: FilterBarProps) {
  function handleStatusChange(value: string) {
    const { status: _removed, ...rest } = filters;
    if (value === '') {
      onChange(rest);
      return;
    }
    onChange({ ...rest, status: value as BookStatus });
  }

  function handleFavoriteToggle() {
    const { favorite: _removed, ...rest } = filters;
    if (filters.favorite) {
      onChange(rest);
      return;
    }
    onChange({ ...rest, favorite: true });
  }

  return (
    <div>
      <label>
        Estado
        <select
          value={filters.status ?? ''}
          onChange={(event) => handleStatusChange(event.target.value)}
        >
          <option value="">Todos</option>
          <option value="pendiente">Pendientes</option>
          <option value="terminado">Terminados</option>
        </select>
      </label>

      <label>
        <input
          type="checkbox"
          checked={filters.favorite === true}
          onChange={handleFavoriteToggle}
        />
        Solo favoritos
      </label>
    </div>
  );
}
