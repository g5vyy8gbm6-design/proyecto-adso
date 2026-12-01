/**
 * trae el componente visual reutilizable llamado EstadoBadge a este archivo,
 *  para poder mostrar las estiquetas de estado (como "Activo", "Pendiente" o "Cancelado")
 */
import EstadoBadge from '../common/EstadoBadge';

//crea la identicicacion de numeros a lo que queremos que signifique 
const CATEGORIAS = {
  1: 'Barbería',
  2: 'Spa',
  3: 'Manicure',
  4: 'Peluquería',
};

/**
 * Tarjeta de establecimiento basada en Bootstrap para Fresh Style.
 * Muestra la información principal de un negocio ("nom_est", categoría, descripción,
 * dirección, teléfono y estado) junto con su distintivo de plan Pro cuando aplique,
 * y permite seleccionarlo para consultar servicios o agendar una cita.
 */
function EstablecimientoCard({ establecimiento, onSeleccionar }) {
  const {
    id_establecimiento,
    nom_est,
    direccion,
    tel,
    descri,
    id_categoria,
    estado = 1,
    esPro = false,
  } = establecimiento || {};

  //preparan los textos finales que el usuario verá en pantalla a partir de los números que
  //llegan del sistema
  const nombreCategoria = CATEGORIAS[Number(id_categoria)] || 'Cuidado personal';
  const estadoTexto = Number(estado) === 1 ? 'activo' : 'inactivo';

  // dibuja en pantalla la tarjeta visual de un negocio o establecimiento
  return (
    <div className="card h-100 shadow-sm border-0" style={{ backgroundColor: '#FFFBF7' }}>
      <div className="card-body d-flex flex-column">
        <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
          <div className="d-flex align-items-center gap-2 flex-wrap">
            <span className="badge text-dark" style={{ backgroundColor: '#CDA87E' }}>
              {nombreCategoria}
            </span>
            {esPro && <span className="badge bg-dark">Plan Pro</span>}
          </div>
          <EstadoBadge estado={estadoTexto} />
        </div>

        <h5 className="card-title fw-bold mb-1" style={{ color: '#6E5335' }}>
          {nom_est}
        </h5>

        {descri && <p className="card-text text-muted small mb-3">{descri}</p>}

        <div className="mt-auto small text-secondary">
          <div className="mb-1">📍 {direccion || 'Bogotá'}</div>
          {tel && <div>📞 {tel}</div>}
        </div>
      </div>

      <div className="card-footer bg-transparent border-top-0 pt-0 pb-3 px-3">
        <button
          type="button"
          className="btn w-100 text-white fw-semibold"
          style={{ backgroundColor: '#8B6F4E' }}
          onClick={() => onSeleccionar?.(establecimiento)}
        >
          Ver servicios y agendar
        </button>
      </div>
    </div>
  );
}

//exportamos
export default EstablecimientoCard;
