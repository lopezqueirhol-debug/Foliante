import type { ThemePreference } from '../theme/theme';

interface ThemeToggleProps {
  value: ThemePreference;
  onChange: (preference: ThemePreference) => void;
}

export function ThemeToggle({ value, onChange }: ThemeToggleProps) {
  return (
    <label>
      Tema
      <select value={value} onChange={(event) => onChange(event.target.value as ThemePreference)}>
        <option value="system">Automatico</option>
        <option value="light">Claro</option>
        <option value="dark">Oscuro</option>
      </select>
    </label>
  );
}
