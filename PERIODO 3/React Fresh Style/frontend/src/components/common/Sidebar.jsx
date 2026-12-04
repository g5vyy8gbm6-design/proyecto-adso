/*
 * Renderiza el menú de secciones según el rol activo ("cliente", "empleado" o "admin")
 * y la ruta actual ("rutaActiva"), permitiendo cambiar de vista dentro de la aplicación
 * y resaltar la opción seleccionada sin incluir carrito de compras.
 */

//definen el inicio del componente de la barra laretal de navegacion
function Sidebar({ rol = 'cliente', rutaActiva = '/', onNavigate }) {
  const rolNormalizado = String(rol || 'cliente').toLowerCase();

  const menusPorRol = {
    cliente: [{ ruta: '/dashboard', etiqueta: 'Inicio' }],
    empleado: [{ ruta: '/dashboard', etiqueta: 'Inicio' }],
    admin: [
      { ruta: '/dashboard', etiqueta: 'Panel' },
      { ruta: '/gestion', etiqueta: 'Gestión del negocio' },
      { ruta: '/usuarios', etiqueta: 'Usuarios' },
    ],
  };

 // prepara la función para navegar al hacer clic en cualquiera de ellos.
 const opciones = menusPorRol[rolNormalizado] || menusPorRol.cliente;

  const manejarClic = (e, ruta) => {
    e.preventDefault();
    onNavigate?.(ruta);
  };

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