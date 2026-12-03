
import { Navigate, Route, Routes } from 'react-router-dom';
// Importa los componentes de React Router:
//
// Navigate: permite redireccionar al usuario a otra ruta.
// Route: permite definir una ruta específica de la aplicación.
// Routes: agrupa todas las rutas que tendrá la aplicación.

import ProtectedRoute from './ProtectedRoute';
// Importa el componente ProtectedRoute, que se encarga
// de proteger las rutas y verificar si el usuario tiene
// una sesión iniciada y los permisos necesarios según su rol.

/**
 * Componente AppRoutes:
 *
 * Se encarga de organizar y administrar todas las rutas
 * de navegación de la aplicación Fresh Style.
 *
 * Divide las rutas en:
 * 1. Rutas principales o públicas.
 * 2. Rutas protegidas para clientes.
 * 3. Rutas protegidas para empleados y profesionales.
 * 4. Rutas protegidas para administradores.
 *
 * También controla qué página se muestra cuando el usuario
 * intenta ingresar a una ruta que no existe.
 */

function AppRoutes({

  // Recibe el componente correspondiente a la página de inicio.
  // Si no se proporciona, su valor será null.
  vistaInicio = null,

  // Recibe el componente correspondiente a la página de reservas.
  // Si no se proporciona, su valor será null.
  vistaReservas = null,

  // Recibe el componente correspondiente al panel de empleados
  // y profesionales.
  // Si no se proporciona, su valor será null.
  vistaStaff = null,

  // Recibe el componente correspondiente al panel administrativo.
  // Si no se proporciona, su valor será null.
  vistaAdmin = null,

}) {

  // ELEMENTO ALTERNATIVO (FALLBACK):
  // Crea una vista provisional que se mostrará cuando
  // no se haya conectado el componente real de una página.
  const fallbackElemento = (

    // Contenedor principal que utiliza clases de Bootstrap
    // para agregar espaciado, bordes y esquinas redondeadas.
    <div
      className="p-4 rounded-3 border"
      style={{ backgroundColor: '#FFFBF7' }}
    >

      {/* Título de la vista provisional */}
      <h4 className="fw-bold mb-1" style={{ color: '#6E5335' }}>
        Vista de Fresh Style conectada
      </h4>

      {/* Mensaje que indica dónde conectar el componente real */}
      <p className="text-muted mb-0 small">
        Conecta aquí el componente correspondiente desde <code>src/pages/</code>.
      </p>

    </div>
  );

  // RETORNO DE LAS RUTAS:
  // Routes agrupa todas las rutas disponibles
  // para permitir la navegación dentro de Fresh Style.
  return (
    <Routes>

      {/* =========================================
          RUTAS PRINCIPALES / CLIENTE
          ========================================= */}

      {/* 
        Ruta principal de la aplicación.
        Cuando el usuario ingresa a "/", se muestra
        la página de inicio si está conectada.
        Si no, se muestra la vista provisional.
      */}
      <Route
        path="/"
        element={vistaInicio || fallbackElemento}
      />

      {/*
        Ruta de establecimientos.
        Permite ingresar a la sección donde se muestran
        los establecimientos disponibles.
        Utiliza vistaInicio como componente provisional.
      */}
      <Route
        path="/establecimientos"
        element={vistaInicio || fallbackElemento}
      />

      {/*
        Ruta de mis reservas.
        Está protegida mediante ProtectedRoute.

        Solamente pueden acceder los usuarios cuyos roles sean:
        - cliente
        - empleado
        - profesional
        - admin

        Si el usuario no tiene sesión o su rol no está autorizado,
        ProtectedRoute lo redirige a la página principal.
      */}
      <Route
        path="/mis-reservas"
        element={

          // Componente encargado de verificar los permisos.
          <ProtectedRoute
            rolesPermitidos={[
              'cliente',
              'empleado',
              'profesional',
              'admin'
            ]}
          >

            {/* Si la vista de reservas existe, se muestra.
                De lo contrario, se muestra la vista provisional. */}
            {vistaReservas || fallbackElemento}

          </ProtectedRoute>
        }
      />

      {/* =========================================
          RUTA PROTEGIDA PARA PERSONAL / PROFESIONALES
          ========================================= */}

      {/*
        Ruta del panel de empleados y profesionales.

        Su dirección es "/staff-dashboard".

        Solamente pueden ingresar los usuarios con los roles:
        - empleado
        - profesional
        - admin

        ProtectedRoute comprueba que el usuario tenga
        los permisos correspondientes antes de mostrar el panel.
      */}
      <Route
        path="/staff-dashboard"
        element={

          <ProtectedRoute
            rolesPermitidos={[
              'empleado',
              'profesional',
              'admin'
            ]}
          >

            {/* Muestra el panel del personal si está conectado.
                Si no existe, muestra la vista provisional. */}
            {vistaStaff || fallbackElemento}

          </ProtectedRoute>
        }
      />

      {/* =========================================
          RUTA PROTEGIDA PARA ADMINISTRACIÓN / NEGOCIO
          ========================================= */}

      {/*
        Ruta del panel administrativo.

        Su dirección es "/admin".

        Solamente pueden ingresar los usuarios con los roles:
        - admin
        - establecimiento

        ProtectedRoute verifica el rol antes de permitir
        el acceso al panel administrativo.
      */}
      <Route
        path="/admin"
        element={

          <ProtectedRoute
            rolesPermitidos={[
              'admin',
              'establecimiento'
            ]}
          >

            {/* Muestra el panel administrativo si está conectado.
                Si no, muestra la vista provisional. */}
            {vistaAdmin || fallbackElemento}

          </ProtectedRoute>
        }
      />

      {/* =========================================
          REDIRECCIÓN POR DEFECTO
          ========================================= */}

      {/*
        Esta ruta utiliza "*" para capturar cualquier dirección
        que no coincida con las rutas definidas anteriormente.

        Si el usuario escribe una dirección inexistente,
        será enviado automáticamente a la página principal.
        
        replace evita guardar la ruta inexistente
        como una entrada adicional en el historial.
      */}
      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />

    </Routes>
  );
}

// Exporta AppRoutes para que pueda ser importado
// y utilizado desde otros archivos de la aplicación.
export default AppRoutes;
