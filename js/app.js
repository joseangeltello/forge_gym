/* ============================================================
   FORGE GYM — Lógica de la landing
   Demo front-end: usuarios, sesión, carrito y órdenes se guardan
   en localStorage. En producción, autenticación y pagos deben
   gestionarse en un backend seguro.
   ============================================================ */

(() => {
  'use strict';

  const STORAGE = {
    users: 'forge.users.v1',
    session: 'forge.session.v1',
    cart: 'forge.cart.v1',
    orders: 'forge.orders.v1'
  };

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const money = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });
  const longDate = new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'long', year: 'numeric' });

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
  const on = (element, type, handler, options) => element && element.addEventListener(type, handler, options);
  const delay = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));

  const escapeHtml = (value = '') => String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[char]));

  const readStore = (key, fallback) => {
    try {
      const raw = window.localStorage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (error) {
      return fallback;
    }
  };

  const writeStore = (key, value) => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.warn('Forge Gym: no se pudo guardar en este navegador.', error);
    }
  };

  const removeStore = (key) => {
    try {
      window.localStorage.removeItem(key);
    } catch (error) {
      /* almacenamiento no disponible */
    }
  };

  /* ---------- Estado ---------- */
  const storedUsers = readStore(STORAGE.users, []);
  let users = Array.isArray(storedUsers)
    ? storedUsers.filter((user) => user && typeof user.email === 'string' && typeof user.passHash === 'string')
    : [];

  const storedSession = readStore(STORAGE.session, null);
  let session = storedSession && typeof storedSession.userId === 'string' ? storedSession : null;

  const storedCart = readStore(STORAGE.cart, []);
  let cart = Array.isArray(storedCart)
    ? storedCart.filter((item) =>
        item &&
        typeof item.id === 'string' &&
        typeof item.name === 'string' &&
        Number.isFinite(Number(item.price)) &&
        Number.isFinite(Number(item.months))
      ).map((item) => ({
        id: item.id,
        name: item.name,
        price: Number(item.price),
        months: Number(item.months)
      })).slice(0, 3)
    : [];

  const storedOrders = readStore(STORAGE.orders, []);
  let orders = Array.isArray(storedOrders)
    ? storedOrders.filter((order) => order && typeof order.id === 'string' && Array.isArray(order.items))
    : [];

  const cartTotal = () => cart.reduce((total, item) => total + item.price, 0);
  const getCurrentUser = () => (session ? users.find((user) => user.id === session.userId) || null : null);

  if (session && !getCurrentUser()) {
    session = null;
    removeStore(STORAGE.session);
  }

  /* ---------- Elementos ---------- */
  const header = $('#siteHeader');
  const cartDrawerEl = $('#cartDrawer');
  const cartToggle = $('#cartToggle');
  const checkoutModalEl = $('#checkoutModal');
  const registerForm = $('#registerForm');
  const loginForm = $('#loginForm');
  const registerAlert = $('#registerAlert');
  const loginAlert = $('#loginAlert');
  const authNotice = $('#authNotice');

  /* ---------- Utilidades de autenticación ---------- */
  const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
  const isFullName = (value) => {
    const normalized = String(value).trim();
    const parts = normalized.split(/\s+/).filter(Boolean);
    return parts.length >= 2 && /^[\p{L}][\p{L}\s'.-]{4,79}$/u.test(normalized);
  };

  function normalizePhone(raw) {
    return String(raw)
      .replace(/[\s().-]/g, '')
      .replace(/^\+?57/, '')
      .replace(/^0+/, '');
  }

  function formatPhone(digits) {
    if (!digits) return '—';
    return `+57 ${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`;
  }

  function getInitials(name) {
    const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return 'FG';
    const first = parts[0][0] || '';
    const last = parts.length > 1 ? parts[parts.length - 1][0] : '';
    return `${first}${last}`.toUpperCase();
  }

  function firstName(name) {
    return String(name || '').trim().split(/\s+/)[0] || 'atleta';
  }

  async function hashPassword(password) {
    const data = new TextEncoder().encode(`forge::${password}`);
    if (window.crypto && window.crypto.subtle) {
      try {
        const digest = await window.crypto.subtle.digest('SHA-256', data);
        return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
      } catch (error) {
        console.warn('Forge Gym: SHA-256 no disponible, usando hash local de demostración.');
      }
    }
    let hash = 2166136261;
    for (const byte of data) {
      hash ^= byte;
      hash = Math.imul(hash, 16777619);
    }
    return `fallback-${(hash >>> 0).toString(16)}`;
  }

  function makeId(prefix) {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
      return `${prefix}-${window.crypto.randomUUID()}`;
    }
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  }

  function makeOrderId() {
    const stamp = Date.now().toString(36).toUpperCase().slice(-5);
    const random = Math.random().toString(36).slice(2, 5).toUpperCase();
    return `FRG-${stamp}${random}`;
  }

  function formatOrderDate(iso) {
    const date = new Date(iso);
    return Number.isNaN(date.getTime()) ? '—' : longDate.format(date);
  }

  /* ---------- Alertas y validación ---------- */
  function showAlert(element, message) {
    if (!element) return;
    element.innerHTML = `<i class="bi bi-exclamation-triangle" aria-hidden="true"></i><span>${escapeHtml(message)}</span>`;
    element.hidden = false;
  }

  function hideAlert(element) {
    if (!element) return;
    element.hidden = true;
    element.innerHTML = '';
  }

  function fieldFeedback(input) {
    return input.closest('.field')?.querySelector('.invalid-feedback') || null;
  }

  function setFieldError(input, message) {
    if (!input) return;
    input.classList.add('is-invalid');
    input.setAttribute('aria-invalid', 'true');
    const feedback = fieldFeedback(input);
    if (feedback) {
      feedback.textContent = message;
      feedback.classList.add('d-block');
    }
  }

  function clearFieldError(input) {
    if (!input) return;
    input.classList.remove('is-invalid');
    input.removeAttribute('aria-invalid');
    const feedback = fieldFeedback(input);
    if (feedback) {
      feedback.textContent = '';
      feedback.classList.remove('d-block');
    }
  }

  function resetFormState(form) {
    if (!form) return;
    $$('.is-invalid', form).forEach(clearFieldError);
  }

  function focusFirstInvalid(form) {
    const firstInvalid = $('.is-invalid', form);
    if (firstInvalid) firstInvalid.focus();
  }

  function setButtonLoading(button, loading, label = 'Procesando…') {
    if (!button) return;
    if (loading) {
      button.dataset.originalHtml = button.innerHTML;
      button.disabled = true;
      button.classList.add('is-loading');
      button.innerHTML = `<span class="spinner-border spinner-border-sm" aria-hidden="true"></span> ${escapeHtml(label)}`;
    } else {
      button.disabled = false;
      button.classList.remove('is-loading');
      if (button.dataset.originalHtml) {
        button.innerHTML = button.dataset.originalHtml;
        delete button.dataset.originalHtml;
      }
    }
  }

  /* ---------- Notificaciones ---------- */
  function showToast(title, message, delayMs = 4200) {
    const container = $('#toastContainer');
    if (!container || !window.bootstrap) return;

    // Una sola notificación a la vez: evita apilar avisos y tapar contenido.
    $$('.toast', container).forEach((el) => {
      const active = window.bootstrap.Toast.getInstance(el);
      if (active) active.dispose();
      el.remove();
    });

    const toastEl = document.createElement('div');
    toastEl.className = 'toast forge-toast';
    toastEl.setAttribute('role', 'status');
    toastEl.setAttribute('aria-live', 'polite');
    toastEl.setAttribute('aria-atomic', 'true');
    toastEl.innerHTML = `
      <div class="toast-header">
        <i class="bi bi-lightning-charge-fill" aria-hidden="true"></i>
        <strong class="me-auto">${escapeHtml(title)}</strong>
        <button type="button" class="btn-close" data-bs-dismiss="toast" aria-label="Cerrar notificación"></button>
      </div>
      <div class="toast-body">${escapeHtml(message)}</div>`;

    container.appendChild(toastEl);
    const toast = window.bootstrap.Toast.getOrCreateInstance(toastEl, { delay: delayMs, autohide: true });
    toastEl.addEventListener('hidden.bs.toast', () => toastEl.remove());
    toast.show();
  }

  /* ---------- Render: cabecera ---------- */
  function renderNav() {
    const navAccount = $('#navAccount');
    if (!navAccount) return;
    const user = getCurrentUser();

    if (!user) {
      navAccount.innerHTML = `
        <a class="account-link" href="#cuenta">
          <i class="bi bi-person" aria-hidden="true"></i>
          <span class="d-none d-md-inline">Ingresar</span>
        </a>`;
      return;
    }

    navAccount.innerHTML = `
      <div class="dropdown">
        <button class="account-chip dropdown-toggle" type="button" data-bs-toggle="dropdown" aria-expanded="false" aria-label="Abrir menú de tu cuenta">
          <span class="avatar avatar-sm" aria-hidden="true">${escapeHtml(getInitials(user.name))}</span>
          <span class="account-name d-none d-md-inline">${escapeHtml(firstName(user.name))}</span>
        </button>
        <ul class="dropdown-menu dropdown-menu-end">
          <li>
            <div class="dropdown-user">
              <strong>${escapeHtml(user.name)}</strong>
              <span>${escapeHtml(user.email)}</span>
            </div>
          </li>
          <li><a class="dropdown-item" href="#cuenta"><i class="bi bi-person" aria-hidden="true"></i> Mi cuenta</a></li>
          <li><button class="dropdown-item" type="button" data-action="logout"><i class="bi bi-box-arrow-right" aria-hidden="true"></i> Cerrar sesión</button></li>
        </ul>
      </div>`;
  }

  /* ---------- Render: cuenta / sesión ---------- */
  function renderAuthUI() {
    const user = getCurrentUser();
    const authCard = $('#authCard');
    const sessionPanel = $('#sessionPanel');
    if (!authCard || !sessionPanel) return;

    hideAlert(authNotice);

    if (!user) {
      authCard.hidden = false;
      sessionPanel.hidden = true;
      sessionPanel.innerHTML = '';
      return;
    }

    authCard.hidden = true;
    sessionPanel.hidden = false;
    sessionPanel.innerHTML = sessionTemplate(user);
  }

  function sessionTemplate(user) {
    const userOrders = orders
      .filter((order) => order.userId === user.id)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    const ordersHtml = userOrders.length
      ? `<ul class="order-list">${userOrders.map((order) => `
          <li class="order-item">
            <div>
              <strong>${escapeHtml(order.items.map((item) => item.name).join(' + '))}</strong>
              <span>${escapeHtml(formatOrderDate(order.createdAt))} · Orden ${escapeHtml(order.id)}</span>
            </div>
            <b>${money.format(Number(order.total) || 0)}</b>
          </li>`).join('')}</ul>`
      : '<p class="orders-empty">Cuando confirmes un plan, aparecerá aquí.</p>';

    return `
      <div class="session-card">
        <div class="session-head">
          <span class="avatar" aria-hidden="true">${escapeHtml(getInitials(user.name))}</span>
          <div class="session-info">
            <span class="status-pill"><i class="bi bi-check2-circle" aria-hidden="true"></i> Sesión activa</span>
            <h3>${escapeHtml(user.name)}</h3>
            <p>${escapeHtml(user.email)} · ${escapeHtml(formatPhone(user.phone))}</p>
          </div>
        </div>
        <div class="session-actions">
          <button type="button" class="btn btn-forge" data-open-cart>
            <i class="bi bi-bag" aria-hidden="true"></i> Ir al carrito
          </button>
          <button type="button" class="btn btn-ghost" data-action="logout">
            <i class="bi bi-box-arrow-right" aria-hidden="true"></i> Cerrar sesión
          </button>
        </div>
        <div class="orders-block">
          <div class="orders-head">
            <h4>Mis compras</h4>
            <span class="orders-count">${userOrders.length} ${userOrders.length === 1 ? 'compra' : 'compras'}</span>
          </div>
          ${ordersHtml}
        </div>
      </div>`;
  }

  /* ---------- Render: carrito ---------- */
  function persistCart() {
    writeStore(STORAGE.cart, cart);
  }

  function renderCartBadge(pulse = false) {
    const badge = $('#cartCount');
    if (!badge) return;
    const count = cart.length;
    badge.textContent = String(count);
    badge.hidden = count === 0;
    if (cartToggle) {
      cartToggle.setAttribute(
        'aria-label',
        count ? `Abrir carrito de compras, ${count} ${count === 1 ? 'plan' : 'planes'}` : 'Abrir carrito de compras'
      );
    }
    const drawerCount = $('#cartDrawerCount');
    if (drawerCount) drawerCount.textContent = count ? `(${count})` : '';

    if (pulse && count) {
      badge.classList.remove('is-pulsing');
      void badge.offsetWidth;
      badge.classList.add('is-pulsing');
    }
  }

  function renderCart({ pulse = false } = {}) {
    const itemsEl = $('#cartItems');
    const emptyEl = $('#cartEmpty');
    const footerEl = $('#cartFooter');
    if (!itemsEl || !emptyEl || !footerEl) return;

    renderCartBadge(pulse);

    if (!cart.length) {
      itemsEl.innerHTML = '';
      itemsEl.hidden = true;
      emptyEl.hidden = false;
      footerEl.hidden = true;
      return;
    }

    itemsEl.hidden = false;
    emptyEl.hidden = true;
    footerEl.hidden = false;
    itemsEl.innerHTML = cart.map((item) => `
      <article class="cart-item">
        <div class="cart-item-main">
          <span class="cart-item-tag">Membresía · ${item.months} meses</span>
          <h3>${escapeHtml(item.name)}</h3>
          <p>Acceso a todas las zonas de la sede.</p>
        </div>
        <div class="cart-item-price">${money.format(item.price)}</div>
        <button type="button" class="cart-remove" data-remove-plan="${escapeHtml(item.id)}" aria-label="Quitar ${escapeHtml(item.name)} del carrito">
          <i class="bi bi-trash3" aria-hidden="true"></i> Quitar
        </button>
      </article>`).join('');

    const totalEl = $('#cartTotal');
    if (totalEl) totalEl.textContent = money.format(cartTotal());

    const authNote = $('#cartAuthNote');
    const checkoutBtn = $('#checkoutBtn');
    const user = getCurrentUser();

    if (user) {
      if (authNote) {
        authNote.className = 'cart-auth is-ok';
        authNote.innerHTML = `<i class="bi bi-shield-check" aria-hidden="true"></i><span>Comprando como <strong>${escapeHtml(user.name)}</strong>. Tu sesión está activa.</span>`;
      }
      if (checkoutBtn) checkoutBtn.innerHTML = '<i class="bi bi-lock-fill" aria-hidden="true"></i> Confirmar pago';
    } else {
      if (authNote) {
        authNote.className = 'cart-auth';
        authNote.innerHTML = '<i class="bi bi-info-circle" aria-hidden="true"></i><span>Necesitas una cuenta activa para confirmar el pago.</span>';
      }
      if (checkoutBtn) checkoutBtn.innerHTML = 'Registrarme para pagar <i class="bi bi-arrow-right" aria-hidden="true"></i>';
    }
  }

  function updatePlanButtons() {
    $$('[data-plan-card]').forEach((card) => {
      const button = $('[data-add-plan]', card);
      if (!button) return;
      const inCart = cart.some((item) => item.id === card.dataset.plan);
      button.classList.toggle('is-added', inCart);
      button.innerHTML = inCart
        ? '<i class="bi bi-check2-circle" aria-hidden="true"></i> En tu carrito'
        : 'Comprar plan <i class="bi bi-arrow-right" aria-hidden="true"></i>';
      button.setAttribute(
        'aria-label',
        inCart ? `${card.dataset.name} está en tu carrito. Abrir carrito.` : `Comprar ${card.dataset.name}`
      );
    });
  }

  function openCart() {
    if (!window.bootstrap || !cartDrawerEl) return;
    window.bootstrap.Offcanvas.getOrCreateInstance(cartDrawerEl).show();
  }

  function addPlanToCart(button) {
    const card = button.closest('[data-plan-card]');
    if (!card) return;

    const plan = {
      id: card.dataset.plan,
      name: card.dataset.name,
      months: Number(card.dataset.months),
      price: Number(card.dataset.price)
    };

    if (cart.some((item) => item.id === plan.id)) {
      openCart();
      return;
    }

    cart.push(plan);
    persistCart();
    updatePlanButtons();
    renderCart({ pulse: true });
    openCart();
  }

  function removePlanFromCart(planId) {
    const removed = cart.find((item) => item.id === planId);
    cart = cart.filter((item) => item.id !== planId);
    persistCart();
    renderCart();
    updatePlanButtons();
    if (removed) showToast('Plan eliminado', `${removed.name} salió de tu carrito.`);
  }

  /* ---------- Navegación y foco ---------- */
  function scrollToSection(selector) {
    const target = $(selector);
    if (!target) return;
    const headerHeight = header ? header.offsetHeight : 0;
    const top = target.getBoundingClientRect().top + window.scrollY - headerHeight - 14;
    window.scrollTo({ top: Math.max(top, 0), behavior: prefersReduced ? 'auto' : 'smooth' });
  }

  function clearToasts() {
    const container = $('#toastContainer');
    if (!container) return;
    $$('.toast', container).forEach((toastEl) => {
      const toast = window.bootstrap ? window.bootstrap.Toast.getInstance(toastEl) : null;
      if (toast) toast.hide();
      else toastEl.remove();
    });
  }

  function goToAuth() {
    clearToasts();
    if (window.bootstrap && cartDrawerEl) {
      const drawer = window.bootstrap.Offcanvas.getInstance(cartDrawerEl);
      if (drawer) drawer.hide();
    }

    if (authNotice) {
      const total = cartTotal();
      authNotice.innerHTML = `<i class="bi bi-lock" aria-hidden="true"></i><span>Tu carrito está listo${total ? ` por ${money.format(total)}` : ''}. Crea una cuenta o inicia sesión para confirmar el pago.</span>`;
      authNotice.hidden = false;
    }

    window.setTimeout(() => {
      scrollToSection('#cuenta');
      window.setTimeout(() => {
        if (authNotice) authNotice.focus({ preventScroll: true });
        const activeTab = $('.auth-tab.active');
        if (activeTab) activeTab.setAttribute('aria-describedby', 'authNotice');
      }, prefersReduced ? 50 : 520);
    }, 220);
  }

  /* ---------- Registro ---------- */
  on(registerForm, 'submit', async (event) => {
    event.preventDefault();
    resetFormState(registerForm);
    hideAlert(registerAlert);

    const nameInput = $('#regName');
    const emailInput = $('#regEmail');
    const phoneInput = $('#regPhone');
    const passwordInput = $('#regPassword');
    const confirmInput = $('#regPasswordConfirm');
    const termsInput = $('#regTerms');
    const submitButton = $('#registerSubmit');

    const name = nameInput.value.trim().replace(/\s+/g, ' ');
    const email = emailInput.value.trim().toLowerCase();
    const phone = normalizePhone(phoneInput.value);
    const password = passwordInput.value;
    const confirmation = confirmInput.value;

    let valid = true;

    if (!isFullName(name)) {
      setFieldError(nameInput, 'Escribe tu nombre y apellido (mínimo dos palabras).');
      valid = false;
    }

    if (!isEmail(email)) {
      setFieldError(emailInput, 'Ingresa un correo válido, por ejemplo nombre@correo.com.');
      valid = false;
    } else if (users.some((user) => user.email.toLowerCase() === email)) {
      setFieldError(emailInput, 'Ya existe una cuenta con este correo. Inicia sesión.');
      valid = false;
    }

    if (!/^3\d{9}$/.test(phone)) {
      setFieldError(phoneInput, 'Ingresa un celular colombiano de 10 dígitos (ej. 300 123 4567).');
      valid = false;
    }

    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
      setFieldError(passwordInput, 'Usa al menos 8 caracteres, con una letra y un número.');
      valid = false;
    }

    if (!confirmation || confirmation !== password) {
      setFieldError(confirmInput, 'Las contraseñas no coinciden.');
      valid = false;
    }

    if (!termsInput.checked) {
      setFieldError(termsInput, 'Debes aceptar los términos y la política de tratamiento de datos.');
      valid = false;
    }

    if (!valid) {
      focusFirstInvalid(registerForm);
      return;
    }

    setButtonLoading(submitButton, true, 'Creando cuenta…');

    try {
      const passHash = await hashPassword(password);
      const user = {
        id: makeId('u'),
        name,
        email,
        phone,
        passHash,
        createdAt: new Date().toISOString()
      };

      users.push(user);
      writeStore(STORAGE.users, users);

      session = { userId: user.id };
      writeStore(STORAGE.session, session);

      registerForm.reset();
      resetFormState(registerForm);
      renderNav();
      renderAuthUI();
      renderCart();

      showToast('Cuenta creada', `Hola, ${firstName(user.name)}. Tu sesión ya está activa.`);

      if (cart.length) {
        window.setTimeout(() => openCart(), 500);
      }
    } catch (error) {
      console.error(error);
      showAlert(registerAlert, 'No pudimos crear tu cuenta en este navegador. Intenta de nuevo.');
    } finally {
      setButtonLoading(submitButton, false);
    }
  });

  /* ---------- Inicio de sesión ---------- */
  on(loginForm, 'submit', async (event) => {
    event.preventDefault();
    resetFormState(loginForm);
    hideAlert(loginAlert);

    const emailInput = $('#loginEmail');
    const passwordInput = $('#loginPassword');
    const submitButton = $('#loginSubmit');
    const email = emailInput.value.trim().toLowerCase();
    const password = passwordInput.value;

    let valid = true;

    if (!isEmail(email)) {
      setFieldError(emailInput, 'Ingresa un correo válido.');
      valid = false;
    }

    if (!password) {
      setFieldError(passwordInput, 'Ingresa tu contraseña.');
      valid = false;
    }

    if (!valid) {
      focusFirstInvalid(loginForm);
      return;
    }

    setButtonLoading(submitButton, true, 'Ingresando…');

    try {
      const user = users.find((candidate) => candidate.email.toLowerCase() === email);
      const passHash = await hashPassword(password);

      if (!user || user.passHash !== passHash) {
        showAlert(loginAlert, 'Correo o contraseña incorrectos. Verifica tus datos e intenta de nuevo.');
        return;
      }

      session = { userId: user.id };
      writeStore(STORAGE.session, session);

      loginForm.reset();
      resetFormState(loginForm);
      renderNav();
      renderAuthUI();
      renderCart();

      showToast('Sesión iniciada', `Hola de nuevo, ${firstName(user.name)}.`);

      if (cart.length) {
        window.setTimeout(() => openCart(), 500);
      }
    } catch (error) {
      console.error(error);
      showAlert(loginAlert, 'No pudimos iniciar sesión en este navegador. Intenta de nuevo.');
    } finally {
      setButtonLoading(submitButton, false);
    }
  });

  function logout() {
    session = null;
    removeStore(STORAGE.session);
    renderNav();
    renderAuthUI();
    renderCart();
    updatePlanButtons();
    showToast('Sesión cerrada', 'Tu carrito se conserva en este dispositivo.');
  }

  /* ---------- Pago ---------- */
  function openCheckout() {
    const user = getCurrentUser();
    if (!user) {
      goToAuth();
      return;
    }
    if (!cart.length) return;

    clearToasts();
    resetCheckoutModal();

    const itemsEl = $('#checkoutItems');
    if (itemsEl) {
      itemsEl.innerHTML = cart.map((item) => `
        <li>
          <span>${escapeHtml(item.name)}</span>
          <strong>${money.format(item.price)}</strong>
        </li>`).join('');
    }

    const totalEl = $('#checkoutTotal');
    if (totalEl) totalEl.textContent = money.format(cartTotal());

    const userEl = $('#checkoutUser');
    if (userEl) userEl.textContent = `${user.name} · ${user.email}`;

    const payButton = $('#payBtn');
    if (payButton) payButton.innerHTML = `Pagar ${money.format(cartTotal())}`;

    if (!window.bootstrap || !checkoutModalEl) return;

    const showModal = () => window.bootstrap.Modal.getOrCreateInstance(checkoutModalEl).show();
    const drawerInstance = cartDrawerEl ? window.bootstrap.Offcanvas.getInstance(cartDrawerEl) : null;

    if (drawerInstance && cartDrawerEl.classList.contains('show')) {
      drawerInstance.hide();
      window.setTimeout(showModal, 280);
    } else {
      showModal();
    }
  }

  function resetCheckoutModal() {
    const summaryView = $('#checkoutSummaryView');
    const successView = $('#checkoutSuccessView');
    const footer = $('#checkoutFooter');
    const title = $('#checkoutTitle');
    const payButton = $('#payBtn');

    if (summaryView) summaryView.hidden = false;
    if (successView) successView.hidden = true;
    if (footer) footer.hidden = false;
    if (title) title.textContent = 'Confirmar pago';
    if (payButton) {
      payButton.disabled = false;
      payButton.classList.remove('is-loading');
      payButton.innerHTML = 'Pagar';
    }
  }

  function showCheckoutSuccess(order) {
    const summaryView = $('#checkoutSummaryView');
    const successView = $('#checkoutSuccessView');
    const footer = $('#checkoutFooter');
    const title = $('#checkoutTitle');

    if (summaryView) summaryView.hidden = true;
    if (footer) footer.hidden = true;
    if (successView) successView.hidden = false;
    if (title) title.textContent = 'Compra confirmada';

    const orderId = $('#successOrderId');
    const date = $('#successDate');
    const plans = $('#successItems');
    const total = $('#successTotal');

    if (orderId) orderId.textContent = order.id;
    if (date) date.textContent = formatOrderDate(order.createdAt);
    if (plans) plans.textContent = order.items.map((item) => item.name).join(' + ');
    if (total) total.textContent = money.format(order.total);

    const heading = $('#checkoutSuccessView h3');
    if (heading) {
      heading.setAttribute('tabindex', '-1');
      window.setTimeout(() => heading.focus({ preventScroll: true }), 180);
    }
  }

  on($('#checkoutBtn'), 'click', () => {
    if (!cart.length) return;
    if (!getCurrentUser()) {
      goToAuth();
      return;
    }
    openCheckout();
  });

  on($('#payBtn'), 'click', async () => {
    const user = getCurrentUser();
    if (!user) {
      if (window.bootstrap && checkoutModalEl) {
        window.bootstrap.Modal.getInstance(checkoutModalEl)?.hide();
      }
      goToAuth();
      return;
    }

    if (!cart.length) return;

    const payButton = $('#payBtn');
    payButton.disabled = true;
    payButton.classList.add('is-loading');
    payButton.innerHTML = '<span class="spinner-border spinner-border-sm" aria-hidden="true"></span> Procesando…';

    await delay(1100);

    const snapshot = cart.map((item) => ({ ...item }));
    const order = {
      id: makeOrderId(),
      userId: user.id,
      items: snapshot,
      total: cartTotal(),
      createdAt: new Date().toISOString()
    };

    orders.push(order);
    writeStore(STORAGE.orders, orders);

    cart = [];
    persistCart();
    renderCart();
    updatePlanButtons();
    renderAuthUI();
    renderNav();
    clearToasts();
    showCheckoutSuccess(order);
    showToast('Pago confirmado', 'Tu membresía quedó registrada en tu cuenta.');
  });

  on($('#successAccountBtn'), 'click', () => {
    if (window.bootstrap && checkoutModalEl) {
      window.bootstrap.Modal.getInstance(checkoutModalEl)?.hide();
    }
    window.setTimeout(() => {
      scrollToSection('#cuenta');
      const sessionButton = $('#sessionPanel .btn-forge');
      if (sessionButton) sessionButton.focus({ preventScroll: true });
    }, 380);
  });

  /* ---------- Delegación de eventos ---------- */
  on(document, 'click', (event) => {
    const addButton = event.target.closest('[data-add-plan]');
    if (addButton) {
      addPlanToCart(addButton);
      return;
    }

    const removeButton = event.target.closest('[data-remove-plan]');
    if (removeButton) {
      removePlanFromCart(removeButton.dataset.removePlan);
      return;
    }

    const logoutButton = event.target.closest('[data-action="logout"]');
    if (logoutButton) {
      event.preventDefault();
      logout();
      return;
    }

    const openCartButton = event.target.closest('[data-open-cart]');
    if (openCartButton) {
      openCart();
      return;
    }

    const switchTabButton = event.target.closest('[data-switch-tab]');
    if (switchTabButton) {
      event.preventDefault();
      const registerTab = $('#tabRegisterBtn');
      if (registerTab && window.bootstrap) {
        window.bootstrap.Tab.getOrCreateInstance(registerTab).show();
        const nameInput = $('#regName');
        if (nameInput) nameInput.focus({ preventScroll: true });
      }
    }
  });

  /* ---------- Mostrar / ocultar contraseña ---------- */
  $$('[data-pw-toggle]').forEach((button) => {
    on(button, 'click', () => {
      const input = document.getElementById(button.dataset.pwToggle);
      if (!input) return;
      const willShow = input.type === 'password';
      input.type = willShow ? 'text' : 'password';
      button.setAttribute('aria-label', willShow ? 'Ocultar contraseña' : 'Mostrar contraseña');
      const icon = $('i', button);
      if (icon) icon.className = willShow ? 'bi bi-eye-slash' : 'bi bi-eye';
    });
  });

  /* ---------- Limpieza de errores al escribir ---------- */
  $$('#registerForm input, #loginForm input').forEach((input) => {
    on(input, 'input', () => {
      if (input.classList.contains('is-invalid')) clearFieldError(input);
    });
    on(input, 'change', () => {
      if (input.classList.contains('is-invalid')) clearFieldError(input);
    });
  });

  /* ---------- Cabecera, scroll spy y animaciones ---------- */
  function initScrollUI() {
    const updateHeader = () => {
      if (!header) return;
      header.classList.toggle('scrolled', window.scrollY > 24);
    };

    on(window, 'scroll', updateHeader, { passive: true });
    updateHeader();

    const navLinks = $$('#mainNav .nav-link');
    const sections = new Map();

    navLinks.forEach((link) => {
      const target = document.querySelector(link.getAttribute('href'));
      if (target) sections.set(target, link);
    });

    if ('IntersectionObserver' in window && sections.size) {
      const spy = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          navLinks.forEach((link) => link.classList.remove('active'));
          const activeLink = sections.get(entry.target);
          if (activeLink) activeLink.classList.add('active');
        });
      }, { rootMargin: '-42% 0px -52% 0px', threshold: 0 });

      sections.forEach((_, section) => spy.observe(section));
    }

    navLinks.forEach((link) => {
      on(link, 'click', () => {
        if (window.innerWidth >= 992 || !window.bootstrap) return;
        const collapse = window.bootstrap.Collapse.getInstance($('#mainNav'));
        if (collapse) collapse.hide();
      });
    });
  }

  function initReveals() {
    const revealElements = $$('.reveal');
    if (!revealElements.length) return;

    if (prefersReduced || !('IntersectionObserver' in window)) {
      revealElements.forEach((element) => element.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -50px 0px' });

    revealElements.forEach((element) => observer.observe(element));
  }

  /* ---------- Inicialización ---------- */
  function init() {
    const year = $('#year');
    if (year) year.textContent = String(new Date().getFullYear());

    renderNav();
    renderAuthUI();
    renderCart();
    updatePlanButtons();
    initScrollUI();
    initReveals();
  }

  init();
})();
