import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context2/AuthContext';

function Navbar() {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();

  const cerrarSesion = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar navbar-expand-lg site-navbar">
      <div className="container">
        <Link className="brand-lockup" to={usuario ? '/dashboard' : '/'}>
          <span className="brand-mark"><i className="bi bi-stars" /></span>
          <span>fresh<span className="brand-accent">style</span></span>
        </Link>
        <div className="d-flex align-items-center gap-2">
          {usuario ? (
            <>
              <Link className="nav-action" to="/dashboard">
                Mi panel
              </Link>
              <button type="button" className="nav-action nav-action-muted" onClick={cerrarSesion}>
                Cerrar sesión
              </button>
            </>
          ) : (
            <>
              <Link className="nav-action" to="/login">Iniciar sesión</Link>
              <Link className="button button-primary button-small" to="/registro">Crear cuenta</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
