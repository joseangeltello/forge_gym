import Brand from '@/components/Brand';

const explore = [
  { href: '#sede', label: 'La sede' },
  { href: '#zonas', label: 'Zonas' },
  { href: '#planes', label: 'Planes' },
  { href: '#cuenta', label: 'Mi cuenta' }
];

export default function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="row gy-5">
          <div className="col-lg-5">
            <Brand className="footer-brand" />
            <p className="footer-tagline">
              Forja tu mejor versión. Entrenamiento, constancia y recuperación en una sola sede en Bogotá.
            </p>
            <div className="footer-social">
              <a href="https://instagram.com" aria-label="Forge Gym en Instagram">
                <i className="bi bi-instagram" aria-hidden="true" />
              </a>
              <a href="https://facebook.com" aria-label="Forge Gym en Facebook">
                <i className="bi bi-facebook" aria-hidden="true" />
              </a>
              <a href="https://www.tiktok.com" aria-label="Forge Gym en TikTok">
                <i className="bi bi-tiktok" aria-hidden="true" />
              </a>
            </div>
          </div>
          <div className="col-6 col-lg-2">
            <h3 className="footer-title">Explorar</h3>
            <ul className="footer-links">
              {explore.map((link) => (
                <li key={link.href}><a href={link.href}>{link.label}</a></li>
              ))}
            </ul>
          </div>
          <div className="col-6 col-lg-2">
            <h3 className="footer-title">Legal</h3>
            <ul className="footer-links">
              <li><a href="#cuenta">Términos y condiciones</a></li>
              <li><a href="#cuenta">Privacidad</a></li>
              <li><a href="#cuenta">Tratamiento de datos</a></li>
            </ul>
          </div>
          <div className="col-lg-3">
            <h3 className="footer-title">Contacto</h3>
            <ul className="footer-links footer-contact">
              <li><i className="bi bi-geo-alt" aria-hidden="true" /> Bogotá D.C., Colombia</li>
              <li>
                <i className="bi bi-envelope" aria-hidden="true" />{' '}
                <a href="mailto:contacto@forgegym.co">contacto@forgegym.co</a>
              </li>
              <li><i className="bi bi-pin-map" aria-hidden="true" /> Sede única</li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© <span id="year">{year}</span> Forge Gym. Todos los derechos reservados.</p>
          <p>Hecho en Bogotá · Precios en COP</p>
        </div>
      </div>
    </footer>
  );
}
