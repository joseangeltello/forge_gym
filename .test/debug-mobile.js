const puppeteer = require('puppeteer-core');

(async () => {
  const browser = await puppeteer.launch({
    executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    headless: 'new',
    args: ['--no-sandbox', '--disable-dev-shm-usage']
  });
  const page = await browser.newPage();
  const logs = [];
  page.on('console', (m) => logs.push(`${m.type()}: ${m.text()}`));
  page.on('pageerror', (e) => logs.push(`pageerror: ${e.message}`));
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await page.goto('http://localhost:4173/', { waitUntil: 'networkidle0' });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'networkidle0' });
  await new Promise((r) => setTimeout(r, 400));

  await page.evaluate(() => {
    document.querySelector('#planes').scrollIntoView({ behavior: 'instant' });
  });
  await new Promise((r) => setTimeout(r, 300));

  const btn = await page.$('[data-plan="p3"] [data-add-plan]');
  const box = await btn.boundingBox();
  console.log('add btn box', box);
  await btn.click();
  await new Promise((r) => setTimeout(r, 900));
  console.log('after add:', await page.evaluate(() => ({
    drawer: document.querySelector('#cartDrawer').className,
    items: document.querySelectorAll('#cartItems .cart-item').length,
    cover: !!document.querySelector('.offcanvas-backdrop'),
    checkoutBox: (() => { const r = document.querySelector('#checkoutBtn').getBoundingClientRect(); return { top: r.top, bottom: r.bottom, left: r.left, w: r.width, h: r.height }; })(),
    checkoutVisible: (() => { const r = document.querySelector('#checkoutBtn').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; })(),
    atPoint: (() => { const r = document.querySelector('#checkoutBtn').getBoundingClientRect(); const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return e && (e.id || e.className); })()
  })));

  await page.click('#checkoutBtn');
  await new Promise((r) => setTimeout(r, 1400));
  console.log('after guard:', await page.evaluate(() => ({
    drawerOpen: document.querySelector('#cartDrawer').classList.contains('show'),
    drawerClass: document.querySelector('#cartDrawer').className,
    backdrop: !!document.querySelector('.offcanvas-backdrop'),
    noticeVisible: !document.querySelector('#authNotice').hidden,
    noticeText: document.querySelector('#authNotice').textContent.trim().slice(0, 80),
    scrollY: Math.round(scrollY),
    cuentaTop: Math.round(document.querySelector('#cuenta').getBoundingClientRect().top),
    focused: document.activeElement.id || document.activeElement.tagName,
    bodyStyle: document.body.getAttribute('style'),
    bodyClass: document.body.className
  })));
  console.log('logs', logs);
  await page.screenshot({ path: '.shots/dbg-guard.png' });
  await browser.close();
})();
