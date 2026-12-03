//importa el componente del Navbar 
import Navbar from '../components/common/Navbar';


/**
 * Layout principal basado en Bootstrap para Fresh Style.
 * Renderiza la barra de navegación superior ("Navbar") y envuelve el contenido
 * de cada página ("children") en un contenedor fluido con fondo cálido de marca.
 */
function MainLayout({ children }) {

    //Define la estructura visual general de la aplicación
    return (
    <div
      className="min-vh-100 d-flex flex-column"
      style={{ backgroundColor: '#FFFBF7' }}
    >
      <Navbar />

      <main className="flex-grow-1 py-4">
        <div className="container">{children}</div>
      </main>
    </div>
  );
}

//exportamos
export default MainLayout;