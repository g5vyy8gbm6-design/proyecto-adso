// importa un componente llamado EstadoBadge desde otro archivo del proyecto
import EstadoBadge from '../common/EstadoBadge';

/**
 * Tarjeta de reserva basada en Bootstrap para Fresh Style.
 * Muestra los datos de una cita ("id_reserva", servicio, establecimiento, especialista,
 * "f_res", "hora_inicio", "hora_fin", "cos_total" y "est_res") mediante EstadoBadge
 * y expone acciones según el rol ("onConfirmar", "onCompletar", "onReprogramar" y "onCancelar").
 */
function ReservaCard({
  reserva,
  rol = 'cliente',
  onCambiarEstado,
  onReprogramar,
  onCancelar,
  onEliminar,
}) {

//recibe un objeto llamado reserva y extrae de él los datos más importantes
const {
    id_reserva,
    servicio,
    establecimiento,
    empleado,
    f_res,
    hora_inicio,
    hora_fin,
    cos_total,
    est_res = 'pendiente',
  } = reserva || {};

  // normaliza el estado de una reserva y verifica dos condiciones
  //verifica la reserva activa, y verifica que el usuario perfenezca al sistema 
 const estadoNormalizado = String(est_res || 'pendiente').toLowerCase();
  const esActiva = ['pendiente', 'confirmada'].includes(estadoNormalizado);
  const esStaff = ['empleado', 'admin', 'profesional', 'establecimiento'].includes(
    String(rol || '').toLowerCase()
  ); 

  //convierte el costo total en un texto con formato de precio colombiano
const precioFormateado = `$${Number(cos_total || 0).toLocaleString('es-CO')}`;


//crea una tabla o tarjeta donde muestra el numero de la reserva, nombre
//de servicio, estado de reserva
return (
    <div className="card shadow-sm border-0" style={{ backgroundColor: '#FFFBF7' }}>
      <div className="card-body d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
        <div>
          <div className="d-flex align-items-center gap-2 flex-wrap mb-1">
            <span className="fw-bold" style={{ color: '#6E5335' }}>
              #{id_reserva} · {servicio || 'Servicio'}
            </span>
            <EstadoBadge estado={estadoNormalizado} />
          </div>

          {/*muestra información sobre el establecimiento y el empleado
           o especialista */}
            <div className="small text-dark mb-1">
            {establecimiento && <span>{establecimiento}</span>}
            {establecimiento && empleado && <span> · </span>}
            {empleado && (
              <span>
                Especialista: <strong>{empleado}</strong>
              </span>
            )}
          </div>
          
          {/*muestra información adicional de la reserva: fecha,
           horario y precio.*/}
           <div className="small text-muted">
            📅 {f_res} · 🕒 {hora_inicio} – {hora_fin} · 💵 {precioFormateado}
          </div>
        </div>

        {/*muestra un botón de “Confirmar” únicamente cuando se 
        cumplen ciertas condiciones:*/}
        {esActiva && (
          <div className="d-flex flex-wrap gap-2">
            {esStaff && estadoNormalizado === 'pendiente' && (
              <button
                type="button"
                className="btn btn-outline-primary btn-sm"
                onClick={() => onCambiarEstado?.(id_reserva, 'confirmada')}
              >
                Confirmar
              </button>
            )}

            {/*muestra un botón “Completar” para cambiar una reserva confirmada al estado completada*/}
            {esStaff && estadoNormalizado === 'confirmada' && (
              <button
                type="button"
                className="btn btn-outline-success btn-sm"
                onClick={() => onCambiarEstado?.(id_reserva, 'completada')}
              >
                Completar
              </button>
            )}

            {/*muestra un botón “Reprogramar” únicamente cuando existe la función onReprogramar*/}
            {onReprogramar && (
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm"
                onClick={() => onReprogramar(reserva)}
              >
                Reprogramar
              </button>
            )}

            {onEliminar && (
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => onEliminar(reserva)}
              >
                Eliminar
              </button>
            )}

            {/*crea un botón “Cancelar” para cancelar una reserva*/}
            <button
              type="button"
              className="btn btn-outline-danger btn-sm"
              onClick={() => (onCancelar ? onCancelar(reserva) : onCambiarEstado?.(id_reserva, 'cancelada'))}
            >
              Cancelar
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

//exportamos 
export default ReservaCard;