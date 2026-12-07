import { useNavigate } from 'react-router-dom';
import { clearToken } from '../auth/session';

export function Topbar() {
  const navigate = useNavigate();

  function handleLogout() {
    clearToken();
    navigate('/login', { replace: true });
  }

  return (
    <header>
      <strong>Foliante</strong>
      <button type="button" onClick={handleLogout}>
        Salir
      </button>
    </header>
  );
}
