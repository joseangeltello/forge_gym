const puppeteer = require('puppeteer-core');
(async () => {
  const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--no-sandbox', '--allow-file-access-from-files'] });
  const page = await browser.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('file:///C:/Users/DELL/Documents/Qoder/2026-11-14/f656fa29/index.html', { waitUntil: 'networkidle0' });
  await page.evaluate(async () => {
    const h = document.documentElement.scrollHeight;
    for (let y = 0; y < h; y += 600) { window.scrollTo({ top: y, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 80)); }
    window.scrollTo({ top: 0, behavior: 'instant' });
  });
  await new Promise((r) => setTimeout(r, 900));
  console.log(JSON.stringify(await page.evaluate(() => ({
    imgsLoaded: [...document.images].every((i) => i.complete && i.naturalWidth > 0),
    brokenImgs: [...document.images].filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.src),
    revealVisible: [...document.querySelectorAll('.reveal')].every((el) => el.classList.contains('is-visible')),
    plans: document.querySelectorAll('[data-plan-card]').length
  }))));
  console.log('errors:', errs);
  await browser.close();
})();
