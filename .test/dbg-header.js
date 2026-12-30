const puppeteer = require('puppeteer-core');
(async () => {
  const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--no-sandbox'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await page.goto('http://localhost:4173/', { waitUntil: 'networkidle0' });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'networkidle0' });
  await page.evaluate(() => document.querySelector('[data-plan="p3"] [data-add-plan]').click());
  await new Promise((r) => setTimeout(r, 800));
  console.log(await page.evaluate(() => {
    const h = document.querySelector('#cartDrawer .offcanvas-header');
    const cs = getComputedStyle(h);
    const kids = [...h.children].map((c) => { const r = c.getBoundingClientRect(); return { tag: c.tagName, cls: c.className, x: r.x, right: r.right, w: r.width, display: getComputedStyle(c).display, flex: getComputedStyle(c).flex, order: getComputedStyle(c).order }; });
    return { display: cs.display, justify: cs.justifyContent, flexWrap: cs.flexWrap, dir: cs.flexDirection, width: h.getBoundingClientRect().width, kids, html: h.outerHTML.slice(0, 400) };
  }));
  await browser.close();
})();
