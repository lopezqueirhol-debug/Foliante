import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { clearToken } from '../auth/session';
import { Logo } from '../brand/Logo';
import {
  applyTheme,
  resolveTheme,
  getStoredPreference,
  savePreference,
  type ThemePreference,
} from '../theme/theme';
import { ThemeToggle } from './ThemeToggle';

export function Topbar() {
  const navigate = useNavigate();
  const [preference, setPreference] = useState<ThemePreference>(getStoredPreference());

  function handleLogout() {
    clearToken();
    navigate('/login', { replace: true });
  }

  function handleThemeChange(next: ThemePreference) {
    savePreference(next);
    applyTheme(next);
    setPreference(next);
  }

  return (
    <header>
      <Logo theme={resolveTheme(preference)} height={32} />
      <ThemeToggle value={preference} onChange={handleThemeChange} />
      <button type="button" onClick={handleLogout}>
        Salir
      </button>
    </header>
  );
}
