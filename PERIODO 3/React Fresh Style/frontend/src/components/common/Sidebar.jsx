/*
 * Renderiza el menú de secciones según el rol activo ("cliente", "empleado" o "admin")
 * y la ruta actual ("rutaActiva"), permitiendo cambiar de vista dentro de la aplicación
 * y resaltar la opción seleccionada sin incluir carrito de compras.
 */

//definen el inicio del componente de la barra laretal de navegacion
function Sidebar({ abierto = false, onCerrar, rol = 'cliente', rutaActiva = '/', onNavigate }) {
  const rolNormalizado = String(rol || 'cliente').toLowerCase();

  const menusPorRol = {
    cliente: [
      { ruta: '/dashboard', etiqueta: 'Mi espacio', icono: 'bi-house' },
    ],
    empleado: [
      { ruta: '/dashboard', etiqueta: 'Mi panel', icono: 'bi-grid' },
    ],
    admin: [
      { ruta: '/dashboard', etiqueta: 'Resumen', icono: 'bi-grid' },
      { ruta: '/gestion', etiqueta: 'Gestión del negocio', icono: 'bi-shop' },
      { ruta: '/profesionales-pendientes', etiqueta: 'Solicitudes', icono: 'bi-person-check' },
    ],
  };

 // prepara la función para navegar al hacer clic en cualquiera de ellos.
 const opciones = menusPorRol[rolNormalizado] || menusPorRol.cliente;

  const manejarClic = (e, ruta) => {
    e.preventDefault();
    onNavigate?.(ruta);
  };

  return (
    <aside className={`app-sidebar ${abierto ? 'is-open' : ''}`}>
      <div className="sidebar-brand">
        <span className="brand-mark"><i className="bi bi-stars" /></span>
        <span>fresh<span className="brand-accent">style</span></span>
      </div>
      <button className="sidebar-close" type="button" onClick={onCerrar} aria-label="Cerrar menú">
        <i className="bi bi-x-lg" />
      </button>
      <span className="sidebar-caption">
        {rolNormalizado === 'admin' ? 'GESTIÓN DE TU NEGOCIO' : `ESPACIO DE ${rolNormalizado}`}
      </span>
      <ul className="sidebar-menu">
        {opciones.map((item) => {
          const activa = rutaActiva === item.ruta;
          return (
            <li key={item.ruta}>
              <button
                type="button"
                onClick={(e) => manejarClic(e, item.ruta)}
                className={`sidebar-link ${activa ? 'is-active' : ''}`}
                aria-current={activa ? 'page' : undefined}
              >
                <i className={`bi ${item.icono}`} aria-hidden="true" />
                <span>{item.etiqueta}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}

//exportamos
export default Sidebar;