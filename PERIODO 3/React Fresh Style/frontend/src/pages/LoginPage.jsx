import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context2/AuthContext';
import PasswordInput from '../components/common/PasswordInput';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    try {
      setCargando(true);
      await login({ email: email.trim(), password });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'No se pudo iniciar sesión. Verifica tus datos.');
    } finally {
      setCargando(false);
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-glow auth-glow-one" />
      <div className="auth-glow auth-glow-two" />
      <Link className="auth-back-link" to="/">← Volver al inicio</Link>

      <section className="auth-panel">
        <Link className="brand-lockup auth-brand" to="/">
          <span className="brand-mark"><i className="bi bi-stars" /></span>
          <span>fresh<span className="brand-accent">style</span></span>
        </Link>
        <div className="auth-heading">
          <span className="eyebrow">QUÉ BUENO VERTE DE NUEVO</span>
          <h1>Tu momento de cuidado te espera.</h1>
          <p>Ingresa para continuar en Fresh Style.</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {location.state?.mensaje && (
            <div className="notice notice-success" role="status">{location.state.mensaje}</div>
          )}
          {error && <div className="notice notice-error" role="alert">{error}</div>}

          <label htmlFor="login-email">Correo electrónico</label>
          <div className="input-with-icon">
            <i className="bi bi-envelope" aria-hidden="true" />
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="tu@correo.com"
              required
            />
          </div>

          <label htmlFor="login-password">Contraseña</label>
          <div className="input-with-icon">
            <i className="bi bi-lock" aria-hidden="true" />
            <PasswordInput
              id="login-password"
              label="contraseña"
              name="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Ingresa tu contraseña"
              required
            />
          </div>

          <button className="button button-primary auth-submit" type="submit" disabled={cargando}>
            {cargando ? 'Validando...' : 'Iniciar sesión'}
            {!cargando && <i className="bi bi-arrow-right" aria-hidden="true" />}
          </button>
        </form>

        <p className="auth-switch">
          ¿Aún no tienes cuenta? <Link to="/registro">Crea tu cuenta</Link>
        </p>
        <p className="auth-terms">Al continuar, aceptas nuestros términos de servicio.</p>
      </section>
    </main>
  );
}
