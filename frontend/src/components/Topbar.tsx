import { useNavigate } from 'react-router-dom';
import { clearToken } from '../auth/session';
import { Logo } from '../brand/Logo';

export function Topbar() {
  const navigate = useNavigate();

  function handleLogout() {
    clearToken();
    navigate('/login', { replace: true });
  }

  return (
    <header>
      <Logo theme="dark" height={32} />
      <button type="button" onClick={handleLogout}>
        Salir
      </button>
    </header>
  );
}
