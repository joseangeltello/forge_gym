'use client';

import { formatCop } from '@/lib/format';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';

export default function CartDrawer() {
  const { items, total, removePlan } = useCart();
  const { user } = useAuth();
  const hasItems = items.length > 0;

  async function openCheckout() {
    const bootstrap = await import('bootstrap/dist/js/bootstrap.bundle.min.js');
    const drawer = document.getElementById('cartDrawer');
    bootstrap.Offcanvas.getInstance(drawer)?.hide();

    if (!user) {
      window.location.hash = 'cuenta';
      return;
    }

    const modal = document.getElementById('checkoutModal');
    if (modal) bootstrap.Modal.getOrCreateInstance(modal).show();
  }

  return (
    <div className="offcanvas offcanvas-end cart-drawer" tabIndex="-1" id="cartDrawer" aria-labelledby="cartDrawerLabel">
      <div className="offcanvas-header">
        <div>
          <span className="eyebrow">Tu selección</span>
          <h2 className="cart-title" id="cartDrawerLabel">
            Carrito {hasItems ? <span id="cartDrawerCount">({items.length})</span> : null}
          </h2>
        </div>
        <button type="button" className="btn-close" data-bs-dismiss="offcanvas" aria-label="Cerrar carrito" />
      </div>
      <div className="offcanvas-body">
        <div className="cart-items" id="cartItems" hidden={!hasItems}>
          {items.map((item) => (
            <article className="cart-item" key={item.id}>
              <div className="cart-item-main">
                <span className="cart-item-tag">Membresía · {item.months} meses</span>
                <h3>{item.name}</h3>
                <p>Acceso a todas las zonas de la sede.</p>
              </div>
              <div className="cart-item-price">{formatCop(item.price)}</div>
              <button
                type="button"
                className="cart-remove"
                aria-label={`Quitar ${item.name} del carrito`}
                onClick={() => removePlan(item.id)}
              >
                <i className="bi bi-trash3" aria-hidden="true" /> Quitar
              </button>
            </article>
          ))}
        </div>
        <div className="cart-empty" id="cartEmpty" hidden={hasItems}>
          <div className="empty-icon"><i className="bi bi-bag" aria-hidden="true" /></div>
          <h3>Tu carrito está vacío</h3>
          <p>Elige un plan para empezar a entrenar.</p>
          <a href="#planes" className="btn btn-ghost" data-bs-dismiss="offcanvas">Ver planes</a>
        </div>
        <div className="cart-footer" id="cartFooter" hidden={!hasItems}>
          <div className="cart-total-row">
            <span>Total</span>
            <strong id="cartTotal">{formatCop(total)}</strong>
          </div>
          <div className={user ? 'cart-auth is-ok' : 'cart-auth'} id="cartAuthNote">
            <i className={user ? 'bi bi-shield-check' : 'bi bi-info-circle'} aria-hidden="true" />
            {user ? (
              <span>Comprando como <strong>{user.nombre}</strong>. Tu sesión está activa.</span>
            ) : (
              <span>Necesitas una cuenta activa para confirmar el pago.</span>
            )}
          </div>
          <button className="btn btn-forge w-100" type="button" id="checkoutBtn" onClick={openCheckout}>
            {user ? 'Confirmar pago' : 'Ingresar para pagar'}
          </button>
          <p className="cart-small">Pago único por el periodo del plan. Precios en COP.</p>
        </div>
      </div>
    </div>
  );
}
