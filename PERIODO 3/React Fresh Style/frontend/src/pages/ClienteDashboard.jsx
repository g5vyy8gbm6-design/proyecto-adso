import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { authService } from '../api/authService';

const IMAGENES_CATEGORIA = {
  barberia: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=900&q=80',
  spa: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=900&q=80',
  peluqueria: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=900&q=80',
  manicure: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=900&q=80',
};

function normalizar(texto) {
  return String(texto || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function obtenerImagen(categoria) {
  const clave = normalizar(categoria);
  return IMAGENES_CATEGORIA[clave] || IMAGENES_CATEGORIA.peluqueria;
}

export default function ClienteDashboard() {
  const [establecimientos, setEstablecimientos] = useState([]);
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState('todos');
  const [busqueda, setBusqueda] = useState('');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    let mounted = true;
    authService.listarEstablecimientos()
      .then((respuesta) => {
        if (mounted) setEstablecimientos(respuesta.establecimientos || []);
      })
      .catch((err) => {
        if (mounted) setError(err.message || 'No se pudieron cargar los establecimientos.');
      })
      .finally(() => {
        if (mounted) setCargando(false);
      });

    return () => { mounted = false; };
  }, [intento]);

  const categorias = useMemo(() => {
    const nombres = [...new Set(establecimientos.map((item) => item.categoria).filter(Boolean))];
    return nombres.sort((a, b) => a.localeCompare(b, 'es'));
  }, [establecimientos]);

  const visibles = useMemo(() => {
    const consulta = normalizar(busqueda.trim());
    return establecimientos.filter((item) => {
      const coincideCategoria = categoriaSeleccionada === 'todos' ||
        normalizar(item.categoria) === normalizar(categoriaSeleccionada);
      const coincideBusqueda = !consulta || normalizar([
        item.nom_est,
        item.direccion,
        item.descri,
        item.categoria,
      ].join(' ')).includes(consulta);
      return coincideCategoria && coincideBusqueda;
    });
  }, [establecimientos, categoriaSeleccionada, busqueda]);

  function cambiarImagen(event) {
    event.currentTarget.hidden = true;
  }

  function volverACargar() {
    setError('');
    setCargando(true);
    setIntento((actual) => actual + 1);
  }

  return (
    <section className="client-catalog">
      <header className="catalog-heading">
        <div>
          <span className="eyebrow">DESCUBRE FRESH STYLE</span>
          <h1>Encuentra tu lugar ideal.</h1>
          <p>Explora establecimientos de cuidado personal y conoce sus servicios.</p>
        </div>
        <span className="catalog-count">
          <i className="bi bi-geo-alt" />
          {establecimientos.length} {establecimientos.length === 1 ? 'lugar' : 'lugares'}
        </span>
      </header>

      <div className="catalog-toolbar">
        <label className="catalog-search">
          <i className="bi bi-search" aria-hidden="true" />
          <input
            type="search"
            value={busqueda}
            onChange={(event) => setBusqueda(event.target.value)}
            placeholder="Buscar por nombre, dirección o categoría..."
            aria-label="Buscar establecimientos"
          />
          {busqueda && (
            <button type="button" onClick={() => setBusqueda('')} aria-label="Limpiar búsqueda">
              <i className="bi bi-x-lg" />
            </button>
          )}
        </label>
      </div>

      <div className="catalog-categories" aria-label="Filtrar por categoría">
        <button
          type="button"
          className={`category-filter ${categoriaSeleccionada === 'todos' ? 'is-selected' : ''}`}
          onClick={() => setCategoriaSeleccionada('todos')}
        >
          <span className="category-filter-icon"><i className="bi bi-grid" /></span>
          <strong>Todos</strong>
          <small>{establecimientos.length} lugares</small>
        </button>
        {categorias.map((categoria) => {
          const cantidad = establecimientos.filter(
            (item) => normalizar(item.categoria) === normalizar(categoria)
          ).length;
          return (
            <button
              type="button"
              className={`category-filter ${normalizar(categoriaSeleccionada) === normalizar(categoria) ? 'is-selected' : ''}`}
              key={categoria}
              onClick={() => setCategoriaSeleccionada(categoria)}
            >
              <span className="category-filter-icon">
                <i className={`bi ${categoria.toLowerCase().includes('spa') ? 'bi-flower1' : categoria.toLowerCase().includes('barber') ? 'bi-scissors' : 'bi-stars'}`} />
              </span>
              <strong>{categoria}</strong>
              <small>{cantidad} {cantidad === 1 ? 'lugar' : 'lugares'}</small>
            </button>
          );
        })}
      </div>

      <div className="catalog-results-heading">
        <h2>Negocios para ti</h2>
        {!cargando && <span>{visibles.length} resultados</span>}
      </div>

      {error && (
        <div className="notice notice-error" role="alert">
          {error}
          <button className="catalog-retry" type="button" onClick={volverACargar}>
            Volver a intentar
          </button>
        </div>
      )}

      {cargando ? (
        <div className="empty-state"><span className="spinner-border spinner-border-sm" /> Cargando establecimientos...</div>
      ) : !error && visibles.length === 0 ? (
        <div className="empty-state">
          <span className="empty-state-icon"><i className="bi bi-search" /></span>
          <h2>{establecimientos.length ? 'No encontramos resultados' : 'Aún no hay establecimientos activos'}</h2>
          <p>
            {establecimientos.length
              ? 'Prueba otra búsqueda o selecciona una categoría diferente.'
              : 'Los nuevos negocios aparecerán aquí cuando estén disponibles.'}
          </p>
        </div>
      ) : (
        <div className="business-card-grid">
          {visibles.map((item) => (
            <article className="business-card" key={item.id_establecimiento}>
              <div className="business-card-image">
                <img
                  src={obtenerImagen(item.categoria)}
                  alt=""
                  loading="lazy"
                  onError={cambiarImagen}
                />
                <span className="business-category">{item.categoria || 'Fresh Style'}</span>
                {item.plan_suscripcion === 'pro' && (
                  <span className="business-pro-badge"><i className="bi bi-award-fill" /> Pro</span>
                )}
              </div>
              <div className="business-card-content">
                <h3>{item.nom_est}</h3>
                <p className="business-description">{item.descri || 'Un espacio para tu cuidado personal.'}</p>
                <div className="business-meta">
                  <i className="bi bi-geo-alt" aria-hidden="true" />
                  <span>{item.direccion}</span>
                </div>
                <div className="business-meta">
                  <i className="bi bi-telephone" aria-hidden="true" />
                  <span>{item.tel}</span>
                </div>
                <div className="business-card-footer">
                  <span className="service-count">
                    <i className="bi bi-stars" />
                    {Number(item.cantidad_servicios)} {Number(item.cantidad_servicios) === 1 ? 'servicio' : 'servicios'}
                  </span>
                  {item.precio_desde != null && (
                    <span className="starting-price">
                      Desde ${Number(item.precio_desde).toLocaleString('es-CO')}
                    </span>
                  )}
                </div>
                <Link
                  className="button button-primary business-card-action"
                  to={`/establecimientos/${item.id_establecimiento}`}
                >
                  Ver servicios <i className="bi bi-arrow-right" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
