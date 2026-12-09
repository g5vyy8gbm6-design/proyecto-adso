import { Link } from 'react-router-dom';

const BENEFICIOS = [
  {
    icono: 'bi-calendar2-check',
    titulo: 'Todo en un solo lugar',
    texto: 'Encuentra especialistas y servicios para tu rutina de cuidado.',
  },
  {
    icono: 'bi-heart',
    titulo: 'A tu manera',
    texto: 'Crea una cuenta como cliente, profesional o administrador de negocio.',
  },
  {
    icono: 'bi-stars',
    titulo: 'Un espacio para crecer',
    texto: 'Conecta con una comunidad que pone el bienestar primero.',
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

      <section className="landing-benefits" aria-labelledby="benefits-title">
        <div className="section-heading">
          <span className="eyebrow">DESCUBRE FRESH STYLE</span>
          <h2 id="benefits-title">Todo lo que necesitas para empezar.</h2>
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

      <footer className="landing-footer">
        <span className="brand-lockup"><span className="brand-mark"><i className="bi bi-stars" /></span>fresh<span className="brand-accent">style</span></span>
        <span>Un espacio para cuidarte y crecer.</span>
      </footer>
    </main>
  );
}
