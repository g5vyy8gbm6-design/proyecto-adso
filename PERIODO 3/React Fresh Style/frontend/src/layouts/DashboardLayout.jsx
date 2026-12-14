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
    <div className="app-shell">
      <Topbar
        titulo={tituloPanel}
        onToggleSidebar={alternarSidebar}
        onCerrarSesion={cerrarSesion}
      />

      <div className="app-body">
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
            className="sidebar-backdrop"
            onClick={cerrarSidebar}
          />
        )}

        <main className="dashboard-main">
          <div className="dashboard-content">{children}</div>
        </main>
      </div>
    </div>
  );
}

//exportamos 
export default DashboardLayout;
