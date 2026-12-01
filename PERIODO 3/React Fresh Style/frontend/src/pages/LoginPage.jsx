/**
 * Capturar correo electronico y contraseña del usuario
 * Mostrar mensaje de error del backend (credenciales invalidas o cuenta bloqueada)
 * Redirigir al dashboardcuendo el acceso es exitoso
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context2/AuthContext';

export default function LoginPage() {
  const { login } = useAuth(); //Extrae la funcion login del contexto global para autenticar el usuario
  const navigate = useNavigate();//permite redirigir por codigo a otra ruta cuando elk login sale bien

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const handleSubmit = async (e) => {
    //handleSunmit:evita que el navegador recargue la pagina al enviar el formulario
    e.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
        //trim:valida que los campos no esten vacios o llenos solo de espacios
      setError('Por favor completa tu correo y contraseña.');
      return;
    }

//ejecuta await login({ email, password }). si responde bien redirige al dashboard 
//si falla camtura el error uy lo muestra en pantalla
    try {
      setCargando(true);
      await login({ email, password });
      navigate('/dashboard');
    } catch (err) {
      // Muestra el error normalizado por axiosClient
      setError(err.message || 'No se pudo iniciar sesión. Verifica tus datos.');
    } finally {
        //siempre apaga el estado cargando
      setCargando(false);
    }
  };

  return (
    <div style={styles.contenedor}>
      <div style={styles.tarjeta}>
        <h1 style={styles.titulo}>Fresh Style</h1>
        <p style={styles.subtitulo}>Inicia sesión para gestionar tus citas y servicios</p>

        <form onSubmit={handleSubmit} style={styles.formulario}>
          <label style={styles.label}>
            Correo electrónico
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="correo@ejemplo.com"
              style={styles.input}
              required
            />
          </label>

          <label style={styles.label}>
            Contraseña
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              style={styles.input}
              required
            />
          </label>

          {error && <div style={styles.alertaError}>{error}</div>}

          <button type="submit" disabled={cargando} style={styles.boton}>
            {cargando ? 'Validando...' : 'Iniciar Sesión'}
          </button>
        </form>
      </div>
    </div>
  );
}

const styles = {
  contenedor: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f5f2ed',
    padding: '1rem',
  },
  tarjeta: {
    width: '100%',
    maxWidth: '400px',
    backgroundColor: '#ffffff',
    padding: '2rem',
    borderRadius: '12px',
    boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
  },
  titulo: { margin: 0, textAlign: 'center', color: '#2b241d' },
  subtitulo: { textAlign: 'center', color: '#6b6258', fontSize: '0.9rem', marginBottom: '1.5rem' },
  formulario: { display: 'flex', flexDirection: 'column', gap: '1rem' },
  label: { display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.9rem', fontWeight: 600 },
  input: { padding: '0.7rem', borderRadius: '8px', border: '1px solid #d4ccc2', fontSize: '1rem' },
  alertaError: {
    backgroundColor: '#fee2e2',
    color: '#991b1b',
    padding: '0.75rem',
    borderRadius: '8px',
    fontSize: '0.85rem',
  },
  boton: {
    marginTop: '0.5rem',
    padding: '0.8rem',
    backgroundColor: '#8B6F4E',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    fontWeight: 600,
    cursor: 'pointer',
  },
};
