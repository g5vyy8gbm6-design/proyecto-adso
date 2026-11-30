/**Barra de navegacion principal basada em Bootstrap para fresh Style.
 * Gestiona la identidad de marca, los enlaces de navegacion segun el rol del usuario 
* ("cliente", "empleado" o "administrador") sin incluir carrito de compras y las acciones de 
* sesion (registrarse, iniciar sesion o cerrar sesion) adaptandose a pantallas moviles 
* y de escritorio
 */

//define el encabezado de la barra de navegación (Navbar) en React y prepara las herramientas
//que necesita para funcionar:
function Navbar({
    usuario = null,
    onNavigate,
    onAbrirLogin,
    onAbrirRegistro,    
    onCerrarSesion,
}) 
//prepara el rol del usuario y una función auxiliar para navegar sin recargar la página
{
    const rol = (usuario?.rol || '').toLowerCase();

    const irA = (e, ruta) => { //definir una función de navegación
        e.preventDefault();
        onNavigate.(ruta);
    };

    //diseña la barra de navegación y crear el logotipo o título principal que lleva al inicio.
    return(
        <nav className="navbar navbar-expand-lg navbar-light bg-light border-bottom sticky top">
            < className="conainer">
                <a
                className="navbar-brand fw-bold"
                   href="#inicio"
            onClick={(e) => irA(e, '/')}
             style={{ color: '#8B6F4E' }}
        >
          FRESH STYLE
        </a> 

        //crea el boton de menu el cual se veria de esta forma(☰)
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#freshStyleNavbar"
          aria-controls="freshStyleNavbar"
          aria-expanded="false"
          aria-label="Alternar navegación"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        //define el contenedor de despliegue del menu y añade el dentro del despliegue establecimientos
        //cliente, agendar reservas, empleados, admin negocio y el panel de negocio 
                 <div className="collapse navbar-collapse" id="freshStyleNavbar">
                    <ul className="navbar-nav me-auto mb-2 mb-lg-0">
                    <li className="nav-item">
                 <a className="nav-link" href="#explorar" onClick={(e) => irA(e, '/explorar')}>
                Establecimientos
                </a>
                </li>

               {rol === 'cliente' && (
              <>
                <li className="nav-item">
                  <a className="nav-link" href="#agendar" onClick={(e) => irA(e, '/agendar')}>
                    Agendar cita
                  </a>
                </li>
                <li className="nav-item">
                  <a className="nav-link" href="#mis-reservas" onClick={(e) => irA(e, '/mis-reservas')}>
                    Mis reservas
                  </a>
                </li>
              </>
            )}

            {rol === 'empleado' && (
              <li className="nav-item">
                <a className="nav-link" href="#agenda" onClick={(e) => irA(e, '/agenda')}>
                  Mi agenda
                </a>
              </li>
            )}

            {rol === 'admin' && (
              <li className="nav-item">
                <a className="nav-link" href="#panel-admin" onClick={(e) => irA(e, '/admin')}>
                  Panel negocio
                </a>
              </li>
            )}
          </ul> 

          //muesta los botones para visitantes (iniciar sesion, y Registrarse)
          <div className="d-flex align-items-center gap-2">
            {usuario ? (
              <>
                <span className="text-muted small">
                  {usuario.nombre_usuario || usuario.email}
                </span>
                <button
                  type="button"
                  className="btn btn-outline-secondary btn-sm"
                  onClick={onCerrarSesion}
                >
                  Cerrar sesión
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className="btn btn-outline-dark btn-sm"
                  onClick={onAbrirLogin}
                >
                  Iniciar sesión
                </button>
                <button
                  type="button"
                  className="btn btn-sm text-white"
                  style={{ backgroundColor: '#8B6F4E' }}
                  onClick={onAbrirRegistro}
                >
                  Registrarse
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
