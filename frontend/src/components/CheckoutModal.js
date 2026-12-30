'use client';

import { useState } from 'react';
import { formatCop } from '@/lib/format';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';

export default function CheckoutModal() {
  const { items, total } = useCart();
  const { user } = useAuth();
  const [notice, setNotice] = useState('');

  return (
    <div className="modal fade" id="checkoutModal" tabIndex="-1" aria-labelledby="checkoutTitle" aria-hidden="true">
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content">
          <div className="modal-header">
            <h2 className="modal-title" id="checkoutTitle">Confirmar pago</h2>
            <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Cerrar" />
          </div>
          <div className="modal-body">
            <p className="modal-kicker">Resumen de compra</p>
            <ul className="checkout-list" id="checkoutItems">
              {items.map((item) => (
                <li key={item.id}>
                  <span>{item.name}</span>
                  <strong>{formatCop(item.price)}</strong>
                </li>
              ))}
            </ul>
            <div className="checkout-total">
              <span>Total a pagar</span>
              <strong id="checkoutTotal">{formatCop(total)}</strong>
            </div>
            <div className="checkout-user">
              <i className="bi bi-person-circle" aria-hidden="true" />
              <div>
                <span>Comprando como</span>
                <strong id="checkoutUser">{user ? user.nombre : 'Invitado'}</strong>
              </div>
            </div>
            <p className="checkout-demo">
              <i className="bi bi-info-circle" aria-hidden="true" />
              {notice || 'El cobro se conectará al backend en el módulo de pagos. Aquí no se realiza ningún cargo.'}
            </p>
          </div>
          <div className="modal-footer" id="checkoutFooter">
            <button type="button" className="btn btn-ghost" data-bs-dismiss="modal">Cancelar</button>
            <button type="button" className="btn btn-forge" id="payBtn" onClick={() => setNotice('El pago todavía no está disponible. Elige ese módulo cuando quieras conectarlo.')}>
              Pagar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
