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

const IDS = {
  establecimientos: 'id_establecimiento',
  empleados: 'id_empleado',
  horarios: 'id_horario',
  servicios: 'id_servicio',
  reservas: 'id_reserva',
};

function GestionPage() {
  const { usuario } = useAuth();
  const [seccion, setSeccion] = useState('establecimientos');
  const [formulario, setFormulario] = useState(null);
  const [confirmacion, setConfirmacion] = useState(null);
  const [establecimientoSeleccionado, setEstablecimientoSeleccionado] = useState(null);
  const [misEstablecimientos, setMisEstablecimientos] = useState([]);
  const [cargandoEstablecimientos, setCargandoEstablecimientos] = useState(true);
  const [errorEstablecimientos, setErrorEstablecimientos] = useState('');

  const establecimientos = useCrudSimulado(
    'fresh-style-establecimientos',
    mockEstablecimientos,
    IDS.establecimientos
  );
  const empleados = useCrudSimulado('fresh-style-empleados', mockEmpleados, IDS.empleados);
  const horarios = useCrudSimulado('fresh-style-horarios', [], IDS.horarios);
  const servicios = useCrudSimulado('fresh-style-servicios', mockServicios, IDS.servicios);
  const reservas = useCrudSimulado('fresh-style-reservas', mockReservas, IDS.reservas);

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
  const empleadosVisibles = useMemo(
    () => empleados.items.filter((item) => idsEstablecimientosPropios.has(Number(item.id_establecimiento))),
    [empleados.items, idsEstablecimientosPropios]
  );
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
    const lista = datos[tipo];
    const campoId = IDS[tipo];
    if (registro[campoId] != null) {
      lista.actualizar(registro[campoId], registro);
    } else {
      lista.crear(registro);
    }
    setFormulario(null);
  };

  const eliminar = () => {
    const { tipo, registro } = confirmacion;
    datos[tipo].eliminar(registro[IDS[tipo]]);
    setConfirmacion(null);
  };

  const cambiarEstadoReserva = (id, estado) => {
    reservas.actualizar(id, { est_res: estado });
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

  return (
    <section>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
        <div>
          <h1 className="h3 mb-1">Gestión de mi negocio</h1>
          <p className="text-muted mb-0">Administra tu establecimiento, personal, servicios y reservas.</p>
        </div>
        {!cargandoEstablecimientos && establecimientosVisibles.length > 0 &&
          seccion !== 'empleados' && seccion !== 'establecimientos' && (
          <button
            type="button"
            className="btn text-white"
            style={{ backgroundColor: '#8B6F4E' }}
            onClick={() => setFormulario({ tipo: seccion, registro: null })}
          >
            Agregar {seccion === 'establecimientos' ? 'establecimiento' : seccion === 'servicios' ? 'servicio' : 'reserva'}
          </button>
        )}
      </div>

      <ul className="nav nav-tabs mb-4">
        {SECCIONES.map(([id, etiqueta]) => (
          <li className="nav-item" key={id}>
            <button
              type="button"
              className={`nav-link ${seccion === id ? 'active' : ''}`}
              onClick={() => setSeccion(id)}
            >
              {etiqueta}
            </button>
          </li>
        ))}
      </ul>

      <h2 className="h5 mb-3">{titulo}</h2>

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
          {establecimientosVisibles.length > 0 && <div className="d-flex justify-content-end mb-3">
            <button
              type="button"
              className="btn text-white"
              style={{ backgroundColor: '#8B6F4E' }}
              onClick={() => setFormulario({ tipo: 'empleados', registro: null })}
            >
              Registrar empleado
            </button>
          </div>}
          {empleadosVisibles.length ? (
            <div className="row g-3">
              {empleadosVisibles.map((empleado) => {
                const nombre = [empleado.nom_empleado, empleado.ape_empleado].filter(Boolean).join(' ');
                const nombreEstablecimiento = establecimientosVisibles.find(
                  (item) => Number(item.id_establecimiento) === Number(empleado.id_establecimiento)
                )?.nom_est;
                const horariosEmpleado = horariosVisibles.filter(
                  (horario) => Number(horario.id_empleado) === Number(empleado.id_empleado)
                );
                return (
                  <div className="col-md-6 col-xl-4" key={empleado.id_empleado}>
                    <article className="card h-100">
                      <div className="card-body">
                        <h3 className="h5">{nombre || empleado.nombre || 'Empleado'}</h3>
                        <p className="text-muted mb-1">{empleado.ser_emp || 'Especialista'}</p>
                        <p className="small mb-2">{nombreEstablecimiento || 'Sin establecimiento asignado'}</p>
                        <div className="small">
                          {horariosEmpleado.length
                            ? horariosEmpleado.map((horario) => (
                              <div key={horario.id_horario}>
                                {horario.dia_semana}: {horario.hora_inicio}–{horario.hora_fin}
                              </div>
                            ))
                            : 'Sin horarios asignados'}
                        </div>
                        <div className="d-flex gap-2 mt-3">
                          <button
                            type="button"
                            className="btn btn-outline-secondary btn-sm"
                            onClick={() => setFormulario({ tipo: 'empleados', registro: empleado })}
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline-primary btn-sm"
                            onClick={() => setFormulario({ tipo: 'horarios', registro: null, idEmpleado: empleado.id_empleado })}
                          >
                            Asignar horario
                          </button>
                        </div>
                      </div>
                    </article>
                  </div>
                );
              })}
            </div>
          ) : <p className="text-muted">Todavía no hay personal asociado a tu establecimiento.</p>}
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
          ) : <p className="text-muted">No hay servicios para mostrar.</p>}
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
                  />
                </div>
              );
            })}
          </div>
        ) : <p className="text-muted">Todavía no hay reservas.</p>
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
          mostrar
          idEmpleado={formulario.idEmpleado}
          horarioEditar={formulario.registro}
          onGuardar={(registro) => guardar('horarios', registro)}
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
