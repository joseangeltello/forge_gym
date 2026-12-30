const puppeteer = require('puppeteer-core');
(async () => {
  const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--no-sandbox'] });
  const page = await browser.newPage();
  for (const w of [992, 1024, 1100, 1280, 1440, 1920]) {
    await page.setViewport({ width: w, height: 900, deviceScaleFactor: 1 });
    await page.goto('http://localhost:4173/', { waitUntil: 'networkidle0' });
    const r = await page.evaluate(() => {
      const nav = document.querySelector('.site-header .navbar');
      const brand = document.querySelector('.navbar-brand').getBoundingClientRect();
      const actions = document.querySelector('.header-actions').getBoundingClientRect();
      const links = document.querySelector('#mainNav .navbar-nav').getBoundingClientRect();
      return {
        overflow: document.documentElement.scrollWidth > innerWidth + 1,
        navHeight: Math.round(nav.getBoundingClientRect().height),
        brandRight: Math.round(brand.right),
        linksLeft: Math.round(links.left),
        linksRight: Math.round(links.right),
        actionsLeft: Math.round(actions.left),
        actionsRight: Math.round(actions.right),
        headerRight: Math.round(nav.getBoundingClientRect().right)
      };
    });
    console.log(w, JSON.stringify(r));
    if (w === 1024) await page.screenshot({ path: '.shots/dbg-1024.png' });
  }
  await browser.close();
})();
