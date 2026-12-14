import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { authService } from '../api/authService';
import { reservasService } from '../api/reservasService';

const FECHA_MINIMA_RESERVA = (() => {
  const hoy = new Date();
  return [
    hoy.getFullYear(),
    String(hoy.getMonth() + 1).padStart(2, '0'),
    String(hoy.getDate()).padStart(2, '0'),
  ].join('-');
})();

export default function EstablecimientoDetallePage() {
  const { id } = useParams();
  const [establecimiento, setEstablecimiento] = useState(null);
  const [servicios, setServicios] = useState([]);
  const [idServicioReserva, setIdServicioReserva] = useState('');
  const [fechaReserva, setFechaReserva] = useState('');
  const [horasDisponibles, setHorasDisponibles] = useState([]);
  const [horaSeleccionada, setHoraSeleccionada] = useState('');
  const [cargandoDisponibilidad, setCargandoDisponibilidad] = useState(false);
  const [enviandoReserva, setEnviandoReserva] = useState(false);
  const [errorReserva, setErrorReserva] = useState('');
  const [reservaConfirmada, setReservaConfirmada] = useState('');
  const [actualizarDisponibilidad, setActualizarDisponibilidad] = useState(0);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    authService.obtenerEstablecimiento(id)
      .then((respuesta) => {
        if (!mounted) return;
        setEstablecimiento(respuesta.establecimiento);
        setServicios(respuesta.servicios || []);
      })
      .catch((err) => {
        if (mounted) setError(err.message || 'No se pudo cargar el establecimiento.');
      })
      .finally(() => {
        if (mounted) setCargando(false);
      });

    return () => { mounted = false; };
  }, [id]);

  useEffect(() => {
    if (!idServicioReserva || !fechaReserva) return undefined;

    let mounted = true;
    reservasService.obtenerDisponibilidad(idServicioReserva, fechaReserva)
      .then((respuesta) => {
        if (mounted) setHorasDisponibles(respuesta.horas_disponibles || []);
      })
      .catch((err) => {
        if (mounted) setErrorReserva(err.message || 'No se pudo consultar la disponibilidad.');
      })
      .finally(() => {
        if (mounted) setCargandoDisponibilidad(false);
      });

    return () => { mounted = false; };
  }, [idServicioReserva, fechaReserva, actualizarDisponibilidad]);

  function seleccionarServicio(servicio) {
    setIdServicioReserva(String(servicio.id_servicio));
    setHorasDisponibles([]);
    setHoraSeleccionada('');
    setCargandoDisponibilidad(Boolean(fechaReserva));
    setErrorReserva('');
    setReservaConfirmada('');
    document.getElementById('reserva-online')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  async function enviarReserva(event) {
    event.preventDefault();
    if (!idServicioReserva || !fechaReserva || !horaSeleccionada) {
      setErrorReserva('Elige un servicio, una fecha y una hora disponible.');
      return;
    }

    setEnviandoReserva(true);
    setErrorReserva('');
    setReservaConfirmada('');
    try {
      const respuesta = await reservasService.crearReserva({
        id_servicio: Number(idServicioReserva),
        fecha: fechaReserva,
        hora_inicio: horaSeleccionada,
      });
      const reserva = respuesta.reserva;
      setReservaConfirmada(
        `Solicitud #${reserva.id_reserva} enviada para el ${reserva.fecha}, de ${reserva.hora_inicio.slice(0, 5)} a ${reserva.hora_fin.slice(0, 5)}. El establecimiento debe confirmarla.`
      );
      setHorasDisponibles([]);
      setHoraSeleccionada('');
      setCargandoDisponibilidad(true);
      setActualizarDisponibilidad((actual) => actual + 1);
    } catch (err) {
      setErrorReserva(err.message || 'No se pudo completar la reserva.');
    } finally {
      setEnviandoReserva(false);
    }
  }

  if (cargando) {
    return <div className="empty-state"><span className="spinner-border spinner-border-sm" /> Cargando establecimiento...</div>;
  }

  if (error || !establecimiento) {
    return (
      <div className="empty-state">
        <span className="empty-state-icon"><i className="bi bi-exclamation-circle" /></span>
        <h2>No pudimos abrir este establecimiento</h2>
        <p>{error || 'Puede que ya no esté disponible.'}</p>
        <Link className="button button-primary" to="/dashboard">Volver a explorar</Link>
      </div>
    );
  }

  return (
    <section className="business-detail-page">
      <Link className="detail-back-link" to="/dashboard">
        <i className="bi bi-arrow-left" /> Volver a establecimientos
      </Link>
      <header className="business-detail-hero">
        <span className="business-category">{establecimiento.categoria}</span>
        {establecimiento.plan_suscripcion === 'pro' && (
          <span className="business-pro-badge"><i className="bi bi-award-fill" /> Plan Bienestar Pro</span>
        )}
        <h1>{establecimiento.nom_est}</h1>
        <p>{establecimiento.descri || 'Un espacio para tu cuidado personal.'}</p>
        <div className="business-detail-meta">
          <span><i className="bi bi-geo-alt" /> {establecimiento.direccion}</span>
          <span><i className="bi bi-telephone" /> {establecimiento.tel}</span>
        </div>
        <a className="button button-soft" href={`tel:${establecimiento.tel}`}>
          Llamar al establecimiento <i className="bi bi-telephone-outbound" />
        </a>
      </header>

      <div className="catalog-results-heading">
        <h2>Servicios disponibles</h2>
        <span>{servicios.length} {servicios.length === 1 ? 'servicio' : 'servicios'}</span>
      </div>

      {servicios.length === 0 ? (
        <div className="empty-state">
          <span className="empty-state-icon"><i className="bi bi-stars" /></span>
          <h2>Próximamente</h2>
          <p>Este establecimiento aún no tiene servicios publicados.</p>
        </div>
      ) : (
        <div className="service-card-grid">
          {servicios.map((servicio) => (
            <article className="service-card" key={servicio.id_servicio}>
              <span className="dashboard-card-icon"><i className="bi bi-stars" /></span>
              <h3>{servicio.servicio}</h3>
              <p>{servicio.ser_emp} · {servicio.nom_empleado} {servicio.ape_empleado}</p>
              <p><i className="bi bi-clock" /> Duración: {Number(servicio.duracion_min || 60)} minutos</p>
              <strong>${Number(servicio.precio).toLocaleString('es-CO')}</strong>
              <button
                className="button button-primary service-book-button"
                type="button"
                onClick={() => seleccionarServicio(servicio)}
              >
                Reservar en línea <i className="bi bi-calendar-check" />
              </button>
            </article>
          ))}
        </div>
      )}

      <section className="online-booking-panel" id="reserva-online">
        <div>
          <span className="eyebrow">RESERVA VIRTUAL</span>
          <h2>Agenda tu cita</h2>
          <p>Elige un servicio, consulta las horas laborales disponibles y envía tu solicitud.</p>
        </div>

        {reservaConfirmada && <div className="notice notice-success" role="status">{reservaConfirmada}</div>}
        {errorReserva && <div className="notice notice-error" role="alert">{errorReserva}</div>}

        <form className="online-booking-form" onSubmit={enviarReserva}>
          <label>
            Servicio
            <select
              value={idServicioReserva}
              onChange={(event) => {
                setIdServicioReserva(event.target.value);
                setHorasDisponibles([]);
                setHoraSeleccionada('');
                setCargandoDisponibilidad(Boolean(event.target.value && fechaReserva));
                setErrorReserva('');
                setReservaConfirmada('');
              }}
              required
            >
              <option value="">Selecciona un servicio</option>
              {servicios.map((servicio) => (
                <option key={servicio.id_servicio} value={servicio.id_servicio}>
                  {servicio.servicio} · {servicio.nom_empleado} {servicio.ape_empleado} · ${Number(servicio.precio).toLocaleString('es-CO')}
                </option>
              ))}
            </select>
          </label>

          <label>
            Fecha
            <input
              type="date"
              value={fechaReserva}
              min={FECHA_MINIMA_RESERVA}
              onChange={(event) => {
                setFechaReserva(event.target.value);
                setHorasDisponibles([]);
                setHoraSeleccionada('');
                setCargandoDisponibilidad(Boolean(event.target.value && idServicioReserva));
                setErrorReserva('');
                setReservaConfirmada('');
              }}
              required
            />
          </label>

          {idServicioReserva && fechaReserva && (
            <div className="booking-times">
              <span className="booking-times-label">
                Horas disponibles · cita de {Number(
                  servicios.find((servicio) => Number(servicio.id_servicio) === Number(idServicioReserva))?.duracion_min || 60
                )} minutos
              </span>
              {cargandoDisponibilidad ? (
                <p className="booking-hint"><span className="spinner-border spinner-border-sm" /> Consultando horario...</p>
              ) : horasDisponibles.length > 0 ? (
                <div className="booking-time-options">
                  {horasDisponibles.map((horario) => (
                    <button
                      className={`booking-time-option ${horaSeleccionada === horario.hora_inicio ? 'is-selected' : ''}`}
                      type="button"
                      key={horario.hora_inicio}
                      aria-pressed={horaSeleccionada === horario.hora_inicio}
                      onClick={() => setHoraSeleccionada(horario.hora_inicio)}
                    >
                      {horario.hora_inicio.slice(0, 5)}
                    </button>
                  ))}
                </div>
              ) : !errorReserva && (
                <p className="booking-hint">No hay horas disponibles para esta fecha. Prueba con otro día.</p>
              )}
              <p className="booking-hint">Las horas se ofrecen en intervalos de 30 minutos según el horario del profesional.</p>
            </div>
          )}

          <button
            className="button button-primary"
            type="submit"
            disabled={enviandoReserva || cargandoDisponibilidad || !horaSeleccionada}
          >
            {enviandoReserva ? 'Enviando solicitud...' : 'Confirmar reserva'}
            {!enviandoReserva && <i className="bi bi-arrow-right" />}
          </button>
        </form>
      </section>
    </section>
  );
}
