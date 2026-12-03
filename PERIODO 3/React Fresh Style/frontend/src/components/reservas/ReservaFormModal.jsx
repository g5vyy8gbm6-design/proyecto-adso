import { useEffect, useState } from 'react';


//contiene los valores iniciales de un formulario 
// para crear o editar una reserva.
const FORM_INICIAL = {
  id_cliente: '',
  id_servicio: '',
  f_res: '',
  hora_inicio: '09:00',
  hora_fin: '10:00',
  cos_total: 0,
  est_res: 'pendiente',
};

//recibe una hora y le suma minutos para calcular otra hora.
function sumarMinutos(horaStr, mins = 60) {
  if (!horaStr || !horaStr.includes(':')) return '10:00';
  const [h, m] = horaStr.split(':').map(Number);
  const total = (h || 0) * 60 + (m || 0) + Number(mins || 60);
  const nh = String(Math.floor(total / 60) % 24).padStart(2, '0');
  const nm = String(total % 60).padStart(2, '0');
  return `${nh}:${nm}`;
}

/**
 * Modal de formulario basado en Bootstrap para crear o reprogramar reservas en Fresh Style.
 * Gestiona los campos de la tabla "reserva" ("id_cliente", "id_servicio", "f_res",
 * "hora_inicio", "hora_fin", "cos_total" y "est_res"), calcula automáticamente la hora
 * de fin y el costo según el servicio seleccionado y envía el objeto normalizado con "onGuardar".
 */
