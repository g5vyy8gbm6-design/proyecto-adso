import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Sidebar from '../components/common/Sidebar';
import Topbar from '../components/common/Topbar';
import { useAuth } from '../context2/AuthContext';

/**
 * Layout de panel basado en Bootstrap para Fresh Style.
 * Combina "Topbar" y "Sidebar" (con soporte para abrir/cerrar menú lateral en pantallas
 * pequeñas) y renderiza las vistas de operación o administración dentro de "children".
 */
function DashboardLayout({ children, tituloPanel = 'Panel Fresh Style' }) {
  const [sidebarAbierto, setSidebarAbierto] = useState(false);
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const alternarSidebar = () => setSidebarAbierto((prev) => !prev);
  const cerrarSidebar = () => setSidebarAbierto(false);
  const cerrarSesion = () => {
    logout();
    navigate('/login');
  };

  return (
    <div
      className="min-vh-100 d-flex flex-column"
      style={{ backgroundColor: '#FFFBF7' }}
    >
    <Topbar
        titulo={tituloPanel}
        onToggleSidebar={alternarSidebar}
      onCerrarSesion={cerrarSesion}
      />

      <div className="d-flex flex-grow-1 position-relative">
        <Sidebar
          abierto={sidebarAbierto}
          onCerrar={cerrarSidebar}
          rol={usuario?.rol}
          rutaActiva={location.pathname}
          onNavigate={(ruta) => {
            navigate(ruta);
            cerrarSidebar();
          }}
        />

        {sidebarAbierto && (
          <div
            className="d-md-none position-fixed top-0 start-0 w-100 h-100"
            style={{ backgroundColor: 'rgba(0, 0, 0, 0.35)', zIndex: 1020 }}
            onClick={cerrarSidebar}
          />
        )}

        <main className="flex-grow-1 p-3 p-md-4">
          <div className="container-fluid">{children}</div>
        </main>
      </div>
    </div>
  );
}

//exportamos 
export default DashboardLayout;
