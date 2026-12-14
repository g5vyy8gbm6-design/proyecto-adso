import { useEffect, useState } from 'react';
import PasswordInput from '../common/PasswordInput';

//crea una plantilla vacía para un formulario de registro o 
// edición de un empleado
const FORM_INICIAL = {
  nom_empleado: '',
  ape_empleado: '',
  tipo_documento: 'CC',
  doc_emp: '',
  cor_emp: '',
  tel_emp: '',
  ser_emp: '',
  id_establecimiento: '',
  id_usuario: '',
  estado_laboral: 'activo',
  password: '',
};

/**
 * Modal de formulario basado en Bootstrap para registrar o editar empleados en Fresh Style.
 * Gestiona los datos de la tabla "empleado" ("nom_empleado", "ape_empleado", "tipo_documento",
 * "doc_emp", "cor_emp", "tel_emp", "ser_emp", "id_establecimiento", "id_usuario"), el estado
 * laboral ("activo", "vacaciones", "suspendido", "retirado") y la contraseña inicial al crear,
 * enviando el objeto normalizado mediante "onGuardar" o cerrando con "onCerrar".
 */
function EmpleadoFormModal({
  mostrar,
  empleadoEditar = null,
  establecimientos = [],
  onGuardar,
  onCerrar,
}) {
  const [form, setForm] = useState(FORM_INICIAL);

  useEffect(() => {
    //hace que la función se detenga de inmediato y no siga ejecutando el resto del código 
    // si la variable mostrar es falsa.
    if (!mostrar) return;

    if (empleadoEditar) {
      setForm({nom_empleado: empleadoEditar.nom_empleado || '',
        ape_empleado: empleadoEditar.ape_empleado || '',
        tipo_documento: empleadoEditar.tipo_documento || 'CC',
        doc_emp: empleadoEditar.doc_emp || '',
        cor_emp: empleadoEditar.cor_emp || '',
        tel_emp: empleadoEditar.tel_emp || '',
        ser_emp: empleadoEditar.ser_emp || '',
        id_establecimiento:
          empleadoEditar.id_establecimiento ?? establecimientos[0]?.id_establecimiento ?? '',
        id_usuario: empleadoEditar.id_usuario ?? '',
        estado_laboral: empleadoEditar.estado_laboral || 'activo',
        password: '',
      });
    } 
    //se encarga de reiniciar o limpiar el formulario cuando vas a crear un registro nuevo
    else {
      setForm({
        ...FORM_INICIAL,
        id_establecimiento: establecimientos[0]?.id_establecimiento ?? '',
      });
    }
  }, [mostrar, empleadoEditar, establecimientos]);

  //controlar si se muestra en pantalla, actualizar lo que el usuario escribe y validar antes de enviar.
  if (!mostrar) return null;

  const manejarCambio = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const manejarSubmit = (e) => {
    e.preventDefault();
    if (!form.nom_empleado.trim() || !form.ape_empleado.trim() || !form.cor_emp.trim()) {
      return;
    }

    //construye el objeto final de datos, que se enviará al servidor 
    // (backend / API) para guardar o actualizar el empleado.
    const payload = {
      ...(empleadoEditar?.id_empleado ? { id_empleado: empleadoEditar.id_empleado } : {}),
      nom_empleado: form.nom_empleado.trim(),
      ape_empleado: form.ape_empleado.trim(),
      tipo_documento: form.tipo_documento,
      doc_emp: form.doc_emp.trim(),
      cor_emp: form.cor_emp.trim(),
      tel_emp: form.tel_emp.trim(),
      ser_emp: form.ser_emp.trim(),
      id_establecimiento: form.id_establecimiento === '' ? null : Number(form.id_establecimiento),
      id_usuario: form.id_usuario === '' ? null : Number(form.id_usuario),
      estado_laboral: form.estado_laboral,
    };

    //terminan la función,  encargándose de la contraseña (solo al crear un empleado) enviando los datos
    //al componente padre
    if (!empleadoEditar && form.password) {
      payload.password = form.password;
    }

    onGuardar?.(payload);
  };

 // Aquí se define el fondo oscuro, la ventana centrada y el encabezado dinámico del formulario.
  return (
    <>
      <div className="modal-backdrop fade show"></div>

      <div className="modal fade show" style={{ display: 'block' }} tabIndex="-1">
        <div className="modal-dialog modal-dialog-centered modal-lg">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title fw-bold" style={{ color: '#6E5335' }}>
                {empleadoEditar ? 'Editar especialista' : 'Registrar especialista'}
              </h5>
              <button type="button" className="btn-close" onClick={onCerrar}></button>
            </div>

            {/*creando un componente controlado para el campo de nombres.*/}
            <form onSubmit={manejarSubmit}>
              <div className="modal-body">
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label">Nombres</label>
                    <input
                      type="text"
                      name="nom_empleado"
                      className="form-control"
                      value={form.nom_empleado}
                      onChange={manejarCambio}
                      required
                    />
                  </div>

                  {/*Este bloque define el campo de Apellidos*/}
                  <div className="col-md-6">
                    <label className="form-label">Apellidos</label>
                    <input
                      type="text"
                      name="ape_empleado"
                      className="form-control"
                      value={form.ape_empleado}
                      onChange={manejarCambio}
                      required
                    />
                  </div>


                  {/*Este bloque crea una lista desplegable controlada por React para elegir el tipo de 
                  identificación del especialista*/}
                  <div className="col-md-4">
                    <label className="form-label">Tipo de documento</label>
                    <select
                      name="tipo_documento"
                      className="form-select"
                      value={form.tipo_documento}
                      onChange={manejarCambio}
                    >
                      <option value="CC">CC</option>
                      <option value="CE">CE</option>
                      <option value="TI">TI</option>
                      <option value="PAS">Pasaporte</option>
                    </select>
                  </div>

        {/*crea el campo para ingresar el número de documento, ubicándose justo al lado del 
        selector de tipo de documento y dejando espacio para un tercer campo en esa misma fila.*/}
                  <div className="col-md-4">
                    <label className="form-label">Número de documento</label>
                    <input
                      type="text"
                      name="doc_emp"
                      className="form-control"
                      value={form.doc_emp}
                      onChange={manejarCambio}
                    />
                  </div>

{/*define el campo de Teléfono, completando exactamente la segunda fila del 
formulario junto con el tipo y número de documento*/}
                  <div className="col-md-4">
                    <label className="form-label">Teléfono</label>
                    <input
                      type="text"
                      name="tel_emp"
                      className="form-control"
                      value={form.tel_emp}
                      onChange={manejarCambio}
                    />
                  </div>

{/* crea el campo para el Correo electrónico, iniciando una nueva fila de dos columnas
 y aplicando validación nativa de formato de email.*/}
                  <div className="col-md-6">
                    <label className="form-label">Correo electrónico</label>
                    <input
                      type="email"
                      name="cor_emp"
                      className="form-control"
                      value={form.cor_emp}
                      onChange={manejarCambio}
                      required
                    />
                  </div>

{/*crea el campo para la Especialidad o cargo del empleado*/}
                  <div className="col-md-6">
                    <label className="form-label">Especialidad / cargo</label>
                    <input
                      type="text"
                      name="ser_emp"
                      className="form-control"
                      placeholder="Ej. Barbero Senior, Manicurista"
                      value={form.ser_emp}
                      onChange={manejarCambio}
                    />
                  </div>

{/*maneja la selección del Establecimiento usando un renderizado condicional para adaptarse 
dinámicamente según si la lista de establecimientos cargó o está vacía.*/}
                  <div className="col-md-6">
                    <label className="form-label">Establecimiento</label>
                    {establecimientos.length > 0 ? (
                      <select
                        name="id_establecimiento"
                        className="form-select"
                        value={form.id_establecimiento}
                        onChange={manejarCambio}
                      >
                        {establecimientos.map((est) => (
                          <option key={est.id_establecimiento} value={est.id_establecimiento}>
                            {est.nom_est}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type="number"
                        name="id_establecimiento"
                        className="form-control"
                        placeholder="ID establecimiento"
                        value={form.id_establecimiento}
                        onChange={manejarCambio}
                      />
                    )}
                  </div>


{/*crea el menú desplegable para elegir el Estado laboral del profesional*/}
                  <div className="col-md-6">
                    <label className="form-label">Estado del profesional</label>
                    <select
                      name="estado_laboral"
                      className="form-select"
                      value={form.estado_laboral}
                      onChange={manejarCambio}
                    >
                      <option value="activo">Activo</option>
                      <option value="vacaciones">Vacaciones</option>
                      <option value="suspendido">Suspendido</option>
                      <option value="retirado">Retirado</option>
                    </select>
                  </div>

{/*muestra el campo de Contraseña de acceso únicamente cuando estás registrando un especialista nuevo*/}
                  {!empleadoEditar && (
                    <div className="col-md-6">
                      <label className="form-label" htmlFor="empleado-password">Contraseña de acceso</label>
                      <PasswordInput
                        id="empleado-password"
                        label="contraseña de acceso"
                        name="password"
                        className="form-control"
                        value={form.password}
                        onChange={manejarCambio}
                        required
                      />
                    </div>
                  )}
                </div>
              </div>

{/*definiendo los botones de acción inferiores (Cancelar y Guardar)*/}
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={onCerrar}>
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="btn text-white"
                  style={{ backgroundColor: '#8B6F4E' }}
                >
                  Guardar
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
export default EmpleadoFormModal;
