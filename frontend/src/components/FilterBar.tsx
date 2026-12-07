import type { BookFilters, BookSort, BookStatus } from '../api/books';

interface FilterBarProps {
  filters: BookFilters;
  searchInput: string;
  onSearchInput: (value: string) => void;
  onChange: (next: BookFilters) => void;
}

export function FilterBar({ filters, searchInput, onSearchInput, onChange }: FilterBarProps) {
  function handleStatusChange(value: string) {
    const { status: _removed, ...rest } = filters;
    if (value === '') {
      onChange(rest);
      return;
    }
    onChange({ ...rest, status: value as BookStatus });
  }

  function handleFavoriteChange(value: string) {
    const { favorite: _removed, ...rest } = filters;
    if (value === '') {
      onChange(rest);
      return;
    }
    onChange({ ...rest, favorite: value === 'true' });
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
          value={searchInput}
          onChange={(event) => onSearchInput(event.target.value)}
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
        Favorito
        <select
          value={filters.favorite === undefined ? '' : String(filters.favorite)}
          onChange={(event) => handleFavoriteChange(event.target.value)}
        >
          <option value="">Todos</option>
          <option value="true">Solo favoritos</option>
          <option value="false">No favoritos</option>
        </select>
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
