const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

(async () => {
  const browser = await puppeteer.launch({
    executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    headless: 'new',
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--font-render-hinting=none']
  });
  const page = await browser.newPage();
  const messages = [];
  page.on('console', (msg) => messages.push(`${msg.type()}: ${msg.text()}`));
  page.on('pageerror', (err) => messages.push(`pageerror: ${err.message}`));

  const out = {};

  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
  await page.goto('http://localhost:4173/', { waitUntil: 'networkidle0' });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'networkidle0' });
  await new Promise((r) => setTimeout(r, 700));

  out.mobileHeader = await page.evaluate(() => {
    const b = document.querySelector('.navbar-brand').getBoundingClientRect();
    const a = document.querySelector('.header-actions').getBoundingClientRect();
    const t = document.querySelector('.navbar-toggler').getBoundingClientRect();
    return { brandRight: Math.round(b.right), actionsLeft: Math.round(a.left), actionsRight: Math.round(a.right), togglerLeft: Math.round(t.left), togglerRight: Math.round(t.right), togglerVisible: getComputedStyle(document.querySelector('.navbar-toggler')).display !== 'none', innerWidth: innerWidth };
  });
  out.overflowClosed = await page.evaluate(() => ({ scrollWidth: document.documentElement.scrollWidth, innerWidth }));
  await page.screenshot({ path: '.shots/m1-hero.png' });

  // Hamburger menu
  await page.click('.navbar-toggler');
  await new Promise((r) => setTimeout(r, 500));
  await page.screenshot({ path: '.shots/m2-menu.png' });
  out.menu = await page.evaluate(() => ({
    expanded: document.querySelector('.navbar-toggler').getAttribute('aria-expanded'),
    navVisible: getComputedStyle(document.querySelector('#mainNav')).display !== 'none'
  }));
  await page.click('#mainNav .nav-link[href="#planes"]');
  await new Promise((r) => setTimeout(r, 900));
  out.menuClosedOnNav = await page.evaluate(() => document.querySelector('.navbar-toggler').getAttribute('aria-expanded'));

  // Add plan, open drawer, check close button and no toast
  await page.click('[data-plan="p6"] [data-add-plan]');
  await new Promise((r) => setTimeout(r, 700));
  out.drawer = await page.evaluate(() => {
    const header = document.querySelector('.site-header').getBoundingClientRect();
    const close = document.querySelector('.cart-drawer .btn-close').getBoundingClientRect();
    const drawerHeader = document.querySelector('.cart-drawer .offcanvas-header').getBoundingClientRect();
    return {
      drawerOpen: document.querySelector('#cartDrawer').classList.contains('show'),
      toastCount: document.querySelectorAll('#toastContainer .toast').length,
      drawerTop: Math.round(document.querySelector('#cartDrawer').getBoundingClientRect().top),
      headerBottom: Math.round(header.bottom),
      closeTop: Math.round(close.top),
      closeRight: Math.round(close.right),
      drawerHeaderTop: Math.round(drawerHeader.top),
      closeClickable: document.elementFromPoint(close.left + close.width / 2, close.top + close.height / 2)?.closest('.btn-close') === document.querySelector('.cart-drawer .btn-close')
    };
  });
  await page.screenshot({ path: '.shots/m3-cart.png' });

  // Close drawer with its own X
  await page.click('.cart-drawer .btn-close');
  await new Promise((r) => setTimeout(r, 500));
  out.drawerClosed = await page.evaluate(() => !document.querySelector('#cartDrawer').classList.contains('show'));
  await page.screenshot({ path: '.shots/m4-after-close.png' });

  // Guard
  await page.click('#cartToggle');
  await new Promise((r) => setTimeout(r, 500));
  await page.click('#checkoutBtn');
  await new Promise((r) => setTimeout(r, 1200));
  out.guard = await page.evaluate(() => ({
    toastCount: document.querySelectorAll('#toastContainer .toast').length,
    noticeVisible: !document.querySelector('#authNotice').hidden,
    noticeBox: (() => { const r = document.querySelector('#authNotice').getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom) }; })(),
    viewport: innerHeight,
    focused: document.activeElement.id
  }));
  await page.screenshot({ path: '.shots/m5-guard.png' });

  // Validation errors
  await page.type('#regName', 'Ana');
  await page.type('#regEmail', 'correo-malo');
  await page.type('#regPhone', '12345');
  await page.type('#regPassword', 'abc');
  await page.type('#regPasswordConfirm', 'abcd');
  await page.click('#registerSubmit');
  await new Promise((r) => setTimeout(r, 400));
  out.validation = await page.evaluate(() => ({
    invalidIds: [...document.querySelectorAll('#registerForm .is-invalid')].map((el) => el.id),
    feedback: [...document.querySelectorAll('#registerForm .invalid-feedback.d-block')].map((el) => el.textContent.trim())
  }));
  await page.screenshot({ path: '.shots/m6-validation.png' });

  // fill valid
  await page.evaluate(() => {
    const set = (id, value) => { const el = document.getElementById(id); el.value = value; el.dispatchEvent(new Event('input', { bubbles: true })); };
    set('regName', 'Carlos Andrés Gómez');
    set('regEmail', 'carlos@forgegym.co');
    set('regPhone', '3109876543');
    set('regPassword', 'Forge2026');
    set('regPasswordConfirm', 'Forge2026');
    document.getElementById('regTerms').checked = true;
    document.getElementById('regTerms').dispatchEvent(new Event('change', { bubbles: true }));
  });
  await page.click('#registerSubmit');
  await new Promise((r) => setTimeout(r, 1500));
  out.register = await page.evaluate(() => ({
    sessionActive: !document.querySelector('#sessionPanel').hidden,
    drawerOpen: document.querySelector('#cartDrawer').classList.contains('show'),
    toastCount: document.querySelectorAll('#toastContainer .toast').length,
    checkoutLabel: document.querySelector('#checkoutBtn').textContent.trim(),
    toasts: [...document.querySelectorAll('#toastContainer .toast')].map((el) => el.innerText.replace(/\s+/g, ' ').trim())
  }));
  await page.screenshot({ path: '.shots/m7-registered.png' });

  // pay
  await page.click('#checkoutBtn');
  await new Promise((r) => setTimeout(r, 800));
  await page.screenshot({ path: '.shots/m8-checkout.png' });
  out.modal = await page.evaluate(() => ({
    open: document.querySelector('#checkoutModal').classList.contains('show'),
    modalTop: Math.round(document.querySelector('#checkoutModal .modal-content').getBoundingClientRect().top),
    bodyOverflow: getComputedStyle(document.body).overflow,
    toastCount: document.querySelectorAll('#toastContainer .toast').length
  }));
  await page.click('#payBtn');
  await new Promise((r) => setTimeout(r, 1700));
  await page.screenshot({ path: '.shots/m9-success.png' });
  out.success = await page.evaluate(() => ({
    visible: !document.querySelector('#checkoutSuccessView').hidden,
    order: document.querySelector('#successOrderId').textContent,
    toastCount: document.querySelectorAll('#toastContainer .toast').length
  }));

  // Remove cart item flow (desktop)
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  await page.reload({ waitUntil: 'networkidle0' });
  await new Promise((r) => setTimeout(r, 600));
  const addBoth = async () => {
    await page.evaluate(() => document.querySelector('#planes').scrollIntoView({ behavior: 'instant', block: 'center' }));
    await new Promise((r) => setTimeout(r, 250));
    await page.click('[data-plan="p3"] [data-add-plan]');
    await new Promise((r) => setTimeout(r, 450));
    await page.evaluate(() => window.bootstrap.Offcanvas.getInstance(document.querySelector('#cartDrawer'))?.hide());
    await new Promise((r) => setTimeout(r, 400));
    await page.evaluate(() => document.querySelector('#planes').scrollIntoView({ behavior: 'instant', block: 'center' }));
    await new Promise((r) => setTimeout(r, 250));
    await page.click('[data-plan="p12"] [data-add-plan]');
    await new Promise((r) => setTimeout(r, 600));
  };
  await page.evaluate(() => {
    // logout first so guest state
    const logout = document.querySelector('[data-action="logout"]');
    if (logout) logout.click();
  });
  await new Promise((r) => setTimeout(r, 500));
  await addBoth();
  out.multiCart = await page.evaluate(() => ({
    items: document.querySelectorAll('#cartItems .cart-item').length,
    total: document.querySelector('#cartTotal').textContent.trim(),
    plan3Button: document.querySelector('[data-plan="p3"] [data-add-plan]').textContent.trim(),
    plan12Button: document.querySelector('[data-plan="p12"] [data-add-plan]').textContent.trim(),
    cartBadge: document.querySelector('#cartCount').textContent
  }));
  await page.screenshot({ path: '.shots/d-multicart.png' });
  await page.click('[data-remove-plan="p3"]');
  await new Promise((r) => setTimeout(r, 500));
  out.afterRemove = await page.evaluate(() => ({
    items: document.querySelectorAll('#cartItems .cart-item').length,
    total: document.querySelector('#cartTotal').textContent.trim(),
    plan3Button: document.querySelector('[data-plan="p3"] [data-add-plan]').textContent.trim()
  }));

  // Reload cart persistence
  await page.reload({ waitUntil: 'networkidle0' });
  await new Promise((r) => setTimeout(r, 500));
  out.cartPersistence = await page.evaluate(() => ({
    badge: document.querySelector('#cartCount').textContent,
    badgeHidden: document.querySelector('#cartCount').hidden,
    sessionActive: !!document.querySelector('#navAccount .dropdown')
  }));

  // wrong login
  await page.evaluate(() => document.querySelector('[data-action="logout"]')?.click());
  await new Promise((r) => setTimeout(r, 450));
  await page.evaluate(() => document.querySelector('#cuenta').scrollIntoView({ behavior: 'instant', block: 'center' }));
  await new Promise((r) => setTimeout(r, 300));
  await page.click('#tabLoginBtn');
  await new Promise((r) => setTimeout(r, 250));
  await page.type('#loginEmail', 'carlos@forgegym.co');
  await page.type('#loginPassword', 'incorrecta1');
  await page.click('#loginSubmit');
  await new Promise((r) => setTimeout(r, 700));
  out.wrongLogin = await page.evaluate(() => ({
    alert: document.querySelector('#loginAlert').textContent.trim(),
    alertHidden: document.querySelector('#loginAlert').hidden,
    session: !!document.querySelector('#navAccount .dropdown')
  }));

  out.horizontalOverflowDesktop = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
  out.messages = messages;

  fs.writeFileSync('.shots/results3.json', JSON.stringify(out, null, 2));
  console.log(JSON.stringify(out, null, 2));
  await browser.close();
})().catch((err) => {
  console.error('TEST FAILED:', err);
  process.exit(1);
});
