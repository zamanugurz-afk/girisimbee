const { chromium } = require('playwright');

async function benchmark() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage();

  page.on('console', msg => {
    if (msg.type() === 'error' || msg.type() === 'warning') {
      console.log(`[BROWSER ${msg.type().toUpperCase()}]:`, msg.text());
    }
  });

  const urls = [
    'http://localhost:3000/',
    'http://localhost:3000/kesfet',
    'http://localhost:3000/ilan/olustur',
  ];

  for (const url of urls) {
    const start = Date.now();
    try {
      const res = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
      const duration = Date.now() - start;
      console.log(`URL: ${url} -> Status: ${res.status()} -> Duration: ${duration}ms`);
    } catch (e) {
      console.error(`Failed ${url}:`, e.message);
    }
  }

  // Find a listing from /kesfet and navigate to it
  try {
    await page.goto('http://localhost:3000/kesfet', { waitUntil: 'domcontentloaded' });
    const listingLink = page.locator('a[href^="/ilan/"]').first();
    const href = await listingLink.getAttribute('href');
    console.log('Testing listing detail link:', href);
    if (href) {
      const start = Date.now();
      const res = await page.goto(`http://localhost:3000${href}`, { waitUntil: 'domcontentloaded', timeout: 30000 });
      console.log(`Listing ${href} -> Status: ${res.status()} -> Duration: ${Date.now() - start}ms`);
    }
  } catch (e) {
    console.error('Listing detail error:', e.message);
  }

  await browser.close();
}

benchmark();
