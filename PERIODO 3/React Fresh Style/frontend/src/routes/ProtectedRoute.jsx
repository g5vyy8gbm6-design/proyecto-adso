
import { Navigate } from 'react-router-dom';
// Importa Navigate de React Router para redireccionar al usuario
// a otra ruta cuando no tenga permiso de acceder.

import { useAuth } from '../context2/AuthContext';
// Importa el hook useAuth, que permite acceder a la información
// de autenticación del usuario, como su sesión y su rol.

/**
 * Componente ProtectedRoute:
 *
 * Funciona como un guardián de rutas protegidas en Fresh Style.
 *
 * Se encarga de verificar:
 * 1. Si el usuario ha iniciado sesión.
 * 2. Si el rol del usuario tiene permiso para acceder a la ruta.
 * 3. Si no cumple los requisitos, lo redirige a otra página.
 *
 * También permite considerar equivalentes los roles
 * "profesional" y "empleado".
 */
function ProtectedRoute({
  children,             // Contenido o componente que se mostrará si tiene acceso.
  rolesPermitidos = [], // Lista de roles autorizados para entrar a la ruta.
  redirigirA = '/',     // Ruta a la que se enviará al usuario si no tiene acceso.
}) {

  // Obtiene el usuario actualmente autenticado desde AuthContext.
  const { usuario } = useAuth();

  // PRIMERA VALIDACIÓN:
  // Comprueba si existe un usuario con una sesión iniciada.
  // Si usuario no existe (es null, undefined, etc.),
  // significa que no ha iniciado sesión.
  if (!usuario) {

    // Redirige al usuario a la ruta indicada en redirigirA.
    // replace evita que la ruta protegida quede guardada
    // como una entrada adicional en el historial del navegador.
    return <Navigate to={redirigirA} replace />;
  }

  // SEGUNDA VALIDACIÓN:
  // Comprueba si se especificaron roles permitidos.
  // Si el arreglo está vacío, no se realiza una validación de rol.
  if (rolesPermitidos.length > 0) {

    // Obtiene el rol del usuario, lo convierte a texto
    // y lo pasa a minúsculas para evitar problemas
    // entre valores como "Empleado" y "empleado".
    const rolActual = String(usuario.rol || '').toLowerCase();

    // Recorre los roles permitidos y convierte cada uno
    // a minúsculas para comparar todos los roles
    // utilizando el mismo formato.
    const rolesNormalizados = rolesPermitidos.map(
      (r) => String(r).toLowerCase()
    );

    // TERCERA VALIDACIÓN:
    // Comprueba si el rol actual es "profesional" o "empleado"
    // y si alguno de esos dos roles está autorizado.
    //
    // Esto permite que ambos roles sean considerados equivalentes.
    const equivaleAEmpleado =
      (rolActual === 'profesional' || rolActual === 'empleado') &&
      (rolesNormalizados.includes('empleado') ||
       rolesNormalizados.includes('profesional'));

    // Comprueba si el rol del usuario está directamente
    // incluido en la lista de roles permitidos.
    //
    // También tiene en cuenta la equivalencia entre
    // "profesional" y "empleado".
    const tieneAcceso =
      rolesNormalizados.includes(rolActual) || equivaleAEmpleado;

    // CUARTA VALIDACIÓN:
    // Si el usuario no tiene un rol autorizado,
    // se le redirige a la ruta indicada en redirigirA.
    if (!tieneAcceso) {
      return <Navigate to={redirigirA} replace />;
    }
  }

  // Si el usuario inició sesión y cumple con los permisos
  // necesarios, se muestra el contenido de la ruta protegida.
  return children;
}

// Exporta el componente para que pueda utilizarse
// en otras partes de la aplicación.
export default ProtectedRoute;
