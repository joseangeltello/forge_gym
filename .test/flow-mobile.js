const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

const results = {};
const logs = [];

(async () => {
  const browser = await puppeteer.launch({
    executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    headless: 'new',
    args: ['--no-sandbox', '--disable-dev-shm-usage']
  });
  const page = await browser.newPage();
  page.on('console', (m) => logs.push(`${m.type()}: ${m.text()}`));
  page.on('pageerror', (e) => logs.push(`pageerror: ${e.message}`));

  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await page.goto('http://localhost:4173/', { waitUntil: 'networkidle0' });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'networkidle0' });
  await page.evaluate(() => document.fonts.ready);
  await new Promise((r) => setTimeout(r, 500));

  const shot = (name) => page.screenshot({ path: path.join('.shots', name) });
  const instantScroll = (sel) => page.evaluate((s) => {
    const el = document.querySelector(s);
    const header = document.querySelector('.site-header');
    window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - header.offsetHeight - 12, behavior: 'instant' });
  }, sel);
  const tap = async (sel) => { await page.evaluate((s) => document.querySelector(s).click(), sel); };

  await shot('m1-hero.png');
  results.header = await page.evaluate(() => {
    const order = [...document.querySelectorAll('.site-header .navbar > *')].map((n) => n.id || n.className.split(' ')[0]);
    const toggler = document.querySelector('.navbar-toggler').getBoundingClientRect();
    const actions = document.querySelector('.header-actions').getBoundingClientRect();
    const brand = document.querySelector('.navbar-brand').getBoundingClientRect();
    return {
      order,
      brandX: Math.round(brand.x),
      actionsX: Math.round(actions.x),
      togglerX: Math.round(toggler.x),
      overflow: document.documentElement.scrollWidth > innerWidth + 1
    };
  });

  await tap('.navbar-toggler');
  await new Promise((r) => setTimeout(r, 600));
  await shot('m2-menu.png');
  results.menu = await page.evaluate(() => ({
    open: document.querySelector('#mainNav').classList.contains('show'),
    links: [...document.querySelectorAll('#mainNav .nav-link')].map((a) => a.textContent.trim()),
    withinViewport: document.querySelector('#mainNav').getBoundingClientRect().height < innerHeight
  }));
  await tap('.navbar-toggler');
  await new Promise((r) => setTimeout(r, 500));

  await instantScroll('#planes');
  await new Promise((r) => setTimeout(r, 300));
  await tap('[data-plan="p3"] [data-add-plan]');
  await new Promise((r) => setTimeout(r, 800));
  await shot('m3-cart.png');
  results.cart = await page.evaluate(() => ({
    open: document.querySelector('#cartDrawer').classList.contains('show'),
    width: Math.round(document.querySelector('#cartDrawer').getBoundingClientRect().width),
    total: document.querySelector('#cartTotal').textContent.trim(),
    note: document.querySelector('#cartAuthNote').innerText.trim(),
    visibleCheckout: (() => { const r = document.querySelector('#checkoutBtn').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; })()
  }));

  await tap('#checkoutBtn');
  await new Promise((r) => setTimeout(r, 1500));
  await shot('m4-guard.png');
  results.guard = await page.evaluate(() => ({
    drawerOpen: document.querySelector('#cartDrawer').classList.contains('show'),
    noticeVisible: !document.querySelector('#authNotice').hidden,
    nearAccount: Math.abs(document.querySelector('#cuenta').getBoundingClientRect().top - document.querySelector('.site-header').offsetHeight) < 120,
    focused: document.activeElement.id
  }));

  // Invalid registration
  await tap('#registerSubmit');
  await new Promise((r) => setTimeout(r, 400));
  results.validation = await page.evaluate(() => ({
    invalidFields: document.querySelectorAll('#registerForm .is-invalid').length,
    firstError: document.querySelector('#registerForm .invalid-feedback:not(:empty)')?.textContent.trim()
  }));
  await shot('m5-validation.png');

  // Valid registration
  await page.type('#regName', 'Carlos Pérez');
  await page.type('#regEmail', 'carlos@forgegym.co');
  await page.type('#regPhone', '3105557788');
  await page.type('#regPassword', 'Forge2026');
  await page.type('#regPasswordConfirm', 'Forge2026');
  await tap('#regTerms');
  await tap('#registerSubmit');
  await new Promise((r) => setTimeout(r, 2000));
  await shot('m6-registered.png');
  results.register = await page.evaluate(() => ({
    session: !document.querySelector('#sessionPanel').hidden,
    nav: document.querySelector('#navAccount').innerText.trim().replace(/\s+/g, ' '),
    cartOpen: document.querySelector('#cartDrawer').classList.contains('show'),
    cartItems: document.querySelectorAll('#cartItems .cart-item').length,
    users: JSON.parse(localStorage.getItem('forge.users.v1') || '[]').length
  }));

  await tap('#checkoutBtn');
  await new Promise((r) => setTimeout(r, 900));
  await shot('m7-checkout.png');
  results.checkout = await page.evaluate(() => ({
    modalOpen: document.querySelector('#checkoutModal').classList.contains('show'),
    total: document.querySelector('#checkoutTotal').textContent.trim(),
    user: document.querySelector('#checkoutUser').textContent.trim(),
    btnVisible: (() => { const r = document.querySelector('#payBtn').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; })()
  }));

  await tap('#payBtn');
  await new Promise((r) => setTimeout(r, 2000));
  await shot('m8-success.png');
  results.success = await page.evaluate(() => ({
    visible: !document.querySelector('#checkoutSuccessView').hidden,
    orderId: document.querySelector('#successOrderId').textContent.trim(),
    total: document.querySelector('#successTotal').textContent.trim(),
    orders: JSON.parse(localStorage.getItem('forge.orders.v1') || '[]').length,
    cartBadgeHidden: document.querySelector('#cartCount').hidden
  }));

  await tap('#successAccountBtn');
  await new Promise((r) => setTimeout(r, 1000));
  await instantScroll('#cuenta');
  await new Promise((r) => setTimeout(r, 400));
  await shot('m9-session.png');
  results.session = await page.evaluate(() => ({
    ordersShown: document.querySelectorAll('#sessionPanel .order-item').length,
    text: document.querySelector('#sessionPanel .order-item')?.innerText.replace(/\s+/g, ' ').trim().slice(0, 120),
    horizontalOverflow: document.documentElement.scrollWidth > innerWidth + 1
  }));

  // Multi-plan cart + remove
  await instantScroll('#planes');
  await tap('[data-plan="p6"] [data-add-plan]');
  await new Promise((r) => setTimeout(r, 400));
  await tap('[data-plan="p12"] [data-add-plan]');
  await new Promise((r) => setTimeout(r, 700));
  results.multi = await page.evaluate(() => ({
    items: document.querySelectorAll('#cartItems .cart-item').length,
    total: document.querySelector('#cartTotal').textContent.trim()
  }));
  await page.evaluate(() => document.querySelector('#cartItems .cart-remove').click());
  await new Promise((r) => setTimeout(r, 500));
  results.remove = await page.evaluate(() => ({
    items: document.querySelectorAll('#cartItems .cart-item').length,
    total: document.querySelector('#cartTotal').textContent.trim()
  }));
  await shot('m10-multi.png');
  await tap('#cartDrawer .btn-close');
  await new Promise((r) => setTimeout(r, 500));

  // Wrong login
  await page.evaluate(() => document.querySelector('#navAccount [data-action="logout"]')?.click());
  await new Promise((r) => setTimeout(r, 600));
  await instantScroll('#cuenta');
  await tap('#tabLoginBtn');
  await new Promise((r) => setTimeout(r, 300));
  await page.type('#loginEmail', 'carlos@forgegym.co');
  await page.type('#loginPassword', 'MalaClave1');
  await tap('#loginSubmit');
  await new Promise((r) => setTimeout(r, 600));
  results.wrongLogin = await page.evaluate(() => ({
    alertVisible: document.querySelector('#loginAlert') && !document.querySelector('#loginAlert').hidden,
    session: !document.querySelector('#sessionPanel').hidden
  }));
  await shot('m11-wrong-login.png');

  results.logs = logs;
  fs.writeFileSync(path.join('.shots', 'mobile-results.json'), JSON.stringify(results, null, 2));
  console.log(JSON.stringify(results, null, 2));
  await browser.close();
})().catch((err) => {
  console.error('TEST FAILED:', err);
  process.exit(1);
});
