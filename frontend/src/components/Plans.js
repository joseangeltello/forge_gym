'use client';

import { plans } from '@/data/site';
import { useCart } from '@/context/CartContext';

export default function Plans() {
  const { items, addPlan, openCart } = useCart();

  return (
    <section className="section section-plans" id="planes">
      <div className="container">
        <div className="section-head text-center mx-auto reveal">
          <span className="eyebrow eyebrow-center">03 · Membresías</span>
          <h2 className="section-title">
            Elige cuánto tiempo<br />quieres forjar.
          </h2>
          <p className="lead-muted mx-auto">
            Un solo pago por todo el periodo. Elige el plan que mejor se ajuste a tu ritmo y entrena en todas las zonas de la sede.
          </p>
        </div>

        <div className="row g-4 justify-content-center align-items-stretch">
          {plans.map((plan, index) => {
            const inCart = items.some((item) => item.id === plan.id);
            return (
              <div
                className="col-md-6 col-lg-4 reveal"
                style={index ? { '--d': `${index * 0.08}s` } : undefined}
                key={plan.id}
              >
                <article className={plan.featured ? 'plan-card is-featured' : 'plan-card'}>
                  {plan.badge && (
                    <span className={plan.featured ? 'plan-badge' : 'plan-badge plan-badge-alt'}>
                      {plan.badge}
                    </span>
                  )}
                  <header className="plan-head">
                    <span className="plan-eyebrow">Membresía</span>
                    <h3>{plan.title}</h3>
                    <p>{plan.description}</p>
                  </header>
                  <div className="plan-price">
                    <span className="plan-currency">$</span>
                    <span className="plan-amount">{plan.amount}</span>
                    <span className="plan-cop">COP</span>
                  </div>
                  <p className="plan-monthly">{plan.monthly}</p>
                  <p className="plan-saving">
                    {plan.featured || plan.badge === 'Mejor precio' ? (
                      <i className="bi bi-graph-down-arrow" aria-hidden="true" />
                    ) : null}
                    {' '}{plan.saving}
                  </p>
                  <ul className="plan-features">
                    {plan.features.map((feature) => (
                      <li key={feature}>
                        <i className="bi bi-check2" aria-hidden="true" /> {feature}
                      </li>
                    ))}
                  </ul>
                  <button
                    className={`btn btn-plan${plan.featured ? ' btn-plan-featured' : ''}${inCart ? ' is-added' : ''}`}
                    type="button"
                    aria-label={inCart ? `${plan.name} está en tu carrito. Abrir carrito.` : `Comprar ${plan.name}`}
                    onClick={() => (inCart ? openCart() : addPlan(plan))}
                  >
                    {inCart ? (
                      <><i className="bi bi-check2-circle" aria-hidden="true" /> En tu carrito</>
                    ) : (
                      <>Comprar plan <i className="bi bi-arrow-right" aria-hidden="true" /></>
                    )}
                  </button>
                  <p className="plan-footnote">Pago único · Precio en COP</p>
                </article>
              </div>
            );
          })}
        </div>

        <p className="plans-note reveal">
          Todos los planes incluyen acceso a las cinco zonas de la sede. Precios en pesos colombianos (COP).
        </p>
      </div>
    </section>
  );
}
