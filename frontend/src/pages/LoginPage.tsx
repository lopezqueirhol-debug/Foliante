import { useState, type SyntheticEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { login } from '../api/auth';
import { validateCredentials } from '../auth/validate-credentials';
import { saveToken } from '../auth/session';

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const registered = (location.state as { registered?: boolean } | null)?.registered ?? false;
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();

    const clientError = validateCredentials(email, password);
    if (clientError) {
      setErrors([clientError]);
      return;
    }

    setLoading(true);
    const result = await login({ email: email.trim(), password });
    setLoading(false);

    if (!result.ok) {
      setErrors(result.errors);
      return;
    }

    saveToken(result.data.token);
    navigate('/dashboard', { replace: true });
  }

  return (
    <main>
      <h1>Foliante</h1>

      <form onSubmit={handleSubmit}>
        <label>
          Correo
          <input
            type="email"
            name="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </label>

        <label>
          Contraseña
          <input
            type="password"
            name="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </label>

        <button type="submit" disabled={loading}>
          Entrar
        </button>
      </form>

      <Link to="/register">Crear cuenta</Link>

      {registered && <p role="status">Cuenta creada, inicia sesion.</p>}

      {errors.length > 0 && <p role="alert">{errors.join(' ')}</p>}
    </main>
  );
}
