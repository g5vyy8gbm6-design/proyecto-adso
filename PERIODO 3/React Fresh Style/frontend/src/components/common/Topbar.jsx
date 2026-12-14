//importamos el context
import { useAuth } from '../../context2/AuthContext';

/**
 * Barra superior de los paneles internos basada en Bootstrap para Fresh Style.
 * Muestra el título o sección actual de la vista ("titulo"), el botón opcional para
 * desplegar el menú lateral en pantallas pequeñas, los datos del usuario autenticado
 * ("nombre_usuario" y "rol") desde AuthContext y el botón para cerrar sesión.
 */

//da la barra superior pensada para el panel interno, conectando con el
// contexto global de autenticacion
function Topbar({ titulo = 'Panel Fresh Style', onToggleSidebar, onCerrarSesion }) {
  const { usuario } = useAuth();
  const rol = usuario?.rol || 'invitado';

  //crea el contenedor superior del menu en forma de 3 rayas horizontales (☰)
  return (
    <header className="app-topbar">
      <div className="d-flex align-items-center gap-2">
        {onToggleSidebar && (
          <button
            type="button"
            className="menu-toggle"
            onClick={onToggleSidebar}
            aria-label="Abrir menú lateral"
          >
            ☰
          </button>
        )}

        <span className="topbar-title">
          {titulo}
        </span>
      </div>

      <div className="topbar-account">
        {usuario ? (
          <>
            <span className="topbar-user-badge" aria-hidden="true">
              {(usuario.nombre_usuario || usuario.email || 'U').charAt(0).toUpperCase()}
            </span>
            <div className="topbar-user">
              <div className="topbar-user-name">
                {usuario.nombre_usuario || usuario.email}
              </div>
              <span className="topbar-role">
                {rol}
              </span>
            </div>

            <button
              type="button"
              className="nav-action nav-action-muted"
              onClick={onCerrarSesion}
            >
              Cerrar sesión
            </button>
          </>
        ) : (
          <span className="topbar-role">Sin sesión activa</span>
        )}
      </div>
    </header>
  );
}

//exportamos
export default Topbar;
