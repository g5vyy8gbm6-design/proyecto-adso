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
    <nav className="navbar navbar-expand-lg bg-white border-bottom">
      <div className="container">
        <Link className="navbar-brand fw-bold" to={usuario ? '/dashboard' : '/login'} style={{ color: '#8B6F4E' }}>
          FRESH STYLE
        </Link>
        <div className="d-flex align-items-center gap-2">
          {usuario ? (
            <>
              <Link className="btn btn-outline-secondary btn-sm" to="/dashboard">
                Panel
              </Link>
              {usuario.rol === 'admin' && (
                <Link className="btn btn-outline-secondary btn-sm" to="/usuarios">
                  Usuarios
                </Link>
              )}
              <span className="text-muted small d-none d-md-inline">
                {usuario.nombre_usuario || usuario.email}
              </span>
              <button type="button" className="btn btn-outline-danger btn-sm" onClick={cerrarSesion}>
                Cerrar sesión
              </button>
            </>
          ) : (
            <Link className="btn btn-outline-dark btn-sm" to="/login">
              Iniciar sesión
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
