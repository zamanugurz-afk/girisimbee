const { chromium } = require('playwright');

async function testLinks() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage();

  const paths = [
    '/kategori/ortak-bul',
    '/kategori/ortaklik',
    '/franchise/buy',
    '/isletme-devri',
    '/radar',
    '/is-kurma-asistani',
    '/is-kurma-asistani#legal-section',
    '/is-kurma-asistani#grants-section',
    '/trend-fikirler',
    '/market',
  ];

  for (const p of paths) {
    try {
      const resp = await page.goto('http://localhost:3000' + p, { waitUntil: 'domcontentloaded', timeout: 15000 });
      const status = resp.status();
      const title = await page.title();
      const h1 = await page.locator('h1').first().textContent().catch(() => 'no h1');
      console.log(`${p} -> status: ${status}, title: "${title.slice(0, 40)}", h1: "${h1.trim().slice(0, 40)}"`);
    } catch (e) {
      console.log(`${p} -> ERROR: ${e.message}`);
    }
  }

  await browser.close();
}

testLinks();
