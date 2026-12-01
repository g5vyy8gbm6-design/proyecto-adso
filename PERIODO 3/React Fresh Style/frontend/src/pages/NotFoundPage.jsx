/**
 * Página de error 404 para rutas inexistentes en la aplicación Fresh Style.
 *  - Informa al usuario que la dirección solicitada no existe.
 *  - Ofrece una navegación segura de regreso al Dashboard o al Login.
 */

import { Link } from 'react-router-dom';
import { useAuth } from '../context2/AuthContext';

export default function NotFoundPage() {
  const { usuario } = useAuth();

  return (
    <div style={styles.contenedor}>
      <h1 style={styles.codigo}>404</h1>
      <h2 style={{ margin: '0.5rem 0' }}>Página no encontrada</h2>
      <p style={styles.texto}>
        La ruta que intentas visitar no existe o fue movida dentro de Fresh Style.
      </p>

      <Link to={usuario ? '/dashboard' : '/login'} style={styles.boton}>
        {usuario ? 'Ir al Dashboard' : 'Volver al Inicio de Sesión'}
      </Link>
    </div>
  );
}

const styles = {
  contenedor: {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
    padding: '1.5rem',
    backgroundColor: '#f5f2ed',
  },
  codigo: { fontSize: '5rem', margin: 0, color: '#8B6F4E', lineHeight: 1 },
  texto: { color: '#6b6258', maxWidth: '400px', marginBottom: '1.5rem' },
  boton: {
    padding: '0.75rem 1.4rem',
    backgroundColor: '#2b241d',
    color: '#fff',
    textDecoration: 'none',
    borderRadius: '8px',
    fontWeight: 600,
  },
};