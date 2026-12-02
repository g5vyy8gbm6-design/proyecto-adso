//importamos del react
import { useEffect, useState } from 'react';

//declara una constante con un arreglo (lista) de texto
//  que contiene los 7 días de la semana ordenados de lunes a domingo
const DIAS_SEMANA = [
  'Lunes',
  'Martes',
  'Miercoles',
  'Jueves',
  'Viernes',
  'Sabado',
  'Domingo',
];

//define la plantilla con los valores por defecto para el 
// formulario de creación o reinicio de un horario laboral
const FORM_INICIAL = {
  dia_semana: 'Lunes',
  hora_inicio: '08:00',
  hora_fin: '17:00',
  estado: 1,
};

/**
 * Modal de formulario basado en Bootstrap para asignar o editar horarios laborales en Fresh Style.
 * Gestiona los campos de la tabla "horarios" ("id_empleado", "dia_semana", "hora_inicio",
 * "hora_fin" y "estado"), valida que la hora de fin sea posterior a la de inicio y envía
 * el registro mediante "onGuardar" o cierra con "onCerrar".
 */

//crear o editar un turno laboral de un especialista
function HorarioFormModal({
  mostrar,
  idEmpleado,
  horarioEditar = null,
  onGuardar,
  onCerrar,
}) {
  const [form, setForm] = useState(FORM_INICIAL);
  const [errorHora, setErrorHora] = useState('');

  useEffect(() => {
    if (!mostrar) return;
    setErrorHora('');

    if (horarioEditar) {
      setForm({
        dia_semana: horarioEditar.dia_semana || 'Lunes',
        hora_inicio: horarioEditar.hora_inicio || '08:00',
        hora_fin: horarioEditar.hora_fin || '17:00',
        estado: horarioEditar.estado ?? 1,
      });
    } else {
      setForm(FORM_INICIAL);
    }
  }, [mostrar, horarioEditar]);

  if (!mostrar) return null;

  const manejarCambio = (e) => {
    const { name, value } = e.target;
    setErrorHora('');
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const manejarSubmit = (e) => {
    e.preventDefault();
    if (form.hora_fin <= form.hora_inicio) {
      setErrorHora('La hora de fin debe ser mayor que la hora de inicio.');
      return;
    }

    onGuardar?.({
      ...(horarioEditar?.id_horario ? { id_horario: horarioEditar.id_horario } : {}),
      id_empleado: Number(horarioEditar?.id_empleado ?? idEmpleado),
      dia_semana: form.dia_semana,
      hora_inicio: form.hora_inicio,
      hora_fin: form.hora_fin,
      estado: Number(form.estado),
    });
  };

  //dibuja la estructura inicial de la ventana 
  // emergente (modal) en pantalla
  return (
    <>
      <div className="modal-backdrop fade show"></div>

      <div className="modal fade show" style={{ display: 'block' }} tabIndex="-1">
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title fw-bold" style={{ color: '#6E5335' }}>
                {horarioEditar ? 'Editar horario' : 'Asignar horario de atención'}
              </h5>
              <button type="button" className="btn-close" onClick={onCerrar}></button>
            </div>

            {/*muestra las alertas de error si las horas son inválidas y 
            dibuja el selector de días de la semana*/}
            <form onSubmit={manejarSubmit}>
              <div className="modal-body">
                {errorHora && (
                  <div className="alert alert-danger py-2 small" role="alert">
                    {errorHora}
                  </div>
                )}

                <div className="mb-3">
                  <label className="form-label">Día de la semana</label>
                  <select
                    name="dia_semana"
                    className="form-select"
                    value={form.dia_semana}
                    onChange={manejarCambio}
                  >
                    {DIAS_SEMANA.map((dia) => (
                      <option key={dia} value={dia}>
                        {dia}
                      </option>
                    ))}
                  </select>
                </div>

                {/*muestra las alertas de error si las horas son inválidas y dibuja 
                el selector de días de la semana*/}
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label">Hora inicio</label>
                    <input
                      type="time"
                      name="hora_inicio"
                      className="form-control"
                      value={form.hora_inicio}
                      onChange={manejarCambio}
                      required
                    />
                  </div>

{/*crea el campo para seleccionar la Hora de fin del turno laboral */}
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

{/*crea el menú desplegable para definir si el horario está Activo o Inactivo */}
<div className="mt-3">
                  <label className="form-label">Estado</label>
                  <select
                    name="estado"
                    className="form-select"
                    value={form.estado}
                    onChange={manejarCambio}
                  >
                    <option value={1}>Activo</option>
                    <option value={0}>Inactivo</option>
                  </select>
                </div>
              </div>

{/*dibujando la barra inferior de botones (Cancelar y Guardar horario)*/}
<div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={onCerrar}>
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="btn text-white"
                  style={{ backgroundColor: '#8B6F4E' }}
                >
                  Guardar horario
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
export default HorarioFormModal;