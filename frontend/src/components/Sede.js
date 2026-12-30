export default function Sede() {
  return (
    <section className="section section-intro" id="sede">
      <div className="container">
        <div className="row g-4 g-lg-5 align-items-center">
          <div className="col-lg-6 reveal">
            <span className="eyebrow">01 · La sede</span>
            <h2 className="section-title">
              Una sede.<br />Todo el entrenamiento.
            </h2>
            <p className="lead-muted">
              Forge Gym nace en Bogotá con una idea simple: entrenar en serio no necesita complicaciones. Una sede, cinco zonas y planes claros para que solo te preocupes por entrenar.
            </p>
            <p className="lead-muted">
              Desde el peso libre hasta la recuperación en la zona húmeda, cada espacio está pensado para acompañar tu proceso.
            </p>
            <ul className="check-list">
              <li><i className="bi bi-check2" aria-hidden="true" /> Una sola sede en Bogotá</li>
              <li><i className="bi bi-check2" aria-hidden="true" /> Cinco zonas en un mismo lugar</li>
              <li><i className="bi bi-check2" aria-hidden="true" /> Planes de 3, 6 y 12 meses</li>
              <li><i className="bi bi-check2" aria-hidden="true" /> Sauna y baño turco</li>
            </ul>
            <div className="intro-stats">
              <div className="intro-stat"><strong>5</strong><span>Zonas</span></div>
              <div className="intro-stat"><strong>3</strong><span>Planes</span></div>
              <div className="intro-stat"><strong>1</strong><span>Sede</span></div>
            </div>
          </div>
          <div className="col-lg-6 reveal" style={{ '--d': '.12s' }}>
            <figure className="intro-media">
              <img
                src="/assets/img/musculacion.webp"
                width="1024"
                height="768"
                alt="Zona de musculación con racks, barras y mancuernas en Forge Gym"
                loading="lazy"
              />
              <figcaption className="media-badge">
                <i className="bi bi-geo-alt" aria-hidden="true" /> Bogotá, Colombia
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}
