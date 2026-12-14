import { useEffect, useMemo, useState } from 'react';
import ConfirmModal from '../components/common/ConfirmModal';
import EstablecimientoCard from '../components/establecimientos/EstablecimientoCard';
import EstablecimientoFormModal from '../components/establecimientos/EstablecimientoFormModal';
import EmpleadoFormModal from '../components/empleados/EmpleadoFormModal';
import HorarioFormModal from '../components/empleados/HorarioFormModal';
import ReservaCard from '../components/reservas/ReservaCard';
import ReservaFormModal from '../components/reservas/ReservaFormModal';
import ServicioFormModal from '../components/servicios/ServicioFormModal';
import mockEmpleados from '../data/mockEmpleados';
import mockEstablecimientos from '../data/mockEstablecimientos';
import mockReservas from '../data/mockReservas';
import mockServicios from '../data/mockServicios';
import { useCrudSimulado } from '../hooks/useCrudSimulado';
import { authService } from '../api/authService';
import { useAuth } from '../context2/AuthContext';

const SECCIONES = [
  ['establecimientos', 'Mi establecimiento'],
  ['empleados', 'Empleados y horarios'],
  ['servicios', 'Servicios'],
  ['reservas', 'Reservas'],
];

const DIAS_SEMANA = [
  'Lunes',
  'Martes',
  'Miercoles',
  'Jueves',
  'Viernes',
  'Sabado',
  'Domingo',
];

const IDS = {
  establecimientos: 'id_establecimiento',
  empleados: 'id_empleado',
  horarios: 'id_horario',
  servicios: 'id_servicio',
  reservas: 'id_reserva',
};

function mismoEmpleado(local, aprobado) {
  if (local.id_usuario != null && aprobado.id_usuario != null) {
    return Number(local.id_usuario) === Number(aprobado.id_usuario);
  }

  const nombreLocal = [local.nom_empleado || local.nombre, local.ape_empleado || local.apellido]
    .filter(Boolean)
    .join(' ')
    .trim()
    .toLowerCase();
  const nombreAprobado = [aprobado.nom_empleado, aprobado.ape_empleado]
    .filter(Boolean)
    .join(' ')
    .trim()
    .toLowerCase();

  return Number(local.id_empleado) === Number(aprobado.id_empleado) &&
    Number(local.id_establecimiento) === Number(aprobado.id_establecimiento) &&
    nombreLocal === nombreAprobado;
}

