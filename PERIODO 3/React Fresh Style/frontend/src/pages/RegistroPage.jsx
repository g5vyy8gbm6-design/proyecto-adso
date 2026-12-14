import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { authService } from '../api/authService';
import PasswordInput from '../components/common/PasswordInput';

const INITIAL_FORM = {
  nombre_usuario: '',
  nombre: '',
  apellido: '',
  telefono: '',
  tipo_documento: 'CC',
  documento: '',
  email: '',
  rol: 'cliente',
  password: '',
  confirmarPassword: '',
  servicio: '',
  id_establecimiento: '',
  nom_est: '',
  direccion: '',
  telefono_establecimiento: '',
  descripcion: '',
  id_categoria: '',
};

const TIPOS_CUENTA = [
  { value: 'cliente', icon: 'bi-person', titulo: 'Cliente', descripcion: 'Explora servicios' },
  { value: 'admin', icon: 'bi-shop', titulo: 'Negocio', descripcion: 'Administra tu local' },
  { value: 'empleado', icon: 'bi-scissors', titulo: 'Profesional', descripcion: 'Únete a un equipo' },
];

export default function RegistroPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const planSeleccionado = searchParams.get('plan') === 'pro' ? 'pro' : 'basico';
  const rolSeleccionado = ['cliente', 'admin', 'empleado'].includes(searchParams.get('rol'))
    ? searchParams.get('rol')
    : 'cliente';
  const [values, setValues] = useState({
    ...INITIAL_FORM,
    rol: rolSeleccionado,
  });
  const [categorias, setCategorias] = useState([]);
  const [establecimientos, setEstablecimientos] = useState([]);
  const [errorOpciones, setErrorOpciones] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    let mounted = true;
    authService.obtenerOpcionesRegistro()
      .then((opciones) => {
        if (!mounted) return;
        setCategorias(opciones.categorias || []);
        setEstablecimientos(opciones.establecimientos || []);
      })
      .catch((err) => {
        if (mounted) setErrorOpciones(err.message || 'No se pudieron cargar las opciones de registro.');
      });

    return () => { mounted = false; };
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((actuales) => ({ ...actuales, [name]: value }));
    setError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (values.password !== values.confirmarPassword) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    try {
      setCargando(true);
      const datosUsuario = {
        ...values,
        plan_suscripcion: values.rol === 'admin' ? planSeleccionado : 'basico',
      };
      delete datosUsuario.confirmarPassword;
      const respuesta = await authService.registrarUsuario(datosUsuario);
      navigate('/login', {
        replace: true,
        state: { mensaje: respuesta.mensaje || 'Cuenta creada correctamente. Ya puedes iniciar sesión.' },
      });
    } catch (err) {
      setError(err.message || 'No se pudo crear la cuenta. Inténtalo de nuevo.');
    } finally {
      setCargando(false);
    }
  }

  const esNegocio = values.rol === 'admin';
  const esProfesional = values.rol === 'empleado';

  return (
    <main className="auth-page auth-page-register">
      <div className="auth-glow auth-glow-one" />
      <div className="auth-glow auth-glow-two" />
      <Link className="auth-back-link" to="/">← Volver al inicio</Link>

      <section className="auth-panel auth-panel-wide">
        <Link className="brand-lockup auth-brand" to="/">
          <span className="brand-mark"><i className="bi bi-stars" /></span>
          <span>fresh<span className="brand-accent">style</span></span>
        </Link>
        <div className="auth-heading">
          <span className="eyebrow">EMPIEZA ALGO BUENO</span>
          <h1>Encuentra tu lugar en Fresh Style.</h1>
          <p>Elige cómo quieres formar parte de nuestra comunidad.</p>
        </div>

        <div className="account-type-grid" role="group" aria-label="Tipo de cuenta">
          {TIPOS_CUENTA.map((tipo) => (
            <button
              className={`account-type-card ${values.rol === tipo.value ? 'is-selected' : ''}`}
              key={tipo.value}
              type="button"
              onClick={() => setValues((actuales) => ({ ...actuales, rol: tipo.value }))}
              aria-pressed={values.rol === tipo.value}
            >
              <i className={`bi ${tipo.icon}`} aria-hidden="true" />
              <strong>{tipo.titulo}</strong>
              <span>{tipo.descripcion}</span>
            </button>
          ))}
        </div>

        {errorOpciones && (
          <div className="notice notice-error" role="alert">{errorOpciones}</div>
        )}
        {error && <div className="notice notice-error" role="alert">{error}</div>}

        <form className="auth-form register-form" onSubmit={handleSubmit}>
          <div className="form-section-title">Tus datos</div>
          <div className="form-grid">
            <div className="form-field">
              <label htmlFor="registro-nombre">Nombre</label>
              <input id="registro-nombre" name="nombre" value={values.nombre} onChange={handleChange} autoComplete="given-name" maxLength="150" required />
            </div>
            <div className="form-field">
              <label htmlFor="registro-apellido">Apellido</label>
              <input id="registro-apellido" name="apellido" value={values.apellido} onChange={handleChange} autoComplete="family-name" maxLength="150" required />
            </div>
            <div className="form-field">
              <label htmlFor="registro-usuario">Nombre de usuario</label>
              <input id="registro-usuario" name="nombre_usuario" value={values.nombre_usuario} onChange={handleChange} autoComplete="username" maxLength="50" required />
            </div>
            <div className="form-field">
              <label htmlFor="registro-email">Correo electrónico</label>
              <input id="registro-email" name="email" type="email" value={values.email} onChange={handleChange} autoComplete="email" maxLength="100" required />
            </div>
            <div className="form-field">
              <label htmlFor="registro-telefono">Teléfono</label>
              <input id="registro-telefono" name="telefono" type="tel" value={values.telefono} onChange={handleChange} autoComplete="tel" maxLength="20" required />
            </div>
            <div className="form-field">
              <label htmlFor="registro-documento">Documento</label>
              <div className="form-grid form-grid-document">
                <select id="registro-tipo-documento" name="tipo_documento" value={values.tipo_documento} onChange={handleChange} aria-label="Tipo de documento">
                  <option value="CC">CC</option>
                  <option value="CE">CE</option>
                  <option value="Pasaporte">Pasaporte</option>
                </select>
                <input id="registro-documento" name="documento" value={values.documento} onChange={handleChange} maxLength="25" required />
              </div>
            </div>
            {esProfesional && (
              <>
                <div className="form-field">
                  <label htmlFor="registro-profesion">Profesión o especialidad</label>
                  <input id="registro-profesion" name="servicio" value={values.servicio} onChange={handleChange} maxLength="100" placeholder="Ej. Barbero" required />
                </div>
                <div className="form-field">
                  <label htmlFor="registro-establecimiento">Establecimiento</label>
                  <select id="registro-establecimiento" name="id_establecimiento" value={values.id_establecimiento} onChange={handleChange} required>
                    <option value="">Selecciona un establecimiento</option>
                    {establecimientos.map((item) => (
                      <option key={item.id_establecimiento} value={item.id_establecimiento}>{item.nom_est}</option>
                    ))}
                  </select>
                  <small>El administrador debe aprobar tu solicitud antes de habilitar el panel.</small>
                </div>
              </>
            )}
          </div>

          {esNegocio && (
            <>
              <div className="form-section-title">Tu establecimiento</div>
              <div className={`register-plan-summary ${planSeleccionado === 'pro' ? 'is-pro' : ''}`}>
                <i className={`bi ${planSeleccionado === 'pro' ? 'bi-award-fill' : 'bi-heart'}`} />
                <div>
                  <strong>Plan {planSeleccionado === 'pro' ? 'Bienestar Pro' : 'Bienestar Básico'}</strong>
                  <span>
                    {planSeleccionado === 'pro'
                      ? '$89.900 COP/mes · Profesionales ilimitados'
                      : 'Gratis · Hasta 3 profesionales'}
                  </span>
                </div>
              </div>
              <div className="form-grid">
                <div className="form-field">
                  <label htmlFor="registro-negocio">Nombre del negocio</label>
                  <input id="registro-negocio" name="nom_est" value={values.nom_est} onChange={handleChange} maxLength="150" required />
                </div>
                <div className="form-field">
                  <label htmlFor="registro-categoria">Categoría</label>
                  <select id="registro-categoria" name="id_categoria" value={values.id_categoria} onChange={handleChange} required>
                    <option value="">Selecciona una categoría</option>
                    {categorias.map((item) => (
                      <option key={item.id_categoria} value={item.id_categoria}>{item.categoria}</option>
                    ))}
                  </select>
                </div>
                <div className="form-field form-field-full">
                  <label htmlFor="registro-direccion">Dirección</label>
                  <input id="registro-direccion" name="direccion" value={values.direccion} onChange={handleChange} maxLength="100" required />
                </div>
                <div className="form-field">
                  <label htmlFor="registro-telefono-negocio">Teléfono del negocio (opcional)</label>
                  <input id="registro-telefono-negocio" name="telefono_establecimiento" type="tel" value={values.telefono_establecimiento} onChange={handleChange} maxLength="20" />
                </div>
                <div className="form-field">
                  <label htmlFor="registro-descripcion">Descripción (opcional)</label>
                  <input id="registro-descripcion" name="descripcion" value={values.descripcion} onChange={handleChange} maxLength="300" />
                </div>
              </div>
            </>
          )}

          <div className="form-section-title">Crea tu contraseña</div>
          <div className="form-grid">
            <div className="form-field">
              <label htmlFor="registro-password">Contraseña</label>
              <PasswordInput
                id="registro-password"
                name="password"
                label="contraseña"
                value={values.password}
                onChange={handleChange}
                autoComplete="new-password"
                minLength="8"
                required
              />
              <small>Usa al menos 8 caracteres.</small>
            </div>
            <div className="form-field">
              <label htmlFor="registro-confirmar">Confirmar contraseña</label>
              <PasswordInput
                id="registro-confirmar"
                name="confirmarPassword"
                label="confirmación de contraseña"
                value={values.confirmarPassword}
                onChange={handleChange}
                autoComplete="new-password"
                minLength="8"
                required
              />
            </div>
          </div>

          <button className="button button-primary auth-submit" type="submit" disabled={cargando}>
            {cargando ? 'Creando cuenta...' : 'Crear cuenta'}
            {!cargando && <i className="bi bi-arrow-right" aria-hidden="true" />}
          </button>
        </form>

        <p className="auth-switch">
          ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
        </p>
      </section>
    </main>
  );
}
