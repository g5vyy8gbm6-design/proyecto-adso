/*
 * Renderiza el menú de secciones según el rol activo ("cliente", "empleado" o "admin")
 * y la ruta actual ("rutaActiva"), permitiendo cambiar de vista dentro de la aplicación
 * y resaltar la opción seleccionada sin incluir carrito de compras.
 */

//definen el inicio del componente de la barra laretal de navegacion
function Sidebar({ rol = 'cliente', rutaActiva = '/', onNavigate }) {
  const rolNormalizado = String(rol || 'cliente').toLowerCase();

//define exactamente qué enlaces debe mostrar la barra lateral según el 
// tipo de usuario que esté conectado.
const menusPorRol = {
    cliente: [
      { ruta: '/', etiqueta: 'Inicio' },
      { ruta: '/explorar', etiqueta: 'Establecimientos' },
      { ruta: '/agendar', etiqueta: 'Agendar cita' },
      { ruta: '/mis-reservas', etiqueta: 'Mis reservas' },
    ],
    empleado: [
      { ruta: '/agenda', etiqueta: 'Mi agenda' },
      { ruta: '/mis-horarios', etiqueta: 'Mis horarios' },
      { ruta: '/mis-servicios', etiqueta: 'Mis servicios' },
    ],
    admin: [
      { ruta: '/admin', etiqueta: 'Resumen negocio' },
      { ruta: '/admin/establecimientos', etiqueta: 'Establecimientos' },
      { ruta: '/admin/empleados', etiqueta: 'Empleados y horarios' },
      { ruta: '/admin/servicios', etiqueta: 'Servicios' },
      { ruta: '/admin/reservas', etiqueta: 'Reservas' },
      { ruta: '/admin/usuarios', etiqueta: 'Usuarios' },
    ],
  };

 // prepara la función para navegar al hacer clic en cualquiera de ellos.
 const opciones = menusPorRol[rolNormalizado] || menusPorRol.cliente;

  const manejarClic = (e, ruta) => {
    e.preventDefault();
    onNavigate?.(ruta);
  };

  //dibuja visualmente la barra lateral usando Bootstrap y recorre la lista
  //  opciones para crear cada botón del menú
  return (
    <aside className="bg-light border-end p-3 h-100" style={{ minWidth: '220px' }}>
      <div className="mb-3 pb-2 border-bottom">
        <span className="text-uppercase fw-bold small" style={{ color: '#8B6F4E' }}>
          Fresh Style · {rolNormalizado}
        </span>
      </div>

      <ul className="nav nav-pills flex-column gap-1">
        {opciones.map((item) => {
          const activa = rutaActiva === item.ruta;
          return (
            <li className="nav-item" key={item.ruta}>
              <a
                href={`#${item.ruta}`}
                onClick={(e) => manejarClic(e, item.ruta)}
                className={`nav-link ${activa ? 'active text-white' : 'text-dark'}`}
                style={activa ? { backgroundColor: '#8B6F4E' } : undefined}
              >
                {item.etiqueta}
              </a>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}

//exportamos
export default Sidebar;