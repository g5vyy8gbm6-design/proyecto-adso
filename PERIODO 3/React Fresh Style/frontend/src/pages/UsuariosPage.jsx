/**
 * Modulo administrativo para consultar y gestionar los usuarios registrados en Fresh Style
* Cargar el listado de usuarios dese la API REST  
* Filtrar usuarios por nombre, correo o rol
* Activar/inactivar cuentas y desbloquear usuarios bloqueados por intentos fallidos
*/
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axiosClient from '../api/axiosClient';

export default function UsuariosPage() {
  const [usuarios, setUsuarios] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [filtroRol, setFiltroRol] = useState('TODOS');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const cargarUsuarios = async () => {
      try {
        setCargando(true);
        setError('');
        const data = await axiosClient.get('/usuarios');
        setUsuarios(Array.isArray(data) ? data : data.usuarios || []);
      } catch (err) {
        setUsuarios([]);
        setError(err.message || 'No se pudieron cargar los usuarios.');
      } finally {
        setCargando(false);
      }
    };

    cargarUsuarios();
  }, []);

  const toggleActivo = async (user) => {
    const nuevoEstado = user.activo ? 0 : 1;
    try {
      await axiosClient.patch(`/usuarios/${user.id_usuario}/estado`, { activo: nuevoEstado });
      setUsuarios((prev) =>
        prev.map((u) => (u.id_usuario === user.id_usuario ? { ...u, activo: nuevoEstado } : u))
      );
    } catch (err) {
      alert(err.message || 'Error al actualizar el estado del usuario.');
    }
  };

  const desbloquearUsuario = async (user) => {
    try {
      await axiosClient.patch(`/usuarios/${user.id_usuario}/desbloquear`);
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
    <section className="users-page">
      <header className="users-page-heading">
        <div>
          <span className="eyebrow">ADMINISTRACIÓN</span>
          <h1>Gestión de usuarios</h1>
          <p>
            Control de cuentas, roles, estado activo y bloqueos de seguridad
          </p>
        </div>
        <div className="users-page-summary">
          <span className="users-page-summary-icon"><i className="bi bi-people" aria-hidden="true" /></span>
          <span><strong>{usuarios.length}</strong> {usuarios.length === 1 ? 'cuenta' : 'cuentas'}</span>
        </div>
      </header>

      <div className="users-page-toolbar">
        <div className="users-page-toolbar-copy">
          <h2>Directorio de usuarios</h2>
          <p>Busca una cuenta o filtra por tipo de perfil.</p>
        </div>
        <Link to="/dashboard" className="button button-soft users-back-link">
          <i className="bi bi-arrow-left" aria-hidden="true" />
          Volver al panel
        </Link>
      </div>

      {error && (
        <div className="notice notice-error" role="alert">{error}</div>
      )}

      <div className="users-page-controls">
        <label className="users-search">
          <i className="bi bi-search" aria-hidden="true" />
          <input
            type="search"
            placeholder="Buscar por usuario o correo..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            aria-label="Buscar usuarios"
          />
        </label>

        <select
          className="users-role-filter"
          value={filtroRol}
          onChange={(e) => setFiltroRol(e.target.value)}
          aria-label="Filtrar por rol"
        >
          <option value="TODOS">Todos los roles</option>
          <option value="SUPERADMIN">Superadmin</option>
          <option value="ESTABLECIMIENTO">Establecimiento</option>
          <option value="PROFESIONAL">Profesional</option>
          <option value="CLIENTE">Cliente</option>
        </select>
      </div>

      {cargando ? (
        <div className="empty-state"><span className="spinner-border spinner-border-sm" /> Cargando usuarios...</div>
      ) : (
        <div className="users-table-wrap">
          <table className="users-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Usuario</th>
                <th>Correo</th>
                <th>Rol</th>
                <th>Estado</th>
                <th>Seguridad</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {usuariosFiltrados.map((u) => (
                <tr key={u.id_usuario}>
                  <td className="users-id-cell">{u.id_usuario}</td>
                  <td><strong className="users-name">{u.nombre_usuario}</strong></td>
                  <td className="users-email">{u.email}</td>
                  <td><span className="users-role">{u.rol}</span></td>
                  <td>
                    <span className={`users-status ${u.activo ? 'is-active' : 'is-inactive'}`}>
                      {u.activo ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                  <td>
                    {u.bloqueado ? (
                      <span className="users-security is-blocked">
                        <i className="bi bi-shield-exclamation" aria-hidden="true" />
                        Bloqueado · {u.intentos_fallidos} fallos
                      </span>
                    ) : (
                      <span className="users-security">
                        <i className="bi bi-shield-check" aria-hidden="true" />
                        Normal · {u.intentos_fallidos} fallos
                      </span>
                    )}
                  </td>
                  <td>
                    <div className="users-row-actions">
                      <button
                        type="button"
                        className="users-action-button"
                        onClick={() => toggleActivo(u)}
                      >
                        {u.activo ? 'Inactivar' : 'Activar'}
                      </button>
                      {u.bloqueado === 1 && (
                        <button
                          type="button"
                          className="users-action-button is-primary"
                          onClick={() => desbloquearUsuario(u)}
                        >
                          Desbloquear
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {usuariosFiltrados.length === 0 && (
                <tr>
                  <td className="users-empty-row" colSpan="7">
                    <i className="bi bi-person-search" aria-hidden="true" />
                    <span>No se encontraron usuarios con esos filtros.</span>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}