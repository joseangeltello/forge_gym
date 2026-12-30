const puppeteer = require('puppeteer-core');
const path = require('path');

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

  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  await page.goto('http://localhost:4173/', { waitUntil: 'networkidle0' });
  await page.evaluate(() => document.fonts.ready);
  await new Promise((r) => setTimeout(r, 600));

  const shot = async (name) => page.screenshot({ path: path.join('.shots', name), fullPage: false });
  const shotFull = async (name) => {
    await page.evaluate(() => window.scrollTo(0, 0));
    await new Promise((r) => setTimeout(r, 400));
    await page.screenshot({ path: path.join('.shots', name), fullPage: true });
  };

  // Reveal all content for the full-page capture
  await page.evaluate(async () => {
    const h = document.body.scrollHeight;
    for (let y = 0; y < h; y += 500) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 90));
    }
    window.scrollTo(0, 0);
  });
  await new Promise((r) => setTimeout(r, 700));
  await shot('desktop-hero.png');
  await shotFull('desktop-full.png');

  // Plans section
  await page.evaluate(() => document.querySelector('#planes').scrollIntoView({ behavior: 'instant', block: 'start' }));
  await new Promise((r) => setTimeout(r, 500));
  await page.screenshot({ path: path.join('.shots', 'desktop-plans.png') });

  // Zones
  await page.evaluate(() => document.querySelector('#zonas').scrollIntoView({ behavior: 'instant', block: 'start' }));
  await new Promise((r) => setTimeout(r, 500));
  await page.screenshot({ path: path.join('.shots', 'desktop-zones.png') });

  // Account
  await page.evaluate(() => document.querySelector('#cuenta').scrollIntoView({ behavior: 'instant', block: 'start' }));
  await new Promise((r) => setTimeout(r, 500));
  await page.screenshot({ path: path.join('.shots', 'desktop-account.png') });

  // Add plan 6
  await page.evaluate(() => document.querySelector('#planes').scrollIntoView({ behavior: 'instant', block: 'start' }));
  await page.click('[data-plan="p6"] [data-add-plan]');
  await new Promise((r) => setTimeout(r, 800));
  await page.screenshot({ path: path.join('.shots', 'desktop-cart.png') });

  const cartState1 = await page.evaluate(() => ({
    count: document.querySelectorAll('#cartItems .cart-item').length,
    total: document.querySelector('#cartTotal').textContent,
    checkoutLabel: document.querySelector('#checkoutBtn').textContent.trim().replace(/\s+/g, ' '),
    drawerOpen: document.querySelector('#cartDrawer').classList.contains('show')
  }));

  // Checkout logged out should route to account
  await page.click('#checkoutBtn');
  await new Promise((r) => setTimeout(r, 1200));
  const guardState = await page.evaluate(() => ({
    drawerOpen: document.querySelector('#cartDrawer').classList.contains('show'),
    notice: document.querySelector('#authNotice').textContent.trim(),
    noticeHidden: document.querySelector('#authNotice').hidden,
    scrollY: Math.round(window.scrollY)
  }));
  await page.screenshot({ path: path.join('.shots', 'desktop-guard.png') });

  // Fill register with one invalid attempt first
  await page.type('#regName', 'Ana');
  await page.type('#regEmail', 'ana@correo.com');
  await page.type('#regPhone', '123');
  await page.type('#regPassword', 'forged2026');
  await page.type('#regPasswordConfirm', 'forged2027');
  await page.click('#registerSubmit');
  await new Promise((r) => setTimeout(r, 300));
  const invalidState = await page.evaluate(() => ({
    invalid: [...document.querySelectorAll('#registerForm .is-invalid')].map((el) => el.id),
    messages: [...document.querySelectorAll('#registerForm .invalid-feedback.d-block')].map((el) => el.textContent)
  }));

  // Fix fields
  await page.evaluate(() => {
    const $ = (s) => document.querySelector(s);
    const set = (el, value) => { el.value = value; el.dispatchEvent(new Event('input', { bubbles: true })); };
    set($('#regName'), 'Ana María Rodríguez');
    set($('#regPhone'), '+57 300 123 4567');
    // fix confirm via keyboard clearing
    const confirm = $('#regPasswordConfirm');
    confirm.value = '';
    confirm.focus();
  });
  await page.type('#regPasswordConfirm', 'forged2026');
  await page.click('#regTerms');
  await page.click('#registerSubmit');
  await new Promise((r) => setTimeout(r, 1400));
  await page.screenshot({ path: path.join('.shots', 'desktop-after-register.png') });

  const sessionState = await page.evaluate(() => ({
    sessionPanelVisible: !document.querySelector('#sessionPanel').hidden,
    sessionText: document.querySelector('#sessionPanel').innerText.slice(0, 160),
    nav: document.querySelector('#navAccount').innerText.trim(),
    cartDrawerOpen: document.querySelector('#cartDrawer').classList.contains('show'),
    localStorageSession: localStorage.getItem('forge.session.v1')
  }));

  // Checkout after login
  const drawerOpen = await page.evaluate(() => document.querySelector('#cartDrawer').classList.contains('show'));
  if (!drawerOpen) await page.evaluate(() => window.bootstrap.Offcanvas.getOrCreateInstance(document.querySelector('#cartDrawer')).show());
  await new Promise((r) => setTimeout(r, 700));
  await page.screenshot({ path: path.join('.shots', 'desktop-cart-auth.png') });
  await page.click('#checkoutBtn');
  await new Promise((r) => setTimeout(r, 800));
  await page.screenshot({ path: path.join('.shots', 'desktop-checkout.png') });
  const modalState = await page.evaluate(() => ({
    modalOpen: document.querySelector('#checkoutModal').classList.contains('show'),
    total: document.querySelector('#checkoutTotal').textContent,
    user: document.querySelector('#checkoutUser').textContent,
    payLabel: document.querySelector('#payBtn').textContent.trim()
  }));

  await page.click('#payBtn');
  await new Promise((r) => setTimeout(r, 1700));
  await page.screenshot({ path: path.join('.shots', 'desktop-success.png') });
  const successState = await page.evaluate(() => ({
    successVisible: !document.querySelector('#checkoutSuccessView').hidden,
    order: document.querySelector('#successOrderId').textContent,
    total: document.querySelector('#successTotal').textContent,
    cartCount: document.querySelector('#cartCount').hidden,
    ordersStored: JSON.parse(localStorage.getItem('forge.orders.v1') || '[]').length
  }));

  await page.click('#checkoutSuccessView [data-bs-dismiss="modal"]');
  await new Promise((r) => setTimeout(r, 700));
  await page.evaluate(() => document.querySelector('#cuenta').scrollIntoView({ behavior: 'instant', block: 'start' }));
  await new Promise((r) => setTimeout(r, 500));
  await page.screenshot({ path: path.join('.shots', 'desktop-account-session.png') });

  // Reload: session should persist
  await page.reload({ waitUntil: 'networkidle0' });
  await new Promise((r) => setTimeout(r, 700));
  const reloadState = await page.evaluate(() => ({
    sessionPanelVisible: !document.querySelector('#sessionPanel').hidden,
    navHasDropdown: !!document.querySelector('#navAccount .dropdown'),
    cartEmpty: document.querySelector('#cartCount').hidden,
    ordersInPanel: document.querySelectorAll('#sessionPanel .order-item').length
  }));

  // Mobile pass
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
  await page.goto('http://localhost:4173/', { waitUntil: 'networkidle0' });
  await new Promise((r) => setTimeout(r, 700));
  await page.screenshot({ path: path.join('.shots', 'mobile-hero.png') });
  await page.evaluate(async () => {
    const h = document.body.scrollHeight;
    for (let y = 0; y < h; y += 500) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 70));
    }
  });
  await new Promise((r) => setTimeout(r, 500));
  await page.evaluate(() => window.scrollTo(0, 0));
  await new Promise((r) => setTimeout(r, 400));
  await page.screenshot({ path: path.join('.shots', 'mobile-full.png'), fullPage: true });
  await page.evaluate(() => document.querySelector('#planes').scrollIntoView({ behavior: 'instant', block: 'start' }));
  await new Promise((r) => setTimeout(r, 400));
  await page.screenshot({ path: path.join('.shots', 'mobile-plans.png') });
  await page.evaluate(() => document.querySelector('#cuenta').scrollIntoView({ behavior: 'instant', block: 'start' }));
  await new Promise((r) => setTimeout(r, 400));
  await page.screenshot({ path: path.join('.shots', 'mobile-account.png') });

  // Mobile add to cart
  await page.evaluate(() => document.querySelector('#planes').scrollIntoView({ behavior: 'instant', block: 'start' }));
  await page.click('[data-plan="p3"] [data-add-plan]');
  await new Promise((r) => setTimeout(r, 800));
  await page.screenshot({ path: path.join('.shots', 'mobile-cart.png') });

  console.log(JSON.stringify({ cartState1, guardState, invalidState, sessionState, modalState, successState, reloadState, messages }, null, 2));
  await browser.close();
})().catch((err) => {
  console.error('TEST FAILED:', err);
  process.exit(1);
});
