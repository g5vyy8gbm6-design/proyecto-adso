import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context2/AuthContext';
import { authService } from '../api/authService';
import ClienteDashboard from './ClienteDashboard';

const DIAS_SEMANA = [
  'Lunes',
  'Martes',
  'Miercoles',
  'Jueves',
  'Viernes',
  'Sabado',
  'Domingo',
];

const ESTADOS_RESERVA = {
  pendiente: 'Pendiente',
  confirmada: 'Confirmada',
  completada: 'Completada',
  cancelada: 'Cancelada',
};

function formatearFecha(fecha) {
  const [anio, mes, dia] = String(fecha || '').split('-').map(Number);
  if (!anio || !mes || !dia) return fecha || 'Fecha por confirmar';
  return new Date(anio, mes - 1, dia).toLocaleDateString('es-CO', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

const PANEL_POR_ROL = {
  admin: {
    etiqueta: 'PANEL DEL NEGOCIO',
    titulo: 'Tu negocio, en un solo lugar.',
    descripcion: 'Administra tu establecimiento y acompaña a tu equipo desde Fresh Style.',
    icono: 'bi-shop',
  },
  cliente: {
    etiqueta: 'TU ESPACIO PERSONAL',
    titulo: 'Un momento para ti.',
    descripcion: 'Tu cuenta de Fresh Style ya está lista. Aquí podrás gestionar tu experiencia.',
    icono: 'bi-heart',
  },
  empleado: {
    etiqueta: 'PANEL PROFESIONAL',
    titulo: 'Tu talento tiene su espacio.',
    descripcion: 'Consulta el estado de tu perfil y mantente conectado con tu establecimiento.',
    icono: 'bi-scissors',
  },
};

export default function DashboardHome() {
  const { usuario } = useAuth();
  const rol = String(usuario?.rol || 'cliente').toLowerCase();
  const panel = PANEL_POR_ROL[rol] || PANEL_POR_ROL.cliente;
  const nombre = usuario?.nombre_usuario || usuario?.email || 'Usuario';
  const esProfesional = rol === 'empleado' || rol === 'profesional';
  const estadoAprobacion = usuario?.estado_aprobacion;
  const [respuestaProfesional, setRespuestaProfesional] = useState(null);
  const claveUsuario = usuario?.id_usuario ?? 'sin-id';
  const respuestaActual = respuestaProfesional?.idUsuario === claveUsuario;
  const datosProfesional = respuestaActual
    ? respuestaProfesional.datos
    : { horarios: [], reservas: [] };
  const cargandoDatosProfesional = esProfesional &&
    estadoAprobacion === 'aprobado' && !respuestaActual;
  const errorDatosProfesional = respuestaActual ? respuestaProfesional.error : '';

  useEffect(() => {
    if (!esProfesional || estadoAprobacion !== 'aprobado') return undefined;

    let activo = true;
    authService.obtenerPanelProfesional()
      .then((datos) => {
        if (activo) {
          setRespuestaProfesional({
            idUsuario: claveUsuario,
            datos: {
              horarios: datos.horarios,
              reservas: datos.reservas,
            },
            error: '',
          });
        }
      })
      .catch((error) => {
        if (activo) {
          setRespuestaProfesional({
            idUsuario: claveUsuario,
            datos: { horarios: [], reservas: [] },
            error: error.message,
          });
        }
      });

    return () => { activo = false; };
  }, [esProfesional, estadoAprobacion, claveUsuario]);

  if (rol === 'cliente') {
    return <ClienteDashboard />;
  }

  if (esProfesional && estadoAprobacion !== 'aprobado') {
    const rechazado = estadoAprobacion === 'rechazado';
    return (
      <section className="dashboard-welcome">
        <div className={`approval-state ${rechazado ? 'approval-rejected' : ''}`}>
          <span className="dashboard-icon"><i className={`bi ${rechazado ? 'bi-x-circle' : 'bi-hourglass-split'}`} /></span>
          <span className="eyebrow">{rechazado ? 'SOLICITUD NO APROBADA' : 'SOLICITUD EN REVISIÓN'}</span>
          <h1>{rechazado ? 'Aún no tienes acceso al panel.' : 'Tu perfil está en buenas manos.'}</h1>
          <p>
            {rechazado
              ? 'El administrador del establecimiento no aprobó tu solicitud. Comunícate con el negocio para conocer más.'
              : `Hola ${nombre}. El administrador de ${usuario?.establecimiento || 'tu establecimiento'} revisará tu solicitud. Te habilitaremos el panel profesional cuando sea aprobada.`}
          </p>
          <div className="approval-status">
            <span className="status-dot" />
            {rechazado ? 'Revisa tu solicitud con el establecimiento' : 'Pendiente de aprobación'}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="dashboard-page">
      <div className="dashboard-welcome">
        <div>
          <span className="eyebrow">{panel.etiqueta}</span>
          <h1>{panel.titulo}</h1>
          <p>{panel.descripcion}</p>
          <div className="welcome-user">
            <span className="welcome-avatar">{nombre.charAt(0).toUpperCase()}</span>
            <span>Hola, <strong>{nombre}</strong></span>
          </div>
        </div>
        <div className="welcome-art" aria-hidden="true">
          <span className="welcome-art-circle"><i className={`bi ${panel.icono}`} /></span>
          <span className="welcome-art-sparkle"><i className="bi bi-stars" /></span>
        </div>
      </div>

      {rol === 'admin' && (
        <div className="dashboard-card-grid">
          <article className="dashboard-card">
            <span className="dashboard-card-icon"><i className="bi bi-building" /></span>
            <span className="eyebrow">TU ESTABLECIMIENTO</span>
            <h2>Gestiona tu negocio</h2>
            <p>Organiza establecimientos, profesionales, horarios, servicios y reservas.</p>
            <Link to="/gestion" className="dashboard-card-link">Ir a gestión <i className="bi bi-arrow-up-right" /></Link>
          </article>
          <article className="dashboard-card">
            <span className="dashboard-card-icon"><i className="bi bi-person-check" /></span>
            <span className="eyebrow">TU EQUIPO</span>
            <h2>Solicitudes profesionales</h2>
            <p>Revisa las solicitudes de profesionales que quieren unirse a tu establecimiento.</p>
            <Link to="/profesionales-pendientes" className="dashboard-card-link">Revisar solicitudes <i className="bi bi-arrow-up-right" /></Link>
          </article>
        </div>
      )}

      {esProfesional && (
        <>
          <section className="professional-profile-panel" aria-labelledby="professional-profile-title">
            <div className="professional-profile-heading">
              <span className="professional-profile-icon">
                <i className="bi bi-scissors" aria-hidden="true" />
              </span>
              <div className="professional-profile-copy">
                <span className="eyebrow">TU PERFIL PROFESIONAL</span>
                <h2 id="professional-profile-title">
                  {usuario?.especialidad || 'Profesional Fresh Style'}
                </h2>
                <p>
                  {usuario?.establecimiento
                    ? `Vinculado a ${usuario.establecimiento}`
                    : 'Tu perfil profesional está activo.'}
                </p>
              </div>
              <span className="approved-badge">
                <i className="bi bi-check-circle-fill" aria-hidden="true" />
                Perfil aprobado
              </span>
            </div>

            <dl className="professional-profile-details">
              <div>
                <dt>Nombre de usuario</dt>
                <dd>{nombre}</dd>
              </div>
              {usuario?.email && (
                <div>
                  <dt>Correo de acceso</dt>
                  <dd>{usuario.email}</dd>
                </div>
              )}
              {usuario?.establecimiento && (
                <div>
                  <dt>Establecimiento</dt>
                  <dd>{usuario.establecimiento}</dd>
                </div>
              )}
            </dl>
          </section>

          {errorDatosProfesional && (
            <div className="professional-data-error" role="alert">
              <i className="bi bi-exclamation-circle" aria-hidden="true" />
              <span>{errorDatosProfesional}</span>
            </div>
          )}

          {!errorDatosProfesional && (
            <>
              <section className="professional-data-panel" aria-labelledby="professional-schedule-title">
                <header className="professional-data-heading">
                  <div>
                    <span className="eyebrow">TU DISPONIBILIDAD</span>
                    <h2 id="professional-schedule-title">Mi horario semanal</h2>
                    <p>Consulta las jornadas que el establecimiento tiene registradas para ti.</p>
                  </div>
                  <span className="professional-data-heading-icon" aria-hidden="true">
                    <i className="bi bi-calendar2-week" />
                  </span>
                </header>

                {cargandoDatosProfesional ? (
                  <p className="professional-data-loading" role="status">Cargando tu horario...</p>
                ) : (
                  <div className="professional-week-grid">
                    {DIAS_SEMANA.map((dia) => {
                      const horariosDia = datosProfesional.horarios.filter((item) => item.dia_semana === dia);
                      const jornadas = horariosDia.filter((item) => Number(item.estado) !== 0);
                      const esDescanso = horariosDia.length > 0 && jornadas.length === 0;
                      return (
                        <article
                          className={`professional-week-day ${esDescanso ? 'is-rest-day' : ''}`}
                          key={dia}
                        >
                          <strong>{dia}</strong>
                          {esDescanso ? (
                            <span className="professional-week-hours">Día de descanso</span>
                          ) : jornadas.length ? (
                            <span className="professional-week-hours">
                              {jornadas.map((jornada) =>
                                `${String(jornada.hora_inicio).slice(0, 5)}–${String(jornada.hora_fin).slice(0, 5)}`
                              ).join(' · ')}
                            </span>
                          ) : (
                            <span className="professional-week-hours is-unassigned">Sin horario asignado</span>
                          )}
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>

              <section className="professional-data-panel" aria-labelledby="professional-bookings-title">
                <header className="professional-data-heading">
                  <div>
                    <span className="eyebrow">TU AGENDA</span>
                    <h2 id="professional-bookings-title">Reservas asignadas</h2>
                    <p>Revisa las citas vinculadas a tus servicios.</p>
                  </div>
                  <span className="professional-booking-count">
                    {datosProfesional.reservas.length} {datosProfesional.reservas.length === 1 ? 'reserva' : 'reservas'}
                  </span>
                </header>

                {cargandoDatosProfesional ? (
                  <p className="professional-data-loading" role="status">Cargando tus reservas...</p>
                ) : datosProfesional.reservas.length ? (
                  <div className="professional-bookings-list">
                    {datosProfesional.reservas.map((reserva) => {
                      const estado = String(reserva.est_res || 'pendiente').toLowerCase();
                      const estadoValido = Object.prototype.hasOwnProperty.call(ESTADOS_RESERVA, estado);
                      return (
                        <article className="professional-booking" key={reserva.id_reserva}>
                          <div className="professional-booking-date">
                            <i className="bi bi-calendar-event" aria-hidden="true" />
                            <span>{formatearFecha(reserva.f_res)}</span>
                          </div>
                          <div className="professional-booking-details">
                            <h3>{reserva.servicio || 'Servicio'}</h3>
                            <p>
                              <span><i className="bi bi-clock" aria-hidden="true" /> {reserva.hora_inicio}–{reserva.hora_fin}</span>
                              <span><i className="bi bi-person" aria-hidden="true" /> {reserva.cliente || 'Cliente'}</span>
                            </p>
                            {reserva.establecimiento && (
                              <span className="professional-booking-business">{reserva.establecimiento}</span>
                            )}
                          </div>
                          <span className={`professional-booking-status status-${estadoValido ? estado : 'pendiente'}`}>
                            {estadoValido ? ESTADOS_RESERVA[estado] : 'Estado no disponible'}
                          </span>
                        </article>
                      );
                    })}
                  </div>
                ) : (
                  <div className="professional-data-empty">
                    <i className="bi bi-calendar-check" aria-hidden="true" />
                    <p>Aún no tienes reservas asignadas.</p>
                  </div>
                )}
              </section>
            </>
          )}

          <section className="professional-guide" aria-labelledby="professional-guide-title">
            <header className="professional-guide-heading">
              <div>
                <span className="eyebrow">MANTENTE AL DÍA</span>
                <h2 id="professional-guide-title">Tu espacio profesional</h2>
                <p>Algunas pautas útiles para continuar conectado con tu establecimiento.</p>
              </div>
              <span className="professional-guide-decoration" aria-hidden="true">
                <i className="bi bi-stars" />
              </span>
            </header>

            <div className="professional-guide-grid">
              <article className="professional-guide-card">
                <span className="professional-guide-icon"><i className="bi bi-calendar2-week" aria-hidden="true" /></span>
                <span className="professional-guide-number">01</span>
                <h3>Coordina tu horario</h3>
                <p>El administrador organiza las jornadas y descansos. Comunícate con el establecimiento si cambia tu disponibilidad.</p>
              </article>
              <article className="professional-guide-card">
                <span className="professional-guide-icon"><i className="bi bi-shop" aria-hidden="true" /></span>
                <span className="professional-guide-number">02</span>
                <h3>Conoce tu establecimiento</h3>
                <p>
                  {usuario?.establecimiento
                    ? `Tu perfil está asociado a ${usuario.establecimiento}.`
                    : 'Consulta con el administrador cuál es el establecimiento asociado a tu perfil.'}
                </p>
              </article>
              <article className="professional-guide-card">
                <span className="professional-guide-icon"><i className="bi bi-shield-lock" aria-hidden="true" /></span>
                <span className="professional-guide-number">03</span>
                <h3>Protege tu cuenta</h3>
                <p>Utiliza tu correo para volver a ingresar y mantén tu contraseña privada.</p>
              </article>
            </div>
          </section>
        </>
      )}
    </section>
  );
}
