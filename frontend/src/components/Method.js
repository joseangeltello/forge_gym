import { methodSteps } from '@/data/site';

export default function Method() {
  return (
    <section className="section section-method" aria-labelledby="methodTitle">
      <div className="container">
        <div className="row g-4 g-lg-5 align-items-start">
          <div className="col-lg-4 reveal">
            <span className="eyebrow">Así funciona</span>
            <h2 className="section-title section-title-sm" id="methodTitle">
              Simple.<br />Directo.<br />Sin excusas.
            </h2>
          </div>
          <div className="col-lg-8">
            <div className="row g-4">
              {methodSteps.map((step, index) => (
                <div
                  className="col-md-4 reveal"
                  style={index ? { '--d': `${index * 0.08}s` } : undefined}
                  key={step.number}
                >
                  <div className="method-item">
                    <span className="method-num">{step.number}</span>
                    <h3>{step.title}</h3>
                    <p>{step.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
