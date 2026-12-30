export default function Hero() {
  return (
    <section className="hero" id="inicio">
      <div className="hero-bg" aria-hidden="true">
        <img src="/assets/img/hero.webp" width="1792" height="1024" alt="" fetchPriority="high" />
      </div>
      <div className="container hero-inner">
        <div className="hero-content reveal">
          <span className="eyebrow eyebrow-light">
            Bogotá <span className="dot" aria-hidden="true" /> Sede única
          </span>
          <h1 className="hero-title">
            <span className="d-block">Forja tu</span>
            <span className="d-block text-ember">mejor versión.</span>
          </h1>
          <p className="hero-lead">
            Musculación, cardio, funcional, clases grupales y zona húmeda. Todo en una sola sede en Bogotá, con planes de 3, 6 y 12 meses.
          </p>
          <div className="hero-actions">
            <a className="btn btn-forge btn-lg" href="#planes">
              Ver planes <i className="bi bi-arrow-right" aria-hidden="true" />
            </a>
            <a className="btn btn-ghost btn-lg" href="#zonas">Explorar la sede</a>
          </div>
          <ul className="hero-meta">
            <li><i className="bi bi-grid-3x3-gap" aria-hidden="true" /> 5 zonas</li>
            <li><i className="bi bi-people" aria-hidden="true" /> Clases grupales</li>
            <li><i className="bi bi-droplet-half" aria-hidden="true" /> Sauna y turco</li>
          </ul>
        </div>
      </div>
      <a className="hero-scroll" href="#sede" aria-label="Bajar a la sección de la sede">
        <span>Conoce más</span>
        <i className="bi bi-arrow-down" aria-hidden="true" />
      </a>
    </section>
  );
}
