import { NavLink } from 'react-router-dom';

export function Sidebar() {
  return (
    <nav aria-label="Modulos">
      <NavLink to="/dashboard">Inicio</NavLink>
      <NavLink to="/books">Libros</NavLink>
    </nav>
  );
}
