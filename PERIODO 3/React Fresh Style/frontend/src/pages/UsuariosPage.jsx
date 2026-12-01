/**
 * Modulo administrativo para consultar y gestionar los usuarios registrados en Fresh Style
* Cargar el listado de usuarios dese la API REST  
* Filtrar usuarios por nombre, correo o rol
* Activar/inactivar cuentas y desbloquear usuarios bloqueados por intentos fallidos
*/
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axiosClient from '../api/axiosClient';

const USUARIOS_DEMO = [
  {
    id_usuario: 1,
    nombre_usuario: 'admin_elite',
    email: 'admin.elite@freshstyle.com',
    rol: 'admin',
    activo: 1,
    bloqueado: 0,
    intentos_fallidos: 0,
    ultimo_acceso: '2026-12-01 10:15',
  },
  {
    id_usuario: 2,
    nombre_usuario: 'lucia_gomez',
    email: 'lucia.gomez@freshstyle.com',
    rol: 'empleado',
    activo: 1,
    bloqueado: 0,
    intentos_fallidos: 1,
    ultimo_acceso: '2026-12-01 09:40',
  },
  {
    id_usuario: 3,
    nombre_usuario: 'sofia_herrera',
    email: 'sofia.herrera@gmail.com',
    rol: 'clientes',
    activo: 1,
    bloqueado: 1,
    intentos_fallidos: 5,
    ultimo_acceso: '2026-11-30 18:20',
  },

];
export default function UsuariosPage() {
  const [usuarios, setUsuarios] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [filtroRol, setFiltroRol] = useState('TODOS');
  const [cargando, setCargando] = useState(true);
  const [usandoDemo, setUsandoDemo] = useState(false);

  useEffect(() => {
    const cargarUsuarios = async () => {
      try {
        setCargando(true);
        const data = await axiosClient.get('/usuarios');
        setUsuarios(Array.isArray(data) ? data : data.usuarios || []);
        setUsandoDemo(false);
      } catch {
        // Mientras conectas el backend real, muestra datos de prueba
        setUsuarios(USUARIOS_DEMO);
        setUsandoDemo(true);
      } finally {
        setCargando(false);
      }
    };

    cargarUsuarios();
  }, []);

  const toggleActivo = async (user) => {
    const nuevoEstado = user.activo ? 0 : 1;
    try {
      if (!usandoDemo) {
        await axiosClient.patch(`/usuarios/${user.id_usuario}/estado`, { activo: nuevoEstado });
      }
      setUsuarios((prev) =>
        prev.map((u) => (u.id_usuario === user.id_usuario ? { ...u, activo: nuevoEstado } : u))
      );
    } catch (err) {
      alert(err.message || 'Error al actualizar el estado del usuario.');
    }
  };

  const desbloquearUsuario = async (user) => {
    try {
      if (!usandoDemo) {
        await axiosClient.patch(`/usuarios/${user.id_usuario}/desbloquear`);
      }
      setUsuarios((prev) =>
        prev.map((u) =>
          u.id_usuario === user.id_usuario ? { ...u, bloqueado: 0, intentos_fallidos: 0 } : u
        )
      );
    } catch (err) {
      alert(err.message || 'Error al desbloquear el usuario.');
    }
  };

  const usuariosFiltrados = usuarios.filter((u) => {
    const texto = busqueda.toLowerCase();
    const coincideTexto =
      u.nombre_usuario.toLowerCase().includes(texto) || u.email.toLowerCase().includes(texto);
    const coincideRol = filtroRol === 'TODOS' || u.rol.toUpperCase() === filtroRol;
    return coincideTexto && coincideRol;
  });

  return (
    <div style={styles.contenedor}>
      <div style={styles.barraSuperior}>
        <div>
          <h1 style={{ margin: 0 }}>Gestión de Usuarios</h1>
          <p style={{ margin: '0.25rem 0 0', color: '#6b6258' }}>
            Control de cuentas, roles, estado activo y bloqueos de seguridad
          </p>
        </div>
        <Link to="/dashboard" style={styles.linkVolver}>
          ← Volver al Dashboard
        </Link>
      </div>

      {usandoDemo && (
        <div style={styles.avisoDemo}>
          Modo vista previa: no se detectó respuesta de <code>/api/usuarios</code>, mostrando datos de ejemplo.
        </div>
      )}

      {/* Barra de búsqueda y filtro por rol */}
      <div style={styles.filtros}>
        <input
          type="text"
          placeholder="Buscar por usuario o correo..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          style={styles.inputBusqueda}
        />

        <select value={filtroRol} onChange={(e) => setFiltroRol(e.target.value)} style={styles.select}>
          <option value="TODOS">Todos los roles</option>
          <option value="SUPERADMIN">Superadmin</option>
          <option value="ESTABLECIMIENTO">Establecimiento</option>
          <option value="PROFESIONAL">Profesional</option>
          <option value="CLIENTE">Cliente</option>
        </select>
      </div>

      {cargando ? (
        <p>Cargando usuarios...</p>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={styles.tabla}>
            <thead>
              <tr>
                <th style={styles.th}>ID</th>
                <th style={styles.th}>Usuario</th>
                <th style={styles.th}>Correo</th>
                <th style={styles.th}>Rol</th>
                <th style={styles.th}>Estado</th>
                <th style={styles.th}>Seguridad</th>
                <th style={styles.th}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {usuariosFiltrados.map((u) => (
                <tr key={u.id_usuario} style={styles.tr}>
                  <td style={styles.td}>{u.id_usuario}</td>
                  <td style={styles.td}><strong>{u.nombre_usuario}</strong></td>
                  <td style={styles.td}>{u.email}</td>
                  <td style={styles.td}>{u.rol}</td>
                  <td style={styles.td}>
                    <span style={u.activo ? styles.badgeVerde : styles.badgeGris}>
                      {u.activo ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                  <td style={styles.td}>
                    {u.bloqueado ? (
                      <span style={styles.badgeRojo}>Bloqueado ({u.intentos_fallidos} fallos)</span>
                    ) : (
                      <span>Normal ({u.intentos_fallidos} fallos)</span>
                    )}
                  </td>
                  <td style={styles.td}>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button onClick={() => toggleActivo(u)} style={styles.btnSecundario}>
                        {u.activo ? 'Inactivar' : 'Activar'}
                      </button>
                      {u.bloqueado === 1 && (
                        <button onClick={() => desbloquearUsuario(u)} style={styles.btnPrimario}>
                          Desbloquear
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {usuariosFiltrados.length === 0 && (
                <tr>
                  <td colSpan="7" style={{ ...styles.td, textAlign: 'center', color: '#6b6258' }}>
                    No se encontraron usuarios con esos filtros.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

const styles = {
  contenedor: { maxWidth: '1100px', margin: '0 auto', padding: '1.5rem' },
  barraSuperior: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1.25rem',
    flexWrap: 'wrap',
    gap: '1rem',
  },
  linkVolver: { color: '#8B6F4E', fontWeight: 600, textDecoration: 'none' },
  avisoDemo: {
    backgroundColor: '#fef3c7',
    color: '#92400e',
    padding: '0.75rem 1rem',
    borderRadius: '8px',
    marginBottom: '1rem',
    fontSize: '0.9rem',
  },
  filtros: { display: 'flex', gap: '0.75rem', marginBottom: '1rem', flexWrap: 'wrap' },
  inputBusqueda: { flex: 1, minWidth: '220px', padding: '0.6rem', borderRadius: '8px', border: '1px solid #d4ccc2' },
  select: { padding: '0.6rem', borderRadius: '8px', border: '1px solid #d4ccc2' },
  tabla: { width: '100%', borderCollapse: 'collapse', backgroundColor: '#fff' },
  th: { textAlign: 'left', padding: '0.75rem', borderBottom: '2px solid #e5e0d8', backgroundColor: '#faf8f5' },
  tr: { borderBottom: '1px solid #eeeae4' },
  td: { padding: '0.75rem', fontSize: '0.92rem' },
  badgeVerde: { backgroundColor: '#dcfce7', color: '#166534', padding: '0.2rem 0.6rem', borderRadius: '999px', fontSize: '0.8rem' },
  badgeGris: { backgroundColor: '#e5e7eb', color: '#374151', padding: '0.2rem 0.6rem', borderRadius: '999px', fontSize: '0.8rem' },
  badgeRojo: { backgroundColor: '#fee2e2', color: '#991b1b', padding: '0.2rem 0.6rem', borderRadius: '999px', fontSize: '0.8rem' },
  btnPrimario: { padding: '0.4rem 0.7rem', backgroundColor: '#8B6F4E', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' },
  btnSecundario: { padding: '0.4rem 0.7rem', backgroundColor: '#f3f0eb', color: '#2b241d', border: '1px solid #d4ccc2', borderRadius: '6px', cursor: 'pointer' },
};