function GestionPage() {
  const { usuario } = useAuth();
  const [seccion, setSeccion] = useState('establecimientos');
  const [formulario, setFormulario] = useState(null);
  const [confirmacion, setConfirmacion] = useState(null);
  const [establecimientoSeleccionado, setEstablecimientoSeleccionado] = useState(null);
  const [misEstablecimientos, setMisEstablecimientos] = useState([]);
  const [cargandoEstablecimientos, setCargandoEstablecimientos] = useState(true);
  const [errorEstablecimientos, setErrorEstablecimientos] = useState('');
  const [profesionalesAprobados, setProfesionalesAprobados] = useState([]);
  const [cargandoProfesionales, setCargandoProfesionales] = useState(true);
  const [errorProfesionales, setErrorProfesionales] = useState('');

  const establecimientos = useCrudSimulado(
    'fresh-style-establecimientos',
    mockEstablecimientos,
    IDS.establecimientos
  );
  const empleados = useCrudSimulado('fresh-style-empleados', mockEmpleados, IDS.empleados);
  const horarios = useCrudSimulado('fresh-style-horarios', [], IDS.horarios);
  const reemplazarHorarios = horarios.reemplazarTodos;
  const servicios = useCrudSimulado('fresh-style-servicios', mockServicios, IDS.servicios);
  const reservas = useCrudSimulado('fresh-style-reservas', mockReservas, IDS.reservas);
  const reemplazarServicios = servicios.reemplazarTodos;
  const reemplazarReservas = reservas.reemplazarTodos;

  useEffect(() => {
    let mounted = true;
    authService.obtenerMisEstablecimientos()
      .then((respuesta) => {
        if (mounted) setMisEstablecimientos(respuesta.establecimientos || []);
      })
      .catch((err) => {
        if (mounted) setErrorEstablecimientos(err.message || 'No se pudieron cargar tus establecimientos.');
      })
      .finally(() => {
        if (mounted) setCargandoEstablecimientos(false);
      });

    return () => { mounted = false; };
  }, [usuario?.id_usuario]);

  useEffect(() => {
    let mounted = true;
    authService.obtenerProfesionalesAprobados()
      .then((respuesta) => {
        if (mounted) setProfesionalesAprobados(respuesta.profesionales || []);
      })
      .catch((err) => {
        if (mounted) setErrorProfesionales(err.message || 'No se pudo cargar el equipo del establecimiento.');
      })
      .finally(() => {
        if (mounted) setCargandoProfesionales(false);
      });

    return () => { mounted = false; };
  }, [usuario?.id_usuario]);

  useEffect(() => {
    let mounted = true;
    authService.obtenerHorariosNegocio()
      .then((respuesta) => {
        if (mounted) reemplazarHorarios(respuesta.horarios || []);
      })
      .catch((err) => {
        if (mounted) setErrorProfesionales(err.message || 'No se pudieron cargar los horarios.');
      });

    return () => { mounted = false; };
  }, [reemplazarHorarios, usuario?.id_usuario]);

  useEffect(() => {
    let mounted = true;
    authService.obtenerGestionServicios()
      .then((respuesta) => {
        if (mounted) reemplazarServicios(respuesta.servicios || []);
      })
      .catch((err) => {
        if (mounted) setErrorProfesionales(err.message || 'No se pudieron cargar los servicios.');
      });
    authService.obtenerGestionReservas()
      .then((respuesta) => {
        if (mounted) reemplazarReservas(respuesta.reservas || []);
      })
      .catch((err) => {
        if (mounted) setErrorProfesionales(err.message || 'No se pudieron cargar las reservas.');
      });
    return () => { mounted = false; };
  }, [reemplazarServicios, reemplazarReservas, usuario?.id_usuario]);

  const datos = { establecimientos, empleados, horarios, servicios, reservas };
  const idsEstablecimientosPropios = useMemo(
    () => new Set(misEstablecimientos.map((item) => Number(item.id_establecimiento))),
    [misEstablecimientos]
  );
  const establecimientosVisibles = useMemo(() => {
    const datosLocales = new Map(
      establecimientos.items
        .filter((item) => idsEstablecimientosPropios.has(Number(item.id_establecimiento)))
        .map((item) => [Number(item.id_establecimiento), item])
    );
    return misEstablecimientos.map((item) => ({
      ...item,
      ...datosLocales.get(Number(item.id_establecimiento)),
    }));
  }, [establecimientos.items, idsEstablecimientosPropios, misEstablecimientos]);
  const empleadosVisibles = useMemo(() => {
    const empleadosLocales = empleados.items.filter(
      (item) => idsEstablecimientosPropios.has(Number(item.id_establecimiento))
    );
    const empleadosAprobadosPropios = profesionalesAprobados.filter(
      (item) => idsEstablecimientosPropios.has(Number(item.id_establecimiento))
    );
    const idsAprobados = new Set(
      empleadosAprobadosPropios.map((item) => Number(item.id_empleado))
    );
    const usuariosAprobados = new Set(
      empleadosAprobadosPropios
        .map((item) => Number(item.id_usuario))
        .filter((id) => Number.isInteger(id) && id > 0)
    );

    const empleadosLocalesCombinados = new Set();
    const aprobadosConClave = empleadosAprobadosPropios.map((aprobado) => {
      const local = empleadosLocales.find((item) => mismoEmpleado(item, aprobado));
      if (local) empleadosLocalesCombinados.add(local);
      return {
        ...(local || {}),
        ...aprobado,
        clave_empleado: `aprobado-${aprobado.id_empleado}`,
      };
    });
    const empleadosLocalesIndependientes = empleadosLocales
      .filter((local) => {
        if (empleadosLocalesCombinados.has(local)) return false;

        const idEmpleadoLocal = Number(local.id_empleado);
        if (idsAprobados.has(idEmpleadoLocal)) return false;

        const idUsuarioLocal = Number(local.id_usuario);
        if (idUsuarioLocal > 0 && usuariosAprobados.has(idUsuarioLocal)) return false;

        return true;
      })
      .map((local) => ({
        ...local,
        clave_empleado: `local-${local.id_empleado}`,
      }));

    return [...empleadosLocalesIndependientes, ...aprobadosConClave];
  }, [empleados.items, idsEstablecimientosPropios, profesionalesAprobados]);
  const idsEmpleadosPropios = useMemo(
    () => new Set(empleadosVisibles.map((item) => Number(item.id_empleado))),
    [empleadosVisibles]
  );
  const serviciosDelNegocio = useMemo(
    () => servicios.items.filter((item) => idsEmpleadosPropios.has(Number(item.id_empleado))),
    [idsEmpleadosPropios, servicios.items]
  );
  const idsServiciosPropios = useMemo(
    () => new Set(serviciosDelNegocio.map((item) => Number(item.id_servicio))),
    [serviciosDelNegocio]
  );
  const reservasVisibles = useMemo(
    () => reservas.items.filter((item) => idsServiciosPropios.has(Number(item.id_servicio))),
    [idsServiciosPropios, reservas.items]
  );
  const horariosVisibles = useMemo(
    () => horarios.items.filter((item) => idsEmpleadosPropios.has(Number(item.id_empleado))),
    [horarios.items, idsEmpleadosPropios]
  );
  const serviciosVisibles = useMemo(() => {
    if (!establecimientoSeleccionado) return serviciosDelNegocio;
    const empleadosDelEstablecimiento = empleadosVisibles
      .filter((empleado) => Number(empleado.id_establecimiento) === Number(establecimientoSeleccionado))
      .map((empleado) => Number(empleado.id_empleado));
    return serviciosDelNegocio.filter((servicio) =>
      empleadosDelEstablecimiento.includes(Number(servicio.id_empleado))
    );
  }, [establecimientoSeleccionado, empleadosVisibles, serviciosDelNegocio]);

  const guardar = (tipo, registro) => {
    let operacion;
    if (tipo === 'establecimientos') {
      operacion = registro.id_establecimiento
        ? authService.actualizarGestionEstablecimiento(registro.id_establecimiento, registro)
        : authService.crearGestionEstablecimiento(registro);
    } else if (tipo === 'empleados') {
      operacion = registro.id_empleado
        ? authService.actualizarGestionEmpleado(registro.id_empleado, registro)
        : authService.crearGestionEmpleado(registro);
    } else if (tipo === 'servicios') {
      operacion = registro.id_servicio
        ? authService.actualizarGestionServicio(registro.id_servicio, registro)
        : authService.crearGestionServicio(registro);
    } else {
      operacion = registro.id_reserva
        ? authService.actualizarGestionReserva(registro.id_reserva, registro)
        : Promise.reject(new Error('Las reservas nuevas se crean desde el módulo de clientes.'));
    }

    operacion
      .then((respuesta) => {
        const lista = datos[tipo];
        const campoId = IDS[tipo];
        const guardado = respuesta[tipo === 'establecimientos' ? 'establecimiento'
          : tipo === 'empleados' ? 'empleado'
          : tipo === 'servicios' ? 'servicio'
          : 'reserva'];
        if (guardado) {
          if (registro[campoId] != null) lista.actualizar(registro[campoId], guardado);
          else lista.crear(guardado);
        }
        setFormulario(null);
        if (tipo === 'establecimientos') window.location.reload();
      })
      .catch((err) => {
        setErrorProfesionales(err.message || 'No se pudo guardar el registro.');
      });
  };

  const guardarHorarios = (idEmpleado, registros) => {
    authService.guardarHorariosEmpleado(idEmpleado, registros)
      .then((respuesta) => {
        const horariosGuardados = respuesta.horarios || [];
        horarios.reemplazarPor(
          (horario) => Number(horario.id_empleado) === Number(idEmpleado),
          horariosGuardados
        );
        setFormulario(null);
      })
      .catch((err) => {
        setErrorProfesionales(err.message || 'No se pudo guardar el horario.');
      });
  };

  const eliminar = () => {
    const { tipo, registro } = confirmacion;
    let operacion;
    if (tipo === 'establecimientos') {
      operacion = authService.eliminarGestionEstablecimiento(registro.id_establecimiento);
    } else if (tipo === 'empleados') {
      operacion = authService.eliminarGestionEmpleado(registro.id_empleado);
    } else if (tipo === 'servicios') {
      operacion = authService.eliminarGestionServicio(registro.id_servicio);
    } else {
      operacion = authService.eliminarGestionReserva(registro.id_reserva);
    }
    operacion
      .then(() => {
        datos[tipo].eliminar(registro[IDS[tipo]]);
        setConfirmacion(null);
      })
      .catch((err) => {
        setErrorProfesionales(err.message || 'No se pudo eliminar el registro.');
        setConfirmacion(null);
      });
  };

  const cambiarEstadoReserva = (id, estado) => {
    const reserva = reservas.items.find((item) => Number(item.id_reserva) === Number(id));
    if (!reserva) return;
    authService.actualizarGestionReserva(id, { ...reserva, est_res: estado })
      .then((respuesta) => {
        if (respuesta.reserva) reservas.actualizar(id, respuesta.reserva);
      })
      .catch((err) => setErrorProfesionales(err.message || 'No se pudo actualizar la reserva.'));
  };

  const seleccionarEstablecimiento = (establecimiento) => {
    setEstablecimientoSeleccionado(establecimiento.id_establecimiento);
    setSeccion('servicios');
  };

  const botones = (tipo, registro, etiqueta) => (
    <div className="d-flex gap-2 mt-3">
      <button
        type="button"
        className="btn btn-outline-secondary btn-sm"
        onClick={() => setFormulario({ tipo, registro })}
      >
        Editar {etiqueta}
      </button>
      <button
        type="button"
        className="btn btn-outline-danger btn-sm"
        onClick={() => setConfirmacion({ tipo, registro, etiqueta })}
      >
        Eliminar
      </button>
    </div>
  );

  const titulo = SECCIONES.find(([id]) => id === seccion)?.[1];
  const permiteAgregarServicio = seccion === 'servicios';
  const empleadoHorarioSeleccionado = empleadosVisibles.find(
    (empleado) => Number(empleado.id_empleado) === Number(formulario?.idEmpleado)
  );
  const nombreEmpleadoHorario = empleadoHorarioSeleccionado
    ? [empleadoHorarioSeleccionado.nom_empleado, empleadoHorarioSeleccionado.ape_empleado]
      .filter(Boolean)
      .join(' ')
    : 'Profesional';
  const planNegocio = establecimientosVisibles[0]?.plan_suscripcion === 'pro'
    ? 'pro'
    : 'basico';
  const limiteBasicoAlcanzado = planNegocio === 'basico' && empleadosVisibles.length >= 3;

  return (
    <section className="management-page">
      <header className="management-header">
        <div className="management-heading-copy">
          <span className="management-heading-icon"><i className="bi bi-shop-window" /></span>
          <div>
            <span className="eyebrow">PANEL DEL NEGOCIO</span>
            <h1>Gestión de mi negocio</h1>
            <p>Administra tu establecimiento, equipo, servicios y reservas.</p>
          </div>
        </div>
        {permiteAgregarServicio && !cargandoEstablecimientos && establecimientosVisibles.length > 0 && (
          <button
            type="button"
            className="management-add-button"
            onClick={() => setFormulario({ tipo: 'servicios', registro: null })}
          >
            <i className="bi bi-plus-lg" aria-hidden="true" />
            Agregar servicio
          </button>
        )}
      </header>

      <nav className="management-tabs" aria-label="Secciones de gestión">
        {SECCIONES.map(([id, etiqueta]) => (
          <div key={id}>
            <button
              type="button"
              className={`management-tab ${seccion === id ? 'is-active' : ''}`}
              aria-current={seccion === id ? 'page' : undefined}
              onClick={() => setSeccion(id)}
            >
              {etiqueta}
            </button>
          </div>
        ))}
      </nav>

      <h2 className="management-section-title">{titulo}</h2>

      {seccion === 'establecimientos' && (
        cargandoEstablecimientos ? (
          <p className="text-muted">Cargando tu establecimiento...</p>
        ) : errorEstablecimientos ? (
          <div className="alert alert-danger" role="alert">{errorEstablecimientos}</div>
        ) : establecimientosVisibles.length ? (
          <div className="row g-3">
            {establecimientosVisibles.map((establecimiento) => (
              <div className="col-md-6 col-xl-4" key={establecimiento.id_establecimiento}>
                <EstablecimientoCard
                  establecimiento={establecimiento}
                  onSeleccionar={seleccionarEstablecimiento}
                />
                {establecimientos.items.some(
                  (item) => Number(item.id_establecimiento) === Number(establecimiento.id_establecimiento)
                ) && botones('establecimientos', establecimiento, 'establecimiento')}
              </div>
            ))}
          </div>
        ) : <p className="text-muted">Esta cuenta no tiene un establecimiento asociado.</p>
      )}

      {seccion === 'empleados' && (
        <>
          <div className={`management-plan-banner ${planNegocio === 'pro' ? 'is-pro' : ''}`}>
            <i className={`bi ${planNegocio === 'pro' ? 'bi-award-fill' : 'bi-heart'}`} />
            <div>
              <strong>{planNegocio === 'pro' ? 'Bienestar Pro' : 'Bienestar Básico'}</strong>
              <span>
                {planNegocio === 'pro'
                  ? 'Profesionales ilimitados · análisis avanzados · prioridad en búsquedas'
                  : `${empleadosVisibles.length}/3 profesionales · Actualiza a Pro para personal ilimitado`}
              </span>
            </div>
          </div>
          {errorProfesionales && (
            <div className="alert alert-danger" role="alert">{errorProfesionales}</div>
          )}
          {cargandoProfesionales && (
            <p className="text-muted" role="status">Actualizando la lista del equipo...</p>
          )}
          <div className="employee-section-toolbar">
            <div className="employee-section-copy">
              <span className="employee-section-kicker">Tu equipo</span>
              <p>Organiza los perfiles, jornadas y días de descanso de tus profesionales.</p>
            </div>
            <div className="employee-section-actions">
              <span className="employee-count">
                <i className="bi bi-people" aria-hidden="true" />
                {empleadosVisibles.length} {empleadosVisibles.length === 1 ? 'profesional' : 'profesionales'}
              </span>
              {establecimientosVisibles.length > 0 && (
                <button
                  type="button"
                  className="employee-add-button"
                  onClick={() => setFormulario({ tipo: 'empleados', registro: null })}
                  disabled={limiteBasicoAlcanzado}
                  title={limiteBasicoAlcanzado ? 'El plan Básico permite hasta 3 profesionales' : undefined}
                >
                  <i className="bi bi-person-plus" aria-hidden="true" />
                  Registrar empleado
                </button>
              )}
            </div>
          </div>
          {empleadosVisibles.length ? (
            <div className="employee-grid row g-3">
              {empleadosVisibles.map((empleado) => {
                const nombre = [empleado.nom_empleado, empleado.ape_empleado].filter(Boolean).join(' ');
                const nombreVisible = nombre || empleado.nombre || 'Empleado';
                const iniciales = nombreVisible
                  .split(/\s+/)
                  .filter(Boolean)
                  .slice(0, 2)
                  .map((parte) => parte[0].toUpperCase())
                  .join('');
                const nombreEstablecimiento = establecimientosVisibles.find(
                  (item) => Number(item.id_establecimiento) === Number(empleado.id_establecimiento)
                )?.nom_est;
                const horariosEmpleado = horariosVisibles.filter(
                  (horario) => Number(horario.id_empleado) === Number(empleado.id_empleado)
                ).sort((a, b) => DIAS_SEMANA.indexOf(a.dia_semana) - DIAS_SEMANA.indexOf(b.dia_semana));
                return (
                  <div className="col-md-6" key={empleado.clave_empleado || empleado.id_empleado}>
                    <article className="card employee-card h-100">
                      <div className="card-body">
                        <div className="employee-card-heading">
                          <span className="employee-avatar" aria-hidden="true">{iniciales || 'EM'}</span>
                          <div className="employee-card-identity">
                            <h3>{nombreVisible}</h3>
                            <span className="employee-role">
                              <i className="bi bi-scissors" aria-hidden="true" />
                              {empleado.ser_emp || 'Especialista'}
                            </span>
                          </div>
                          <span className="employee-profile-label">Equipo</span>
                        </div>

                        <p className="employee-establishment">
                          <i className="bi bi-geo-alt" aria-hidden="true" />
                          {nombreEstablecimiento || 'Sin establecimiento asignado'}
                        </p>

                        <section className="employee-schedule" aria-label={`Horario de ${nombreVisible}`}>
                          <div className="employee-schedule-heading">
                            <h4>Horario semanal</h4>
                            {horariosEmpleado.length > 0 && (
                              <span>{horariosEmpleado.length} {horariosEmpleado.length === 1 ? 'día' : 'días'}</span>
                            )}
                          </div>
                          {horariosEmpleado.length ? (
                            <div className="employee-schedule-grid">
                              {horariosEmpleado.map((horario) => (
                                <div
                                  className={`employee-schedule-day ${Number(horario.estado) === 0 ? 'is-rest-day' : ''}`}
                                  key={horario.id_horario ?? `${horario.dia_semana}-${horario.id_empleado}`}
                                >
                                  <span>{horario.dia_semana}</span>
                                  <strong>
                                    {Number(horario.estado) === 0
                                      ? 'Descanso'
                                      : `${String(horario.hora_inicio).slice(0, 5)}–${String(horario.hora_fin).slice(0, 5)}`}
                                  </strong>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="employee-schedule-empty">
                              <i className="bi bi-calendar2-plus" aria-hidden="true" />
                              Horario pendiente de configurar
                            </div>
                          )}
                        </section>

                        <div className="employee-card-actions">
                          <button
                            type="button"
                            className="employee-action employee-action-secondary"
                            onClick={() => setFormulario({ tipo: 'empleados', registro: empleado })}
                          >
                            <i className="bi bi-pencil" aria-hidden="true" />
                            Editar perfil
                          </button>
                          <button
                            type="button"
                            className="employee-action employee-action-secondary"
                            onClick={() => setConfirmacion({ tipo: 'empleados', registro: empleado, etiqueta: 'profesional' })}
                          >
                            <i className="bi bi-trash" aria-hidden="true" />
                            Eliminar
                          </button>
                          <button
                            type="button"
                            className="employee-action employee-action-primary"
                            onClick={() => setFormulario({ tipo: 'horarios', idEmpleado: empleado.id_empleado })}
                          >
                            <i className={`bi ${horariosEmpleado.length ? 'bi-calendar2-week' : 'bi-calendar-plus'}`} aria-hidden="true" />
                            {horariosEmpleado.length ? 'Editar horario semanal' : 'Asignar horario semanal'}
                          </button>
                        </div>
                      </div>
                    </article>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="management-empty">
              <span className="management-empty-icon"><i className="bi bi-person-plus" /></span>
              <h3>Agrega tu primer profesional</h3>
              <p>Registra al equipo para asignarles servicios y horarios de atención.</p>
              <button
                type="button"
                className="button button-primary button-small"
                onClick={() => setFormulario({ tipo: 'empleados', registro: null })}
              >
                Registrar empleado
              </button>
            </div>
          )}
        </>
      )}

      {seccion === 'servicios' && (
        <>
          {establecimientoSeleccionado && (
            <button
              type="button"
              className="btn btn-link px-0 mb-2"
              onClick={() => setEstablecimientoSeleccionado(null)}
            >
              Mostrar servicios de mi negocio
            </button>
          )}
          {serviciosVisibles.length ? (
            <div className="row g-3">
              {serviciosVisibles.map((servicio) => {
                const empleado = empleadosVisibles.find(
                  (item) => Number(item.id_empleado) === Number(servicio.id_empleado)
                );
                return (
                  <div className="col-md-6 col-xl-4" key={servicio.id_servicio}>
                    <article className="card h-100">
                      <div className="card-body">
                        <h3 className="h5">{servicio.servicio}</h3>
                        <p className="mb-1">${Number(servicio.precio || 0).toLocaleString('es-CO')}</p>
                        <p className="text-muted small mb-0">
                          Especialista: {empleado
                            ? `${empleado.nom_empleado} ${empleado.ape_empleado}`
                            : `#${servicio.id_empleado}`}
                        </p>
                        {botones('servicios', servicio, 'servicio')}
                      </div>
                    </article>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="management-empty">
              <span className="management-empty-icon"><i className="bi bi-stars" /></span>
              <h3>No hay servicios para mostrar</h3>
              <p>Agrega un servicio y asígnalo a un profesional de tu establecimiento.</p>
              {empleadosVisibles.length > 0 ? (
                <button
                  type="button"
                  className="button button-primary button-small"
                  onClick={() => setFormulario({ tipo: 'servicios', registro: null })}
                >
                  Agregar servicio
                </button>
              ) : (
                <button
                  type="button"
                  className="button button-primary button-small"
                  onClick={() => setSeccion('empleados')}
                >
                  Ir a empleados
                </button>
              )}
            </div>
          )}
        </>
      )}

      {seccion === 'reservas' && (
        reservasVisibles.length ? (
          <div className="d-grid gap-3">
            {reservasVisibles.map((reserva) => {
              const servicio = serviciosDelNegocio.find(
                (item) => Number(item.id_servicio) === Number(reserva.id_servicio)
              );
              const empleado = empleadosVisibles.find(
                (item) => Number(item.id_empleado) === Number(servicio?.id_empleado)
              );
              const establecimiento = establecimientosVisibles.find(
                (item) => Number(item.id_establecimiento) === Number(empleado?.id_establecimiento)
              );
              const reservaVista = {
                ...reserva,
                servicio: servicio?.servicio,
                empleado: empleado ? `${empleado.nom_empleado} ${empleado.ape_empleado}` : null,
                establecimiento: establecimiento?.nom_est,
              };
              return (
                <div key={reserva.id_reserva}>
                  <ReservaCard
                    reserva={reservaVista}
                    rol="admin"
                    onCambiarEstado={cambiarEstadoReserva}
                    onReprogramar={() => setFormulario({ tipo: 'reservas', registro: reserva })}
                    onCancelar={() => setConfirmacion({ tipo: 'cancelarReserva', registro: reserva })}
                    onEliminar={() => setConfirmacion({ tipo: 'reservas', registro: reserva, etiqueta: 'reserva' })}
                  />
                </div>
              );
            })}
          </div>
        ) : (
          <div className="management-empty">
            <span className="management-empty-icon"><i className="bi bi-calendar-check" /></span>
            <h3>Aún no hay reservas</h3>
            <p>
              {serviciosDelNegocio.length
                ? 'Las reservas que soliciten tus clientes aparecerán aquí.'
                : 'Publica al menos un servicio para que tus clientes puedan solicitar citas.'}
            </p>
            {!serviciosDelNegocio.length && (
              <button
                type="button"
                className="button button-primary button-small"
                onClick={() => setSeccion('servicios')}
              >
                Ir a servicios
              </button>
            )}
          </div>
        )
      )}

      {formulario?.tipo === 'establecimientos' && (
        <EstablecimientoFormModal
          mostrar
          establecimientoEditar={formulario.registro}
          onGuardar={(registro) => guardar('establecimientos', registro)}
          onCerrar={() => setFormulario(null)}
        />
      )}
      {formulario?.tipo === 'empleados' && (
        <EmpleadoFormModal
          mostrar
          empleadoEditar={formulario.registro}
          establecimientos={establecimientosVisibles}
          onGuardar={(registro) => guardar('empleados', registro)}
          onCerrar={() => setFormulario(null)}
        />
      )}
      {formulario?.tipo === 'horarios' && (
        <HorarioFormModal
          key={formulario.idEmpleado}
          mostrar
          idEmpleado={formulario.idEmpleado}
          empleadoNombre={nombreEmpleadoHorario}
          horariosEmpleado={horariosVisibles.filter(
            (horario) => Number(horario.id_empleado) === Number(formulario.idEmpleado)
          )}
          onGuardar={(registros) => guardarHorarios(formulario.idEmpleado, registros)}
          onCerrar={() => setFormulario(null)}
        />
      )}
      {formulario?.tipo === 'servicios' && (
        <ServicioFormModal
          mostrar
          servicioEditar={formulario.registro}
          empleados={empleadosVisibles}
          onGuardar={(registro) => guardar('servicios', registro)}
          onCerrar={() => setFormulario(null)}
          onIrAEmpleados={() => {
            setFormulario(null);
            setSeccion('empleados');
          }}
        />
      )}
      {formulario?.tipo === 'reservas' && (
        <ReservaFormModal
          mostrar
          reservaEditar={formulario.registro}
          servicios={serviciosDelNegocio}
          idClienteDefecto={1}
          onGuardar={(registro) => guardar('reservas', registro)}
          onCerrar={() => setFormulario(null)}
          onIrAServicios={() => {
            setFormulario(null);
            setSeccion('servicios');
          }}
        />
      )}

      {confirmacion && (
        <ConfirmModal
          mostrar
          titulo={confirmacion.tipo === 'cancelarReserva' ? 'Cancelar reserva' : `Eliminar ${confirmacion.etiqueta}`}
          mensaje={confirmacion.tipo === 'cancelarReserva'
            ? '¿Quieres cancelar esta reserva?'
            : `¿Quieres eliminar este registro de ${confirmacion.etiqueta}?`}
          onConfirmar={() => {
            if (confirmacion.tipo === 'cancelarReserva') {
              cambiarEstadoReserva(confirmacion.registro.id_reserva, 'cancelada');
              setConfirmacion(null);
            } else {
              eliminar();
            }
          }}
          onCancelar={() => setConfirmacion(null)}
        />
      )}
    </section>
  );
}

export default GestionPage;
