import { useEffect, useState } from 'react';
import { authService } from '../api/authService';

export default function ProfesionalesPendientesPage() {
  const [profesionales, setProfesionales] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [actualizando, setActualizando] = useState(null);

  useEffect(() => {
    let mounted = true;
    authService.obtenerProfesionalesPendientes()
      .then((respuesta) => {
        if (mounted) setProfesionales(respuesta.profesionales || []);
      })
      .catch((err) => {
        if (mounted) setError(err.message || 'No se pudieron cargar las solicitudes.');
      })
      .finally(() => {
        if (mounted) setCargando(false);
      });

    return () => { mounted = false; };
  }, []);

  async function aprobar(idEmpleado) {
    setError('');
    setMensaje('');
    setActualizando(idEmpleado);
    try {
      const respuesta = await authService.actualizarEstadoProfesional(idEmpleado, 'aprobado');
      setMensaje(respuesta.mensaje || 'Solicitud aprobada.');
      setProfesionales((actuales) => actuales.filter((item) => item.id_empleado !== idEmpleado));
    } catch (err) {
      setError(err.message || 'No se pudo aprobar la solicitud.');
    } finally {
      setActualizando(null);
    }
  }

  return (
    <section className="dashboard-page">
      <header className="page-heading">
        <span className="eyebrow">GESTIÓN DEL EQUIPO</span>
        <h1>Solicitudes profesionales</h1>
        <p>Aprueba a los profesionales que se unirán a tu establecimiento.</p>
      </header>

      {error && <div className="notice notice-error" role="alert">{error}</div>}
      {mensaje && <div className="notice notice-success" role="status">{mensaje}</div>}

      {cargando ? (
        <div className="empty-state"><span className="spinner-border spinner-border-sm" /> Cargando solicitudes...</div>
      ) : profesionales.length === 0 ? (
        <div className="empty-state">
          <span className="empty-state-icon"><i className="bi bi-person-check" /></span>
          <h2>Todo al día</h2>
          <p>No tienes solicitudes profesionales pendientes.</p>
        </div>
      ) : (
        <div className="professional-list">
          {profesionales.map((profesional) => (
            <article className="professional-request" key={profesional.id_empleado}>
              <span className="request-avatar">
                {profesional.nom_empleado.charAt(0).toUpperCase()}
              </span>
              <div className="request-details">
                <h2>{profesional.nom_empleado} {profesional.ape_empleado}</h2>
                <p>{profesional.ser_emp} · {profesional.nom_est}</p>
                <span>{profesional.cor_emp} · {profesional.tel_emp}</span>
              </div>
              <button
                className="button button-primary"
                type="button"
                onClick={() => aprobar(profesional.id_empleado)}
                disabled={actualizando !== null}
              >
                {actualizando === profesional.id_empleado ? 'Aprobando...' : 'Aprobar'}
              </button>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
