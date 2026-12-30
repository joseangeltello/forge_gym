const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

const results = {};
const logs = [];

(async () => {
  const browser = await puppeteer.launch({
    executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    headless: 'new',
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--font-render-hinting=none']
  });
  const page = await browser.newPage();
  page.on('console', (msg) => logs.push(`${msg.type()}: ${msg.text()}`));
  page.on('pageerror', (err) => logs.push(`pageerror: ${err.message}`));

  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  await page.goto('http://localhost:4173/', { waitUntil: 'networkidle0' });
  await page.evaluate(() => { localStorage.clear(); });
  await page.reload({ waitUntil: 'networkidle0' });
  await page.evaluate(() => document.fonts.ready);
  await new Promise((r) => setTimeout(r, 500));

  const shot = async (name) => page.screenshot({ path: path.join('.shots', name) });
  const instantScroll = async (selector) => page.evaluate((sel) => {
    const el = document.querySelector(sel);
    const header = document.querySelector('.site-header');
    const top = el.getBoundingClientRect().top + window.scrollY - header.offsetHeight - 12;
    window.scrollTo({ top, behavior: 'instant' });
  }, selector);

  async function revealAll() {
    await page.evaluate(async () => {
      const step = Math.round(window.innerHeight * 0.7);
      const h = document.documentElement.scrollHeight;
      for (let y = 0; y < h; y += step) {
        window.scrollTo({ top: y, behavior: 'instant' });
        await new Promise((r) => setTimeout(r, 110));
      }
      window.scrollTo({ top: 0, behavior: 'instant' });
    });
    await new Promise((r) => setTimeout(r, 500));
  }

  await revealAll();
  await shot('01-desktop-hero.png');
  await page.screenshot({ path: path.join('.shots', '01-desktop-full.png'), fullPage: true });

  await instantScroll('#zonas');
  await new Promise((r) => setTimeout(r, 350));
  await shot('02-desktop-zones.png');

  await instantScroll('#planes');
  await new Promise((r) => setTimeout(r, 350));
  await shot('03-desktop-plans.png');

  await instantScroll('#cuenta');
  await new Promise((r) => setTimeout(r, 350));
  await shot('04-desktop-account.png');

  // ---- Add plan ----
  await instantScroll('#planes');
  await page.click('[data-plan="p6"] [data-add-plan]');
  await new Promise((r) => setTimeout(r, 650));
  await shot('05-desktop-cart-guest.png');
  results.cartGuest = await page.evaluate(() => ({
    drawerOpen: document.querySelector('#cartDrawer').classList.contains('show'),
    items: document.querySelectorAll('#cartItems .cart-item').length,
    total: document.querySelector('#cartTotal').textContent.trim(),
    checkoutLabel: document.querySelector('#checkoutBtn').textContent.trim().replace(/\s+/g, ' '),
    buttonBox: (() => { const r = document.querySelector('#checkoutBtn').getBoundingClientRect(); return { top: Math.round(r.top), left: Math.round(r.left), width: Math.round(r.width) }; })(),
    toastCount: document.querySelectorAll('#toastContainer .toast').length,
    toastZ: getComputedStyle(document.querySelector('#toastContainer')).zIndex
  }));

  await new Promise((r) => setTimeout(r, 5000));
  results.toastAutoHide = await page.evaluate(() => document.querySelectorAll('#toastContainer .toast').length);

  // ---- Checkout guard ----
  await page.click('#checkoutBtn');
  await new Promise((r) => setTimeout(r, 1400));
  results.guard = await page.evaluate(() => ({
    drawerOpen: document.querySelector('#cartDrawer').classList.contains('show'),
    noticeVisible: !document.querySelector('#authNotice').hidden,
    noticeText: document.querySelector('#authNotice').textContent.trim(),
    isNearAccount: Math.abs(document.querySelector('#cuenta').getBoundingClientRect().top) < 200,
    focused: document.activeElement.id || document.activeElement.className,
    cartCount: document.querySelector('#cartCount').textContent
  }));
  await shot('06-desktop-guard.png');

  // ---- Register valid ----
  await page.type('#regName', 'Ana María Rodríguez');
  await page.type('#regEmail', 'ana@forgegym.co');
  await page.type('#regPhone', '3001234567');
  await page.type('#regPassword', 'Forge2026');
  await page.type('#regPasswordConfirm', 'Forge2026');
  await page.click('#regTerms');
  await page.click('#registerSubmit');
  await new Promise((r) => setTimeout(r, 1900));
  results.register = await page.evaluate(() => ({
    nav: document.querySelector('#navAccount').innerText.trim().replace(/\s+/g, ' '),
    sessionPanel: !document.querySelector('#sessionPanel').hidden,
    authHidden: document.querySelector('#authCard').hidden,
    drawerOpen: document.querySelector('#cartDrawer').classList.contains('show'),
    cartAuthText: document.querySelector('#cartAuthNote').innerText.trim(),
    storedUsers: JSON.parse(localStorage.getItem('forge.users.v1') || '[]').map((u) => ({ email: u.email, hash: u.passHash, phone: u.phone, name: u.name })),
    storedSession: JSON.parse(localStorage.getItem('forge.session.v1') || 'null')
  }));
  await shot('07-desktop-registered.png');

  // ---- Checkout + pay ----
  await page.click('#checkoutBtn');
  await new Promise((r) => setTimeout(r, 900));
  results.checkout = await page.evaluate(() => ({
    modalOpen: document.querySelector('#checkoutModal').classList.contains('show'),
    total: document.querySelector('#checkoutTotal').textContent.trim(),
    user: document.querySelector('#checkoutUser').textContent.trim(),
    payLabel: document.querySelector('#payBtn').textContent.trim(),
    receiptItems: document.querySelectorAll('#checkoutItems li').length
  }));
  await shot('08-desktop-checkout.png');

  await page.click('#payBtn');
  await new Promise((r) => setTimeout(r, 1800));
  results.success = await page.evaluate(() => ({
    successVisible: !document.querySelector('#checkoutSuccessView').hidden,
    footerHidden: document.querySelector('#checkoutFooter').hidden,
    title: document.querySelector('#checkoutTitle').textContent.trim(),
    orderId: document.querySelector('#successOrderId').textContent.trim(),
    date: document.querySelector('#successDate').textContent.trim(),
    plans: document.querySelector('#successItems').textContent.trim(),
    total: document.querySelector('#successTotal').textContent.trim(),
    badgeHidden: document.querySelector('#cartCount').hidden,
    ordersStored: JSON.parse(localStorage.getItem('forge.orders.v1') || '[]').length
  }));
  await shot('09-desktop-success.png');

  await page.click('#successAccountBtn');
  await new Promise((r) => setTimeout(r, 900));
  await instantScroll('#cuenta');
  await new Promise((r) => setTimeout(r, 350));
  results.sessionCard = await page.evaluate(() => ({
    orders: document.querySelectorAll('#sessionPanel .order-item').length,
    orderText: document.querySelector('#sessionPanel .order-item')?.innerText.replace(/\s+/g, ' ').trim(),
    name: document.querySelector('#sessionPanel h3')?.textContent.trim()
  }));
  await shot('10-desktop-session.png');

  // ---- Persistence ----
  await page.reload({ waitUntil: 'networkidle0' });
  await new Promise((r) => setTimeout(r, 500));
  results.persistence = await page.evaluate(() => ({
    session: !document.querySelector('#sessionPanel').hidden,
    navHasDropdown: !!document.querySelector('#navAccount .dropdown'),
    cartBadgeHidden: document.querySelector('#cartCount').hidden,
    storedOrders: document.querySelectorAll('#sessionPanel .order-item').length
  }));

  // ---- Logout + login ----
  await page.click('#navAccount .account-chip');
  await new Promise((r) => setTimeout(r, 350));
  await page.click('#navAccount [data-action="logout"]');
  await new Promise((r) => setTimeout(r, 500));
  results.logout = await page.evaluate(() => ({
    sessionPanelHidden: document.querySelector('#sessionPanel').hidden,
    authVisible: !document.querySelector('#authCard').hidden,
    navText: document.querySelector('#navAccount').innerText.trim(),
    sessionStorage: localStorage.getItem('forge.session.v1')
  }));

  await page.click('#tabLoginBtn');
  await new Promise((r) => setTimeout(r, 250));
  await page.type('#loginEmail', 'ana@forgegym.co');
  await page.type('#loginPassword', 'Forge2026');
  await page.click('#loginSubmit');
  await new Promise((r) => setTimeout(r, 800));
  results.login = await page.evaluate(() => ({
    sessionPanel: !document.querySelector('#sessionPanel').hidden,
    navText: document.querySelector('#navAccount').innerText.trim().replace(/\s+/g, ' '),
    loginAlertHidden: document.querySelector('#loginAlert').hidden
  }));

  // ---- Duplicate email validation ----
  await page.evaluate(() => {
    document.querySelector('#navAccount [data-action="logout"]')?.click();
  });
  await new Promise((r) => setTimeout(r, 500));
  await page.evaluate(() => {
    const tab = document.querySelector('#tabRegisterBtn');
    if (tab) bootstrap.Tab.getOrCreateInstance(tab).show();
  });
  await new Promise((r) => setTimeout(r, 250));
  await page.type('#regName', 'Otra Persona');
  await page.type('#regEmail', 'ANA@forGegym.co');
  await page.type('#regPhone', '3109876543');
  await page.type('#regPassword', 'Forge2026');
  await page.type('#regPasswordConfirm', 'Forge2026');
  await page.click('#regTerms');
  await page.click('#registerSubmit');
  await new Promise((r) => setTimeout(r, 500));
  results.duplicate = await page.evaluate(() => ({
    emailError: document.querySelector('#regEmail').closest('.field').querySelector('.invalid-feedback').textContent.trim(),
    emailInvalid: document.querySelector('#regEmail').classList.contains('is-invalid')
  }));
  await shot('11-desktop-validation.png');

  // ---- Mobile ----
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
  await page.goto('http://localhost:4173/', { waitUntil: 'networkidle0' });
  await new Promise((r) => setTimeout(r, 600));
  await shot('12-mobile-hero.png');
  await revealAll();
  await page.screenshot({ path: path.join('.shots', '12-mobile-full.png'), fullPage: true });
  await instantScroll('#planes');
  await new Promise((r) => setTimeout(r, 300));
  await shot('13-mobile-plans.png');
  await page.click('[data-plan="p3"] [data-add-plan]');
  await new Promise((r) => setTimeout(r, 700));
  await shot('14-mobile-cart.png');
  results.mobile = await page.evaluate(() => ({
    drawerWidth: document.querySelector('#cartDrawer').getBoundingClientRect().width,
    viewport: window.innerWidth,
    checkoutVisible: (() => { const r = document.querySelector('#checkoutBtn').getBoundingClientRect(); return r.top > 0 && r.bottom <= window.innerHeight; })(),
    horizontalOverflow: document.documentElement.scrollWidth > window.innerWidth + 1
  }));
  await page.click('#checkoutBtn');
  await new Promise((r) => setTimeout(r, 900));
  await shot('15-mobile-guard.png');
  await instantScroll('#cuenta');
  await new Promise((r) => setTimeout(r, 300));
  await shot('16-mobile-account.png');

  results.logs = logs;
  fs.writeFileSync(path.join('.shots', 'results.json'), JSON.stringify(results, null, 2));
  console.log(JSON.stringify(results, null, 2));
  await browser.close();
})().catch((err) => {
  console.error('TEST FAILED:', err);
  process.exit(1);
});