function ReservaFormModal({
  mostrar,
  reservaEditar = null,
  servicios = [],
  idClienteDefecto = '',
  onGuardar,
  onCerrar,
}) {
  const [form, setForm] = useState(FORM_INICIAL);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!mostrar) return;
    setError('');

    //carga los datos iniciales de un formulario de reserva
    //dependiendo si esta editando una reserva o creando una nueva
    if (reservaEditar) {
      setForm({
        id_cliente: reservaEditar.id_cliente ?? idClienteDefecto ?? '',
        id_servicio: reservaEditar.id_servicio ?? servicios[0]?.id_servicio ?? '',
        f_res: reservaEditar.f_res || '',
        hora_inicio: reservaEditar.hora_inicio || '09:00',
        hora_fin: reservaEditar.hora_fin || '10:00',
        cos_total: reservaEditar.cos_total ?? 0,
        est_res: reservaEditar.est_res || 'pendiente',
      });
    } else {
      const primerServicio = servicios[0];
      const horaIni = '09:00';
      const duracion = primerServicio?.duracion_min ?? primerServicio?.duracionMin ?? 60;

      setForm({
        ...FORM_INICIAL,
        id_cliente: idClienteDefecto ?? '',
        id_servicio: primerServicio?.id_servicio ?? '',
        hora_inicio: horaIni,
        hora_fin: sumarMinutos(horaIni, duracion),
        cos_total: primerServicio?.precio ?? primerServicio?.valor ?? 0,
      });
    }
  }, [mostrar, reservaEditar, servicios, idClienteDefecto]);

  // actualiza los datos cuando el usuario cambia el servicio o la hora, y valida la información antes de enviarla.
  if (!mostrar) return null;

  const servicioSeleccionado = servicios.find(
    (s) => Number(s.id_servicio) === Number(form.id_servicio)
  );

  const manejarCambioServicio = (e) => {
    const nuevoId = Number(e.target.value);
    const encontrado = servicios.find((s) => Number(s.id_servicio) === nuevoId);
    const duracion = encontrado?.duracion_min ?? encontrado?.duracionMin ?? 60;
    const precio = encontrado?.precio ?? encontrado?.valor ?? form.cos_total;

    setError('');
    setForm((prev) => ({
      ...prev,
      id_servicio: nuevoId,
      hora_fin: sumarMinutos(prev.hora_inicio, duracion),
      cos_total: precio,
    }));
  };

  const manejarCambioHoraInicio = (e) => {
    const nuevaHora = e.target.value;
    const duracion =
      servicioSeleccionado?.duracion_min ?? servicioSeleccionado?.duracionMin ?? 60;

    setError('');
    setForm((prev) => ({
      ...prev,
      hora_inicio: nuevaHora,
      hora_fin: sumarMinutos(nuevaHora, duracion),
    }));
  };

  const manejarCambio = (e) => {
    const { name, value } = e.target;
    setError('');
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const manejarSubmit = (e) => {
    e.preventDefault();
    if (!form.f_res || !form.hora_inicio) {
      setError('Selecciona la fecha y la hora de inicio de la reserva.');
      return;
    }

    if (form.hora_fin && form.hora_fin <= form.hora_inicio) {
      setError('La hora de fin debe ser posterior a la hora de inicio.');
      return;
    }

    //prepara y envía los datos del formulario mediante la función onGuardar
    onGuardar?.({
      ...(reservaEditar?.id_reserva ? { id_reserva: reservaEditar.id_reserva } : {}),
      id_cliente: form.id_cliente === '' ? null : Number(form.id_cliente),
      id_servicio: form.id_servicio === '' ? null : Number(form.id_servicio),
      f_res: form.f_res,
      hora_inicio: form.hora_inicio,
      hora_fin: form.hora_fin,
      cos_total: Number(form.cos_total || 0),
      est_res: reservaEditar ? 'pendiente' : form.est_res,
    });
  };

  //construye la parte inicial de un modal para crear una reserva nueva 
  //o reprogramar una reserva existente
  return (
    <>
      <div className="modal-backdrop fade show"></div>

      <div className="modal fade show" style={{ display: 'block' }} tabIndex="-1">
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content" style={{ backgroundColor: '#FFFBF7' }}>
            <div className="modal-header">
              <h5 className="modal-title fw-bold" style={{ color: '#6E5335' }}>
                {reservaEditar ? 'Reprogramar cita' : 'Nueva reserva'}
              </h5>
              <button type="button" className="btn-close" onClick={onCerrar}></button>
            </div>          
            
            <form onSubmit={manejarSubmit}>
              <div className="modal-body">
                {error && (
                  <div className="alert alert-danger py-2 small" role="alert">
                    {error}
                  </div>
                )}

                {/* muestra un campo <select> para elegir un servicio
                solamente cuando hay servicios disponibles*/}
                {servicios.length > 0 ? (
                  <div className="mb-3">
                    <label className="form-label">Servicio</label>
                    <select
                      name="id_servicio"
                      className="form-select"
                      value={form.id_servicio}
                      onChange={manejarCambioServicio}
                    >
{/*convierte en opciones del <select>; si no hay ninguno,
 muestra un campo para escribir manualmente el ID del servicio. */}
                      {servicios.map((srv) => (
                        <option key={srv.id_servicio} value={srv.id_servicio}>
                          {srv.servicio} — $
                          {Number(srv.precio ?? srv.valor ?? 0).toLocaleString('es-CO')}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div className="mb-3">
                    <label className="form-label">ID Servicio</label>
                    <input
                      type="number"
                      name="id_servicio"
                      className="form-control"
                      value={form.id_servicio}
                      onChange={manejarCambio}
                      required
                    />
                  </div>
                )}

{/*crea un campo para seleccionar la fecha de la reserva */}
                <div className="mb-3">
                  <label className="form-label">Fecha de reserva</label>
                  <input
                    type="date"
                    name="f_res"
                    className="form-control"
                    value={form.f_res}
                    onChange={manejarCambio}
                    required
                  />
                </div>

{/*crea el campo para seleccionar la hora de inicio de la reserva*/}
                <div className="row g-3 mb-3">
                  <div className="col-md-6">
                    <label className="form-label">Hora inicio</label>
                    <input
                      type="time"
                      name="hora_inicio"
                      className="form-control"
                      value={form.hora_inicio}
                      onChange={manejarCambioHoraInicio}
                      required
                    />
                  </div>

{/*crea el campo para seleccionar la hora de finalización de la reserva*/}
                <div className="col-md-6">
                    <label className="form-label">Hora fin</label>
                    <input
                      type="time"
                      name="hora_fin"
                      className="form-control"
                      value={form.hora_fin}
                      onChange={manejarCambio}
                      required
                    />
                  </div>
                </div>

{/*crea un campo para ingresar el costo total de la reserva */}
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label">Costo total (COP)</label>
                    <input
                      type="number"
                      min="0"
                      step="500"
                      name="cos_total"
                      className="form-control"
                      value={form.cos_total}
                      onChange={manejarCambio}
                      required
                    />
                  </div>

{/*crea un campo para seleccionar el estado de la reserva*/}
                <div className="col-md-6">
                    <label className="form-label">Estado</label>
                    <select
                      name="est_res"
                      className="form-select"
                      value={form.est_res}
                      onChange={manejarCambio}
                      disabled={Boolean(reservaEditar)}
                    >
                      <option value="pendiente">Pendiente</option>
                      <option value="confirmada">Confirmada</option>
                      <option value="completada">Completada</option>
                      <option value="cancelada">Cancelada</option>
                    </select>
                  </div>
                </div>
              </div>

{/*Contiene los botones para cancelar o guardar la reserva.*/}
                <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={onCerrar}>
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="btn text-white"
                  style={{ backgroundColor: '#8B6F4E' }}
                >
                  {reservaEditar ? 'Guardar cambios' : 'Confirmar reserva'}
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
export default ReservaFormModal;