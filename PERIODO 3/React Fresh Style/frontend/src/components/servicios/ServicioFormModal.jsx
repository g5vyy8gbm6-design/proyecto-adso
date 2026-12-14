//importamos 
import { useState } from 'react';

const FORM_INICIAL = {
  servicio: '',
  precio: '',
  duracion_min: 60,
  id_empleado: '',
  estado: 1,
};

/**
 * define la plantilla con los valores por defecto para
 *  el formulario de creación o edición de un servicio
 */

/**
 * Modal de formulario basado en Bootstrap para crear o editar servicios en Fresh Style.
 * Gestiona los campos de la tabla "servicio" ("servicio", "precio" e "id_empleado"),
 * junto con la duración estimada en minutos y el estado del servicio, precargando valores
 * al editar y enviando el objeto normalizado mediante "onGuardar" o cerrando con "onCerrar".
 */


  // administra la lógica para crear o editar un servicio de Fresh 
  // Style, precargando sus datos, validando que el nombre y
  //  el precio sean válidos
function ServicioFormModal({
  mostrar,
  servicioEditar = null,
  empleados = [],
  onGuardar,
  onCerrar,
  onIrAEmpleados,
}) {
  const [form, setForm] = useState(() => servicioEditar
    ? {
      servicio: servicioEditar.servicio || '',
      precio: servicioEditar.precio ?? '',
      duracion_min: servicioEditar.duracion_min ?? servicioEditar.duracionMin ?? 60,
      id_empleado: servicioEditar.id_empleado ?? empleados[0]?.id_empleado ?? '',
      estado: servicioEditar.estado ?? 1,
    }
    : {
      ...FORM_INICIAL,
      id_empleado: empleados[0]?.id_empleado ?? '',
    });
  const [error, setError] = useState('');

  if (!mostrar) return null;

  const manejarCambio = (e) => {
    const { name, value } = e.target;
    setError('');
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const manejarSubmit = (e) => {
    e.preventDefault();
    const precioNum = Number(form.precio);
    const duracionNum = Number(form.duracion_min);

    if (empleados.length === 0 || form.id_empleado === '') {
      setError('Primero registra un profesional para poder asignarle el servicio.');
      return;
    }

    if (!form.servicio.trim()) {
      setError('Ingresa el nombre del servicio.');
      return;
    }

    if (Number.isNaN(precioNum) || precioNum < 0) {
      setError('Ingresa un precio válido.');
      return;
    }

    onGuardar?.({
      ...(servicioEditar?.id_servicio ? { id_servicio: servicioEditar.id_servicio } : {}),
      servicio: form.servicio.trim(),
      precio: precioNum,
      duracion_min: Number.isNaN(duracionNum) || duracionNum <= 0 ? 60 : duracionNum,
      id_empleado: form.id_empleado === '' ? null : Number(form.id_empleado),
      estado: Number(form.estado),
    });
  };

//confiugura la ventana emergente, titulo dinamico y formulario
//y alerta de validacion
return (
    <>
      <div className="modal-backdrop fade show"></div>

      <div className="modal fade show" style={{ display: 'block' }} tabIndex="-1">
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content" style={{ backgroundColor: '#FFFBF7' }}>
            <div className="modal-header">
              <h5 className="modal-title fw-bold" style={{ color: '#6E5335' }}>
                {servicioEditar ? 'Editar servicio' : 'Nuevo servicio'}
              </h5>
              <button type="button" className="btn-close" onClick={onCerrar}></button>
            </div>

            {/*abre el formulario del modal y prepara el espacio donde 
            aparecerán los mensajes de error antes de mostrar los campos */}
            <form onSubmit={manejarSubmit}>
              <div className="modal-body">
                {error && (
                  <div className="alert alert-danger py-2 small" role="alert">
                    {error}
                  </div>
                )}

                {/*crea el campo de texto para escribir el Nombre del servicio */}
                <div className="mb-3">
                  <label className="form-label" htmlFor="servicio-nombre">Nombre del servicio</label>
                  <input
                    id="servicio-nombre"
                    type="text"
                    name="servicio"
                    className="form-control"
                    placeholder="Ej. Corte y barba, Manicure semipermanente"
                    value={form.servicio}
                    onChange={manejarCambio}
                    maxLength="100"
                    required
                  />
                </div>

                {/* inicia una fila de dos columnas y crea el campo numérico para el Precio en pesos colombianos (COP) */}

                <div className="row g-3 mb-3">
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="servicio-precio">Precio (COP)</label>
                    <input
                      id="servicio-precio"
                      type="number"
                      min="0"
                      step="500"
                      name="precio"
                      className="form-control"
                      value={form.precio}
                      onChange={manejarCambio}
                      required
                    />
                  </div>

                  {/*crea el campo numérico para la Duración en minutos del servicio, ubicado justo a la derecha
                   del campo de precio */}
                   <div className="col-md-6">
                    <label className="form-label" htmlFor="servicio-duracion">Duración (minutos)</label>
                    <input
                      id="servicio-duracion"
                      type="number"
                      min="10"
                      step="5"
                      name="duracion_min"
                      className="form-control"
                      value={form.duracion_min}
                      onChange={manejarCambio}
                      required
                    />
                  </div>
                </div>

{/*abre el selector condicional para asignar un Especialista al servicio. */}
                    <div className="row g-3">
                  <div className="col-md-7">
                    <label className="form-label" htmlFor="servicio-empleado">Especialista asignado</label>
                    {empleados.length > 0 ? (
                      <select
                        id="servicio-empleado"
                        name="id_empleado"
                        className="form-select"
                        value={form.id_empleado}
                        onChange={manejarCambio}
                        required
                      >
                        {empleados.map((emp) => (
                          <option key={emp.id_empleado} value={emp.id_empleado}>
                            {[emp.nom_empleado, emp.ape_empleado].filter(Boolean).join(' ') ||
                              emp.nombre ||
                              `Especialista #${emp.id_empleado}`}
                          </option>
                        ))}
                      </select>
                    ) : <p className="form-text mb-0">Primero registra un profesional en la sección de empleados.</p>}
                  </div>

{/*completa la última fila del formulario con el menú desplegable
para el Estado del servicio (Activo o Inactivo)*/}
                    <div className="col-md-5">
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
              </div>

{/*dibujando la barra inferior con los botones Cancelar y Guardar servicio */}
                <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={onCerrar}>
                  Cancelar
                </button>
                {empleados.length === 0 && (
                  <button type="button" className="btn btn-outline-secondary" onClick={onIrAEmpleados}>
                    Ir a empleados
                  </button>
                )}
                <button
                  type="submit"
                  className="btn text-white"
                  style={{ backgroundColor: '#8B6F4E' }}
                  disabled={empleados.length === 0}
                >
                  Guardar servicio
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
export default ServicioFormModal;

