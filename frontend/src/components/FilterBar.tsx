import type { BookFilters, BookSort, BookStatus } from '../api/books';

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

  function handleSearchChange(value: string) {
    const { search: _removed, ...rest } = filters;
    if (value === '') {
      onChange(rest);
      return;
    }
    onChange({ ...rest, search: value });
  }

  function handleSortChange(value: string) {
    const { sort: _removed, ...rest } = filters;
    if (value === '') {
      onChange(rest);
      return;
    }
    onChange({ ...rest, sort: value as BookSort });
  }

  return (
    <div>
      <label>
        Buscar
        <input
          type="search"
          placeholder="Buscar por titulo..."
          value={filters.search ?? ''}
          onChange={(event) => handleSearchChange(event.target.value)}
        />
      </label>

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

      <label>
        Ordenar por
        <select
          value={filters.sort ?? 'title'}
          onChange={(event) => handleSortChange(event.target.value)}
        >
          <option value="title">Titulo</option>
          <option value="published_year">Año de publicacion</option>
          <option value="finished_at">Fecha de termino</option>
        </select>
      </label>
    </div>
  );
}
