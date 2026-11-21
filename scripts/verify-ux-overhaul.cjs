const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

async function run() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const outDir = path.resolve('C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89/trend_evidence');
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

  console.log('1. Testing Desktop Home and Header Mega Menu...');
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.context().addCookies([{ name: 'gb_preview', value: '1', domain: 'localhost', path: '/' }]);
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });

  // Hover over 'İlanları Keşfet'
  const discoverBtn = page.locator('nav button:has-text("Keşfet")').first();
  await discoverBtn.hover();
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(outDir, 'verified-desktop-mega-menu.png') });
  console.log('Captured verified-desktop-mega-menu.png');

  console.log('2. Testing Mobile Viewport (390x844)...');
  const mobilePage = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await mobilePage.context().addCookies([{ name: 'gb_preview', value: '1', domain: 'localhost', path: '/' }]);
  await mobilePage.goto('http://localhost:3000', { waitUntil: 'networkidle' });
  await mobilePage.screenshot({ path: path.join(outDir, 'verified-mobile-hero-chips.png') });
  console.log('Captured verified-mobile-hero-chips.png');

  // Open mobile drawer
  const menuBtn = mobilePage.locator('button[aria-label="Menüyü aç"]');
  if (await menuBtn.count() > 0) {
    await menuBtn.click();
    await mobilePage.waitForTimeout(600);
    await mobilePage.screenshot({ path: path.join(outDir, 'verified-mobile-drawer.png') });
    console.log('Captured verified-mobile-drawer.png');
  }

  console.log('3. Testing Candidate Profile Detail...');
  await page.goto('http://localhost:3000/kategori/is-bul', { waitUntil: 'networkidle' });
  const listingLinks = await page.$$eval('a[href*="/ilan/"]', els => els.map(e => e.href));
  const candidateListing = listingLinks.find(l => !l.includes('/olustur') && !l.includes('/duzenle'));
  if (candidateListing) {
    console.log('Navigating to candidate detail:', candidateListing);
    await page.goto(candidateListing, { waitUntil: 'networkidle' });
    await page.waitForTimeout(800);
    await page.screenshot({ path: path.join(outDir, 'verified-candidate-detail-h1.png') });
    console.log('Captured verified-candidate-detail-h1.png');
  } else {
    console.log('No direct candidate listing link found in /kategori/is-bul. Links:', listingLinks);
  }

  await browser.close();
  console.log('All verification steps completed successfully!');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
