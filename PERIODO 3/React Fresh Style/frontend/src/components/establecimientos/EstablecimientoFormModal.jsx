/**
 * trae dos herramientas esenciales de React (useEffect y useState)
 *  para que la pantalla pueda recordar información y reaccionar 
 * automáticamente a los cambios
 */
import { useEffect, useState } from 'react';

//crea una plantilla vacía para un formulario de creación o edición
//  de un negocio (establecimiento)
const FORM_INICIAL = {
  nom_est: '',
  direccion: '',
  latitud: '',
  longitud: '',
  tel: '',
  descri: '',
  id_categoria: 1,
  estado: 1,
};

/**
 * Modal de formulario basado en Bootstrap para crear o editar establecimientos en Fresh Style.
 * Gestiona los campos de la tabla "establecimiento" ("nom_est", "direccion", "latitud",
 * "longitud", "tel", "descri", "id_categoria" y "estado"), precarga datos al editar y
 * envía el objeto normalizado mediante "onGuardar" o cierra sin cambios con "onCerrar".
 */
function EstablecimientoFormModal({
  mostrar,
  establecimientoEditar = null,
  onGuardar,
  onCerrar,
})
//inicia la memoria activa del formulario dentro del componente usando la plantilla vacía 
{
  const [form, setForm] = useState(FORM_INICIAL);

  //decide si el formulario debe aparecer lleno con datos existentes o completamente vacío
  useEffect(() => {
    if (!mostrar) return;

    if (establecimientoEditar) {
      setForm({
        nom_est: establecimientoEditar.nom_est || '',
        direccion: establecimientoEditar.direccion || '',
        latitud: establecimientoEditar.latitud ?? '',
        longitud: establecimientoEditar.longitud ?? '',
        tel: establecimientoEditar.tel || '',
        descri: establecimientoEditar.descri || '',
        id_categoria: establecimientoEditar.id_categoria ?? 1,
        estado: establecimientoEditar.estado ?? 1,
      });
    } else {
      setForm(FORM_INICIAL);
    }
  }, [mostrar, establecimientoEditar]);

  // controla cómo se comporta el formulario mientras el usuario escribe y 
  // qué pasa cuando presiona el botón de guardar
  if (!mostrar) return null;

  const manejarCambio = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const manejarSubmit = (e) => {
    e.preventDefault();
    if (!form.nom_est.trim() || !form.direccion.trim()) return;

    onGuardar?.({
      ...(establecimientoEditar?.id_establecimiento
        ? { id_establecimiento: establecimientoEditar.id_establecimiento }
        : {}),
      nom_est: form.nom_est.trim(),
      direccion: form.direccion.trim(),
      latitud: form.latitud === '' ? null : Number(form.latitud),
      longitud: form.longitud === '' ? null : Number(form.longitud),
      tel: form.tel.trim(),
      descri: form.descri.trim(),
      id_categoria: Number(form.id_categoria),
      estado: Number(form.estado),
    });
  };

  //diseña la estructura de la ventana emergente (modal) y su barra superior
return (
    <>
      <div className="modal-backdrop fade show"></div>

      <div className="modal fade show" style={{ display: 'block' }} tabIndex="-1">
        <div className="modal-dialog modal-dialog-centered modal-lg">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title fw-bold" style={{ color: '#6E5335' }}>
                {establecimientoEditar ? 'Editar establecimiento' : 'Nuevo establecimiento'}
              </h5>
              <button type="button" className="btn-close" onClick={onCerrar}></button>
            </div>

{/*inicia el formulario visual dentro de la ventana y dibuja la primera casilla 
para escribir el nombre del negocio:*/}
            <form onSubmit={manejarSubmit}>
              <div className="modal-body">
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label">Nombre del negocio</label>
                    <input
                      type="text"
                      name="nom_est"
                      className="form-control"
                      value={form.nom_est}
                      onChange={manejarCambio}
                      required
                    />
                  </div>

    {/*diseña la lista despegable pra elegir el tipo de negocio*/}
                    <div className="col-md-6">
                    <label className="form-label">Categoría</label>
                    <select
                      name="id_categoria"
                      className="form-select"
                      value={form.id_categoria}
                      onChange={manejarCambio}
                    >
                      <option value={1}>Barbería</option>
                      <option value={2}>Spa</option>
                      <option value={3}>Manicure</option>
                      <option value={4}>Peluquería</option>
                    </select>
                  </div>

    {/*dibuja la casilla obligatoria para escribir la dirección del local*/}
                    <div className="col-md-8">
                    <label className="form-label">Dirección (Bogotá)</label>
                    <input
                      type="text"
                      name="direccion"
                      className="form-control"
                      value={form.direccion}
                      onChange={manejarCambio}
                      required
                    />
                  </div>

{/*dibuja la casilla opcional para el teléfono de contacto*/}
                <div className="col-md-4">
                    <label className="form-label">Teléfono</label>
                    <input
                      type="text"
                      name="tel"
                      className="form-control"
                      value={form.tel}
                      onChange={manejarCambio}
                    />
                  </div>

        {/*crea la casilla opcional para escribir la latitud*/}
                <div className="col-md-4">
                    <label className="form-label">Latitud</label>
                    <input
                      type="number"
                      step="any"
                      name="latitud"
                      className="form-control"
                      value={form.latitud}
                      onChange={manejarCambio}
                    />
                  </div>


        {/*crea la casilla opcional para escribir la longitud*/}
                <div className="col-md-4">
                    <label className="form-label">Longitud</label>
                    <input
                      type="number"
                      step="any"
                      name="longitud"
                      className="form-control"
                      value={form.longitud}
                      onChange={manejarCambio}
                    />
                  </div>

        {/*crea la lista desplegable para elegir si el negocio está disponible o no*/}
                <div className="col-md-4">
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

    {/*diseña un cuadro de texto grande para escribir la descripción del negocio*/}
                <div className="col-12">
                    <label className="form-label">Descripción</label>
                    <textarea
                      name="descri"
                      rows="3"
                      className="form-control"
                      value={form.descri}
                      onChange={manejarCambio}
                    ></textarea>
                  </div>
                </div>
              </div>

        {/*dibuja la barra inferior de la ventana con los dos botones de acción*/}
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
export default EstablecimientoFormModal;
