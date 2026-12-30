import { zones } from '@/data/site';

export default function Zones() {
  return (
    <section className="section section-zones" id="zonas">
      <div className="container">
        <div className="section-head row g-4 align-items-end">
          <div className="col-lg-7 reveal">
            <span className="eyebrow">02 · Zonas</span>
            <h2 className="section-title">
              Cinco zonas.<br />Una sola cuota.
            </h2>
          </div>
          <div className="col-lg-5 reveal" style={{ '--d': '.1s' }}>
            <p className="lead-muted mb-0">
              Del peso libre a la recuperación: recorre todo lo que encontrarás en nuestra sede de Bogotá.
            </p>
          </div>
        </div>

        <div className="row g-4">
          {zones.map((zone, index) => (
            <div
              className={zone.wide ? 'col-md-6 col-lg-6 reveal' : 'col-md-6 col-lg-4 reveal'}
              style={index % 2 === 1 ? { '--d': '.08s' } : undefined}
              key={zone.id}
            >
              <article className={zone.wide ? 'zone-card zone-card-wide' : 'zone-card'}>
                <div className="zone-media">
                  <img src={zone.image} width="1024" height="768" alt={zone.alt} loading="lazy" />
                </div>
                <span className="zone-index">{zone.index}</span>
                <div className="zone-body">
                  <h3>{zone.title}</h3>
                  <p>{zone.text}</p>
                  <ul className="tag-list">
                    {zone.tags.map((tag) => <li key={tag}>{tag}</li>)}
                  </ul>
                </div>
              </article>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
