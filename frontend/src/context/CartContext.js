'use client';

import { createContext, useCallback, useContext, useMemo, useState } from 'react';

const CartContext = createContext(null);

async function showOffcanvas(id) {
  const bootstrap = await import('bootstrap/dist/js/bootstrap.bundle.min.js');
  const element = document.getElementById(id);
  if (!element) return;
  bootstrap.Offcanvas.getOrCreateInstance(element).show();
}

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);

  const addPlan = useCallback(async (plan) => {
    setItems((current) => (
      current.some((item) => item.id === plan.id) ? current : [...current, plan]
    ));
    await showOffcanvas('cartDrawer');
  }, []);

  const removePlan = useCallback((planId) => {
    setItems((current) => current.filter((item) => item.id !== planId));
  }, []);

  const openCart = useCallback(() => showOffcanvas('cartDrawer'), []);

  const total = items.reduce((sum, item) => sum + item.price, 0);

  const value = useMemo(
    () => ({ items, total, addPlan, removePlan, openCart }),
    [items, total, addPlan, removePlan, openCart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart debe usarse dentro de CartProvider');
  }
  return context;
}
