import { useState, type SyntheticEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { register } from '../api/auth';
import { validateCredentials } from '../auth/validate-credentials';

export function RegisterPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');

  async function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();

    const clientError = validateCredentials(email, password);
    if (clientError) {
      setErrors([clientError]);
      return;
    }

    setLoading(true);
    const result = await register({ email: email.trim(), password });
    setLoading(false);

    if (!result.ok) {
      setErrors(result.errors);
      return;
    }

    setErrors([]);
    setPassword('');
    setSuccess('Cuenta creada, inicia sesion.');

    navigate('/login', { replace: true });
  }

  return (
    <main>
      <h1>Crear Cuente</h1>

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
          Registrarme
        </button>
      </form>

      {success && <p role="status">{success}</p>}

      <Link to="/login">Ya tengo cuenta</Link>

      {errors.length > 0 && <p role="alert">{errors.join(' ')}</p>}
    </main>
  );
}
