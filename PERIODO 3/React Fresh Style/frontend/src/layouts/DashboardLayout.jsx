import { useState } from 'react';
import Sidebar from '../components/common/Sidebar';
import Topbar from '../components/common/Topbar';

/**
 * Layout de panel basado en Bootstrap para Fresh Style.
 * Combina "Topbar" y "Sidebar" (con soporte para abrir/cerrar menú lateral en pantallas
 * pequeñas) y renderiza las vistas de operación o administración dentro de "children".
 */
function DashboardLayout({ children, tituloPanel = 'Panel Fresh Style' }) {
  const [sidebarAbierto, setSidebarAbierto] = useState(false);

  const alternarSidebar = () => setSidebarAbierto((prev) => !prev);
  const cerrarSidebar = () => setSidebarAbierto(false);

//Organiza la interfaz con una barra superior, 
// un menú lateral, una capa oscura para móviles
//  y el contenido principal de cada página
return (
    <div
      className="min-vh-100 d-flex flex-column"
      style={{ backgroundColor: '#FFFBF7' }}
    >
    <Topbar
        titulo={tituloPanel}
        onToggleSidebar={alternarSidebar}
      />

      <div className="d-flex flex-grow-1 position-relative">
        <Sidebar
          abierto={sidebarAbierto}
          onCerrar={cerrarSidebar}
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
