import { Link } from 'react-router-dom';

const PLANES = [
  {
    id: 'basico',
    nombre: 'Bienestar Básico',
    precio: 'Gratis',
    descripcion: 'Perfecto para comenzar tu presencia digital.',
    beneficios: [
      'Perfil básico de negocio',
      'Hasta 3 profesionales',
      'Sistema de reservas',
      'Notificaciones por correo',
      'Visibilidad estándar',
    ],
  },
  {
    id: 'pro',
    nombre: 'Bienestar Pro',
    precio: '$89.900',
    periodo: '/mes',
    descripcion: 'Para negocios que buscan destacar y crecer.',
    destacado: true,
    beneficios: [
      'Todo lo del plan Básico',
      'Profesionales ilimitados',
      'Sin anuncios de terceros',
      'Prioridad en resultados de búsqueda',
      'Badge Pro destacado',
      'Mayor visibilidad y popularidad',
      'Análisis y estadísticas avanzadas',
      'Soporte prioritario',
    ],
  },
];

const BENEFICIOS = [
  {
    icono: 'bi-heart',
    titulo: 'Para clientes',
    texto: 'Explora establecimientos, compara servicios y solicita una cita en línea.',
  },
  {
    icono: 'bi-scissors',
    titulo: 'Para profesionales',
    texto: 'Conecta con un establecimiento y mantente al tanto de tu solicitud.',
  },
  {
    icono: 'bi-shop',
    titulo: 'Para negocios',
    texto: 'Organiza tu equipo, configura horarios y administra tus servicios.',
  },
];

const PASOS_RESERVA = [
  {
    icono: 'bi-search',
    titulo: 'Encuentra tu lugar',
    texto: 'Explora establecimientos de cuidado personal y sus servicios.',
  },
  {
    icono: 'bi-calendar2-week',
    titulo: 'Elige cuándo ir',
    texto: 'Selecciona un servicio y consulta los horarios disponibles.',
  },
  {
    icono: 'bi-check2-circle',
    titulo: 'Envía tu solicitud',
    texto: 'El negocio recibe tu reserva y confirma la cita.',
  },
];

export default function LandingPage() {
  return (
    <main className="landing-page">
      <section className="landing-hero">
        <div className="landing-copy">
          <span className="eyebrow"><i className="bi bi-stars" /> BIENESTAR, A TU MANERA</span>
          <h1>Haz espacio para sentirte <span>bien.</span></h1>
          <p>
            Fresh Style conecta a personas, profesionales y negocios de cuidado personal
            en un solo lugar.
          </p>
          <div className="landing-actions">
            <Link className="button button-primary" to="/registro">
              Crear mi cuenta <i className="bi bi-arrow-right" aria-hidden="true" />
            </Link>
            <Link className="button button-soft" to="/login">Ya tengo una cuenta</Link>
          </div>
          <div className="landing-note">
            <i className="bi bi-check2-circle" aria-hidden="true" />
            Una comunidad para clientes, profesionales y negocios locales.
          </div>
        </div>
        <div className="landing-art" aria-hidden="true">
          <div className="landing-art-orbit landing-art-orbit-one" />
          <div className="landing-art-orbit landing-art-orbit-two" />
          <div className="landing-art-card">
            <div className="landing-art-top"><span /><span /><span /></div>
            <div className="landing-art-icon"><i className="bi bi-flower1" /></div>
            <span className="landing-art-label">TU BIENESTAR</span>
            <strong>Un buen momento<br />empieza contigo.</strong>
            <div className="landing-art-line" />
            <div className="landing-art-caption"><i className="bi bi-sparkle" /> Fresh Style</div>
          </div>
          <div className="floating-note"><i className="bi bi-heart-fill" /> Hecho para ti</div>
        </div>
      </section>

      <section className="subscription-plans" aria-labelledby="plans-title">
        <div className="section-heading">
          <span className="eyebrow">ELIGE TU PLAN</span>
          <h2 id="plans-title">Crecemos a tu ritmo.</h2>
          <p>Selecciona un plan antes de crear tu cuenta de negocio. Puedes comparar todas las ventajas.</p>
        </div>
        <div className="subscription-grid">
          {PLANES.map((plan) => (
            <article className={`subscription-card ${plan.destacado ? 'is-featured' : ''}`} key={plan.id}>
              {plan.destacado && <span className="subscription-badge">Más popular</span>}
              <h3>{plan.nombre}</h3>
              <div className="subscription-price">
                <strong>{plan.precio}</strong>
                {plan.periodo && <span>{plan.periodo}</span>}
              </div>
              <p>{plan.descripcion}</p>
              <ul>
                {plan.beneficios.map((beneficio) => (
                  <li key={beneficio}><i className="bi bi-check2" /> {beneficio}</li>
                ))}
              </ul>
              <Link
                className={`button ${plan.destacado ? 'button-primary' : 'button-soft'} subscription-action`}
                to={`/registro?plan=${plan.id}&rol=admin`}
              >
                {plan.id === 'basico' ? 'Registrarse gratis' : 'Elegir plan Pro'}
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className="landing-benefits" aria-labelledby="benefits-title">
        <div className="section-heading">
          <span className="eyebrow">UN ESPACIO PARA CADA PERSONA</span>
          <h2 id="benefits-title">Fresh Style crece contigo.</h2>
        </div>
        <div className="benefit-grid">
          {BENEFICIOS.map((beneficio) => (
            <article className="benefit-card" key={beneficio.titulo}>
              <span className="benefit-icon"><i className={`bi ${beneficio.icono}`} /></span>
              <h3>{beneficio.titulo}</h3>
              <p>{beneficio.texto}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="landing-journey" aria-labelledby="journey-title">
        <div className="journey-heading">
          <span className="eyebrow">TU PRÓXIMA CITA, MÁS CERCA</span>
          <h2 id="journey-title">Cuidarte puede ser así de sencillo.</h2>
          <p>Encuentra un servicio, revisa su disponibilidad y envía tu solicitud desde un mismo lugar.</p>
        </div>
        <ol className="landing-steps">
          {PASOS_RESERVA.map((paso, index) => (
            <li className="landing-step" key={paso.titulo}>
              <span className="landing-step-number">{String(index + 1).padStart(2, '0')}</span>
              <span className="landing-step-icon"><i className={`bi ${paso.icono}`} aria-hidden="true" /></span>
              <h3>{paso.titulo}</h3>
              <p>{paso.texto}</p>
            </li>
          ))}
        </ol>
        <div className="landing-cta">
          <div>
            <span className="eyebrow">EMPIEZA HOY</span>
            <h2>Tu próximo momento de bienestar te espera.</h2>
          </div>
          <Link className="button button-primary" to="/registro">
            Crear mi cuenta <i className="bi bi-arrow-right" aria-hidden="true" />
          </Link>
        </div>
      </section>

      <footer className="landing-footer">
        <span className="brand-lockup"><span className="brand-mark"><i className="bi bi-stars" /></span>fresh<span className="brand-accent">style</span></span>
        <span>Un espacio para cuidarte, conectar y crecer.</span>
      </footer>
    </main>
  );
}
