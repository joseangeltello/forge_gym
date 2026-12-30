export default function Cta() {
  return (
    <section className="section section-cta" aria-labelledby="ctaTitle">
      <div className="container">
        <div className="cta-panel reveal">
          <div className="cta-content">
            <span className="eyebrow">Sede única en Bogotá</span>
            <h2 className="section-title" id="ctaTitle">
              Una sede.<br />Cero excusas.
            </h2>
            <p className="lead-muted">
              Ven a conocer Forge Gym y elige el plan que mejor se ajuste a tu ritmo. Nos vemos en la sede.
            </p>
            <div className="hero-actions">
              <a className="btn btn-forge" href="#planes">Elegir mi plan</a>
              <a className="btn btn-ghost" href="#cuenta">Crear mi cuenta</a>
            </div>
          </div>
          <ul className="cta-contact">
            <li><i className="bi bi-geo-alt" aria-hidden="true" /> Bogotá, Colombia</li>
            <li>
              <i className="bi bi-envelope" aria-hidden="true" />{' '}
              <a href="mailto:contacto@forgegym.co">contacto@forgegym.co</a>
            </li>
            <li><i className="bi bi-pin-map" aria-hidden="true" /> Una sola sede</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
