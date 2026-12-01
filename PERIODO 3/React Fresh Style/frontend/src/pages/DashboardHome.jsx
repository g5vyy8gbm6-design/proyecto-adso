/**
 * Vista principal tras autenticarse en fresh style
 * Mostrar saludo personalizado con el nombre y rol del usuario autenticado
 * Permitir el cierre de sesion seguro
 */
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context2/AuthContext';

export default function DashboardHome() {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();

  const handleCerrarSesion = async () => {
    //Llama a await logout() y manda al usuario devuelta al /login
    await logout();
    navigate('/login');
  };

  // Normaliza el rol por si viene en minúsculas desde la BD
  const rol = (usuario?.rol || 'CLIENTE').toUpperCase();
  const nombreVisible = usuario?.nombre_usuario || usuario?.nombre || 'Usuario';

  return (
    <div style={styles.contenedor}>
      <header style={styles.header}>
        <div>
          <h1 style={{ margin: 0 }}>Panel Fresh Style</h1>
          <p style={{ margin: '0.25rem 0 0', color: '#6b6258' }}>
            Bienvenido, <strong>{nombreVisible}</strong> — Rol: <span>{rol}</span>
          </p>
        </div>

        <button onClick={handleCerrarSesion} style={styles.botonSalir}>
          Cerrar sesión
        </button>
      </header>

      {/* Tarjetas de resumen rápido */}
      <section style={styles.gridCards}>
        <div style={styles.card}>
          <span style={styles.cardLabel}>Citas activas</span>
          <strong style={styles.cardNumero}>12</strong>
        </div>

        <div style={styles.card}>
          <span style={styles.cardLabel}>Establecimientos activos</span>
          <strong style={styles.cardNumero}>8</strong>
        </div>

        <div style={styles.card}>
          <span style={styles.cardLabel}>Especialistas disponibles</span>
          <strong style={styles.cardNumero}>24</strong>
        </div>

        <div style={styles.card}>
          <span style={styles.cardLabel}>Estado de cuenta</span>
          <strong style={{ ...styles.cardNumero, color: '#15803d', fontSize: '1.25rem' }}>
            Sin sanciones
          </strong>
        </div>
      </section>

      {/* Accesos rápidos según rol */}
      <section style={styles.seccionAccesos}>
        <h2>Accesos rápidos</h2>
        <div style={styles.listaBotones}>
          {rol === 'SUPERADMIN' && (
            <Link to="/usuarios" style={styles.linkBoton}>
              Gestionar Usuarios
            </Link>
          )}

          {(rol === 'ESTABLECIMIENTO' || rol === 'SUPERADMIN') && (
            <Link to="/establecimientos" style={styles.linkBoton}>
              Establecimientos y Servicios
            </Link>
          )}

          {rol === 'PROFESIONAL' && (
            <Link to="/agenda" style={styles.linkBoton}>
              Consultar Agenda Diaria
            </Link>
          )}

          {rol === 'CLIENTE' && (
            <Link to="/reservar" style={styles.linkBoton}>
              Agendar Nueva Cita
            </Link>
          )}
        </div>
      </section>
    </div>
  );
}

const styles = {
  contenedor: { maxWidth: '1000px', margin: '0 auto', padding: '1.5rem' },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottom: '1px solid #e5e0d8',
    paddingBottom: '1rem',
    marginBottom: '1.5rem',
    flexWrap: 'wrap',
    gap: '1rem',
  },
  botonSalir: {
    padding: '0.6rem 1rem',
    backgroundColor: '#2b241d',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
  },
  gridCards: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '1rem',
    marginBottom: '2rem',
  },
  card: {
    backgroundColor: '#fff',
    border: '1px solid #e5e0d8',
    borderRadius: '10px',
    padding: '1.25rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  cardLabel: { color: '#6b6258', fontSize: '0.85rem' },
  cardNumero: { fontSize: '1.8rem', color: '#2b241d' },
  seccionAccesos: { backgroundColor: '#faf8f5', padding: '1.25rem', borderRadius: '10px' },
  listaBotones: { display: 'flex', gap: '0.75rem', flexWrap: 'wrap' },
  linkBoton: {
    padding: '0.7rem 1.2rem',
    backgroundColor: '#8B6F4E',
    color: '#fff',
    textDecoration: 'none',
    borderRadius: '8px',
    fontWeight: 600,
  },
};