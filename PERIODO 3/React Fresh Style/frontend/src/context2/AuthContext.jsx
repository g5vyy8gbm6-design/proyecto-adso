/**
 * Barra lateral de navegación basada en Bootstrap para Fresh Style.
 * Renderiza el menú de secciones según el rol activo ("cliente", "empleado" o "admin")
 * y la ruta actual ("rutaActiva"), permitiendo cambiar de vista dentro de la aplicación
 * y resaltar la opción seleccionada sin incluir carrito de compras.
 */

// Define el componente Sidebar, recibe el rol, la ruta activa y la función para navegar
function Sidebar({ rol = 'cliente', rutaActiva = '/', onNavigate }) {
  // Normaliza el rol a minúsculas para que no falle si viene "Cliente" o "ADMIN"
  const rolNormalizado = String(rol || 'cliente').toLowerCase();

  // Objeto que guarda los menús que verá cada rol
  const menusPorRol = {
    // Menú que ve el cliente
    cliente: [
      { ruta: '/', etiqueta: 'Inicio' }, // Opción para ir al inicio
      { ruta: '/explorar', etiqueta: 'Establecimientos' }, // Opción para ver establecimientos
      { ruta: '/agendar', etiqueta: 'Agendar cita' }, // Opción para agendar una cita
      { ruta: '/mis-reservas', etiqueta: 'Mis reservas' }, // Opción para ver sus reservas
    ],
    // Menú que ve el empleado
    empleado: [
      { ruta: '/agenda', etiqueta: 'Mi agenda' }, // Opción para ver su agenda de citas
      { ruta: '/mis-horarios', etiqueta: 'Mis horarios' }, // Opción para ver/editar sus horarios
      { ruta: '/mis-servicios', etiqueta: 'Mis servicios' }, // Opción para ver sus servicios
    ],
    // Menú que ve el admin
    admin: [
      { ruta: '/admin', etiqueta: 'Resumen negocio' }, // Opción para ver el resumen del negocio
      { ruta: '/admin/establecimientos', etiqueta: 'Establecimientos' }, // Opción para gestionar establecimientos
      { ruta: '/admin/empleados', etiqueta: 'Empleados y horarios' }, // Opción para gestionar empleados y horarios
      { ruta: '/admin/servicios', etiqueta: 'Servicios' }, // Opción para gestionar servicios
      { ruta: '/admin/reservas', etiqueta: 'Reservas' }, // Opción para gestionar reservas
      { ruta: '/admin/usuarios', etiqueta: 'Usuarios' }, // Opción para gestionar usuarios
    ],
  };

  // Elige el menú según el rol, si el rol no existe usa el de cliente por defecto
  const opciones = menusPorRol[rolNormalizado] || menusPorRol.cliente;

  // Función que se ejecuta al hacer clic en una opción del menú
  const manejarClic = (e, ruta) => {
    e.preventDefault(); // Evita que el navegador recargue la página al hacer clic
    onNavigate?.(ruta); // Llama a la función para cambiar de vista, si existe
  };

  // Lo que se muestra en pantalla (el HTML del sidebar)
  return (
    // Contenedor lateral: fondo claro, borde derecho, espacio interno, alto completo y ancho mínimo de 220px
    <aside className="bg-light border-end p-3 h-100" style={{ minWidth: '220px' }}>
      {/* Encabezado del sidebar con margen abajo y línea divisoria */}
      <div className="mb-3 pb-2 border-bottom">
        {/* Muestra el nombre de la app y el rol actual en mayúsculas y color café */}
        <span className="text-uppercase fw-bold small" style={{ color: '#8B6F4E' }}>
          Fresh Style · {rolNormalizado} {/* Muestra "Fresh Style · cliente" por ejemplo */}
        </span>
      </div>

      {/* Lista vertical de opciones del menú con estilo de Bootstrap */}
      <ul className="nav nav-pills flex-column gap-1">
        {/* Recorre cada opción del menú para crear un botón/enlace */}
        {opciones.map((item) => {
          // Revisa si esta opción es la que está activa actualmente
          const activa = rutaActiva === item.ruta;
          // Devuelve un elemento de lista por cada opción
          return (
            // Elemento de la lista, key única para que React lo identifique
            <li className="nav-item" key={item.ruta}>
              {/* Enlace de la opción */}
              <a
                href={#${item.ruta}} // Pone la ruta en el href, ej: #/agendar
                onClick={(e) => manejarClic(e, item.ruta)} // Al hacer clic llama a manejarClic con esa ruta
                className={nav-link ${activa ? 'active text-white' : 'text-dark'}} // Si está activa se pone blanca, si no negra
                style={activa ? { backgroundColor: '#8B6F4E' } : undefined} // Si está activa le pone fondo café, si no sin estilo
              >
                {item.etiqueta} {/* Muestra el texto de la opción, ej: "Inicio" */}
              </a>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}

// Exporta el componente para poder usarlo en otros archivos
export default Sidebar;