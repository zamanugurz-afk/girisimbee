const { chromium } = require('playwright');

async function testListingLinks() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage();

  page.on('console', msg => {
    console.log(`[CONSOLE ${msg.type()}]:`, msg.text());
  });
  page.on('pageerror', err => {
    console.error(`[PAGE ERROR]:`, err.message);
  });

  await page.goto('http://localhost:3000/kesfet', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);

  // Get all listing card links
  const links = await page.$$eval('a[href^="/ilan/"]', elements =>
    elements.map(el => el.getAttribute('href')).filter(href => href && href !== '/ilan/olustur')
  );

  console.log(`Found ${links.length} listing links on /kesfet:`, links.slice(0, 5));

  for (const href of links.slice(0, 3)) {
    const start = Date.now();
    console.log(`\nNavigating to ${href}...`);
    try {
      const res = await page.goto(`http://localhost:3000${href}`, { waitUntil: 'domcontentloaded', timeout: 30000 });
      const duration = Date.now() - start;
      console.log(`Result for ${href}: HTTP ${res.status()} in ${duration}ms`);
    } catch (e) {
      console.error(`Error loading ${href}:`, e.message);
    }
  }

  await browser.close();
}

testListingLinks();
