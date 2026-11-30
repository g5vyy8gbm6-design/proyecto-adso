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
  const auth = useAuth();
  const usuario = auth?.usuario;
  const rol = auth?.rol || 'invitado';

  const manejarCerrarSesion = () => {
    auth?.cerrarSesion?.();
    onCerrarSesion?.();
  };

  //crea el contenedor superior del menu en forma de 3 rayas horizontales (☰)
  return (
    <header className="navbar navbar-light bg-white border-bottom px-3 py-2 sticky-top">
      <div className="d-flex align-items-center gap-2">
        {onToggleSidebar && (
          <button
            type="button"
            className="btn btn-outline-secondary btn-sm d-lg-none"
            onClick={onToggleSidebar}
            aria-label="Abrir menú lateral"
          >
            ☰
          </button>
        )}

        //crea y muestra el titulo de la seccion actual y el perfil del usuario con su rol y boton de salida
        <h1 className="h5 mb-0 fw-semibold" style={{ color: '#6E5335' }}>
          {titulo}
        </h1>
      </div>

      <div className="d-flex align-items-center gap-3">
        {usuario ? (
          <>
            <div className="text-end lh-sm">
              <div className="fw-semibold small text-dark">
                {usuario.nombre_usuario || usuario.email}
              </div>
              <span className="badge bg-light text-dark border text-uppercase">
                {rol}
              </span>
            </div>

            <button
              type="button"
              className="btn btn-outline-danger btn-sm"
              onClick={manejarCerrarSesion}
            >
              Cerrar sesión
            </button>
          </>
        ) : (
          <span className="text-muted small">Sin sesión activa</span>
        )}
      </div>
    </header>
  );
}

//exportamos
export default Topbar;
