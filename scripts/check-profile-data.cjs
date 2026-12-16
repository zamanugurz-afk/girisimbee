const { chromium } = require('playwright');

async function check() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage();
  await page.goto('http://localhost:3000/profil/ahmet-yilmaz', { waitUntil: 'networkidle' });
  const h1 = await page.locator('h1').first().textContent();
  const username = await page.locator('p:has-text("@")').first().textContent().catch(() => '');
  console.log('Profile H1:', h1);
  console.log('Profile username:', username);
  await browser.close();
}

check().catch(console.error);
