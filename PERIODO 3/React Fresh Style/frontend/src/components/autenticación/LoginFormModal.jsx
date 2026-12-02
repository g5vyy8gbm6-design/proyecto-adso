import { useEffect, useState } from 'react';
import { useAuth } from '../../context2/AuthContext';

//define el estado inicial vacío para un formulario de inicio de sesión (Login) o autenticación.
const FORM_INICIAL = {
  email: '',
  password: '',
};

/**
 * Modal de inicio de sesión basado en Bootstrap para Fresh Style.
 * Permite acceder con correo y contraseña mediante pestañas para clientes/administradores
 * o personal profesional, integra "iniciarSesion" desde AuthContext y expone un enlace
 * opcional para recuperar contraseña o cambiar al formulario de registro.
 */

// gestiona el inicio de sesión en Fresh Style, permitiendo alternar entre acceso general
//  (clientes/administradores) y acceso para personal
function LoginFormModal({
  mostrar,
  onCerrar,
  onAbrirRegistro,
  onRecuperarPassword,
  onLoginExitoso,
}) {
  const { iniciarSesion } = useAuth();
  const [tipoAcceso, setTipoAcceso] = useState('general'); // 'general' | 'personal'
  const [form, setForm] = useState(FORM_INICIAL);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!mostrar) return;
    setForm(FORM_INICIAL);
    setError('');
    setTipoAcceso('general');
  }, [mostrar]);

  if (!mostrar) return null;

  const manejarCambio = (e) => {
    const { name, value } = e.target;
    setError('');
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const manejarSubmit = (e) => {
    e.preventDefault();
    const correoLimpio = form.email.trim().toLowerCase();

    if (!correoLimpio || !form.password) {
      setError('Ingresa tu correo electrónico y contraseña.');
      return;
    }

    const rolInferido =
      tipoAcceso === 'personal'
        ? 'empleado'
        : correoLimpio.includes('admin')
          ? 'admin'
          : 'cliente';

    const nombreBase = correoLimpio.split('@')[0] || 'usuario';

    const usuarioSesion = {
      id_usuario: Date.now(),
      nombre_usuario: nombreBase,
      email: correoLimpio,
      rol: rolInferido,
      tipo_acceso: tipoAcceso,
    };

    iniciarSesion?.(usuarioSesion);
    onLoginExitoso?.(usuarioSesion);
    onCerrar?.();
  };

  //dibuja la ventana principal y el encabezado del modal de inicio de sesión:
  return (
    <>
      <div className="modal-backdrop fade show"></div>

      <div className="modal fade show" style={{ display: 'block' }} tabIndex="-1">
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content" style={{ backgroundColor: '#FFFBF7' }}>
            <div className="modal-header">
              <h5 className="modal-title fw-bold" style={{ color: '#6E5335' }}>
                Iniciar sesión en Fresh Style
              </h5>
              <button type="button" className="btn-close" onClick={onCerrar}></button>
            </div>

{/*crea el selector de pestañas superiores dentro del formulario para elegir si quien
 inicia sesión es un Cliente/Admin o Personal del establecimiento.*/}

            <form onSubmit={manejarSubmit}>
              <div className="modal-body">
                <ul className="nav nav-pills nav-fill mb-3">
                  <li className="nav-item">
                    <button
                      type="button"
                      className={`nav-link ${tipoAcceso === 'general' ? 'active text-white' : 'text-dark'}`}
                      style={tipoAcceso === 'general' ? { backgroundColor: '#8B6F4E' } : undefined}
                      onClick={() => {
                        setTipoAcceso('general');
                        setError('');
                      }}
                    >
                      Cliente / Admin
                    </button>
                  </li>
                  <li className="nav-item">
                    <button
                      type="button"
                      className={`nav-link ${tipoAcceso === 'personal' ? 'active text-white' : 'text-dark'}`}
                      style={tipoAcceso === 'personal' ? { backgroundColor: '#8B6F4E' } : undefined}
                      onClick={() => {
                        setTipoAcceso('personal');
                        setError('');
                      }}
                    >
                      Personal
                    </button>
                  </li>
                </ul>
                {/*muestra los mensajes de error de inicio de sesión (si los hay)  */}
                {error && (
                  <div className="alert alert-danger py-2 small" role="alert">
                    {error}
                  </div>
                )}

                <div className="mb-3">
                  <label className="form-label">Correo electrónico</label>
                  <input
                    type="email"
                    name="email"
                    className="form-control"
                    placeholder={
                      tipoAcceso === 'personal'
                        ? 'profesional@freshstyle.com'
                        : 'correo@ejemplo.com'
                    }
                    value={form.email}
                    onChange={manejarCambio}
                    required
                  />
                </div>

                {/*Este bloque crea el campo para ingresar la Contraseña de inicio de sesión,
                 ocultando los caracteres escritos */}
                 <div className="mb-2">
                  <label className="form-label">Contraseña</label>
                  <input
                    type="password"
                    name="password"
                    className="form-control"
                    value={form.password}
                    onChange={manejarCambio}
                    required
                  />
                </div>
{/* inicia una fila horizontal flexible justo debajo del campo de contraseña para
 mostrar el botón opcional de recuperación de contraseña */}

                <div className="d-flex justify-content-between align-items-center mt-2">
                  {onRecuperarPassword ? (
                    <button
                      type="button"
                      className="btn btn-link p-0 small text-decoration-none"
                      style={{ color: '#8B6F4E' }}
                      onClick={onRecuperarPassword}
                    >
                      ¿Olvidaste tu contraseña?
                    </button>
                  ) : (
                    <span></span>
                  )}

{/*coloca el enlace opcional de "Crear cuenta" en el extremo derecho debajo de la contraseña */}
{onAbrirRegistro && tipoAcceso === 'general' && (
                    <button
                      type="button"
                      className="btn btn-link p-0 small text-decoration-none"
                      style={{ color: '#8B6F4E' }}
                      onClick={onAbrirRegistro}
                    >
                      Crear cuenta
                    </button>
                  )}
                </div>
              </div>

{/* dibujando la barra inferior con los botones Cancelar e Ingresa */}
                  <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={onCerrar}>
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="btn text-white"
                  style={{ backgroundColor: '#8B6F4E' }}
                >
                  Ingresar
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}

//exportamos 
export default LoginFormModal;
