'use client';

import Brand from '@/components/Brand';
import { navLinks } from '@/data/site';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { firstName, initials } from '@/lib/user';

export default function SiteHeader() {
  const { items } = useCart();
  const { user, logout } = useAuth();
  const count = items.length;

  return (
    <header className="site-header" id="siteHeader">
      <nav className="navbar navbar-expand-lg navbar-dark" aria-label="Navegación principal">
        <div className="container">
          <Brand />

          <div className="header-actions">
            <button
              className="cart-btn"
              id="cartToggle"
              type="button"
              data-bs-toggle="offcanvas"
              data-bs-target="#cartDrawer"
              aria-controls="cartDrawer"
              aria-label="Abrir carrito de compras"
            >
              <i className="bi bi-bag" aria-hidden="true" />
              <span className="cart-count" id="cartCount" hidden={count === 0}>
                {count}
              </span>
            </button>
            <div id="navAccount">
              {user ? (
                <div className="dropdown">
                  <button className="account-chip dropdown-toggle" type="button" data-bs-toggle="dropdown" aria-expanded="false" aria-label="Abrir menú de tu cuenta">
                    <span className="avatar avatar-sm" aria-hidden="true">{initials(user.nombre)}</span>
                    <span className="account-name d-none d-md-inline">{firstName(user.nombre)}</span>
                  </button>
                  <ul className="dropdown-menu dropdown-menu-end">
                    <li>
                      <div className="dropdown-user">
                        <strong>{user.nombre}</strong>
                        <span>{user.email}</span>
                      </div>
                    </li>
                    <li><a className="dropdown-item" href="#cuenta"><i className="bi bi-person" aria-hidden="true" /> Mi cuenta</a></li>
                    <li>
                      <button className="dropdown-item" type="button" onClick={logout}>
                        <i className="bi bi-box-arrow-right" aria-hidden="true" /> Cerrar sesión
                      </button>
                    </li>
                  </ul>
                </div>
              ) : (
                <a className="account-link" href="#cuenta">
                  <i className="bi bi-person" aria-hidden="true" />
                  <span className="d-none d-md-inline">Ingresar</span>
                </a>
              )}
            </div>
          </div>

          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#mainNav"
            aria-controls="mainNav"
            aria-expanded="false"
            aria-label="Abrir menú de navegación"
          >
            <span className="navbar-toggler-icon" />
          </button>

          <div className="collapse navbar-collapse" id="mainNav">
            <ul className="navbar-nav ms-auto me-lg-4">
              {navLinks.map((link) => (
                <li className="nav-item" key={link.href}>
                  <a className="nav-link" href={link.href}>{link.label}</a>
                </li>
              ))}
            </ul>
            <a className="btn btn-forge btn-nav d-none d-lg-inline-flex" href="#planes">
              Únete ahora
            </a>
          </div>
        </div>
      </nav>
    </header>
  );
}
