const { chromium } = require('playwright');
const path = require('path');

async function main() {
  const artifactDir = 'C:\\Users\\ugurz\\.gemini\\antigravity\\brain\\d4e2842a-8184-474a-96e2-b38ecfd6ee7c';
  
  const browser = await chromium.launch({
    channel: 'msedge',
    headless: true
  });

  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 }
  });

  const page = await context.newPage();

  console.log('Navigating to http://localhost:3000/zamansigorta ...');
  await page.goto('http://localhost:3000/zamansigorta', { waitUntil: 'networkidle', timeout: 30000 });

  // 1. Capture main home hero & showcase
  await page.screenshot({ path: path.join(artifactDir, 'audit_home_sanitized_hero.png'), fullPage: false });
  console.log('Saved audit_home_sanitized_hero.png');

  // Scroll to showcase section
  const showcase = page.locator('#sigorta-vitrini');
  if (await showcase.count() > 0) {
    await showcase.scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(artifactDir, 'audit_showcase_sanitized.png'), fullPage: false });
    console.log('Saved audit_showcase_sanitized.png');
  }

  // Scroll back to top
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(500);

  // Click on car to open modal
  const carBtn = page.locator('#CarHotspot, [aria-label="Kasko ve Zorunlu Trafik Sigortası"]').first();
  if (await carBtn.count() > 0) {
    await carBtn.click();
    await page.waitForTimeout(1000);
    await page.screenshot({ path: path.join(artifactDir, 'audit_modal_kasko_sanitized.png'), fullPage: false });
    console.log('Saved audit_modal_kasko_sanitized.png');
  }

  // Click on Trafik tab inside modal
  const trafikTab = page.locator('button:has-text("Zorunlu Trafik")').first();
  if (await trafikTab.count() > 0) {
    await trafikTab.click();
    await page.waitForTimeout(600);
    await page.screenshot({ path: path.join(artifactDir, 'audit_modal_trafik_sanitized.png'), fullPage: false });
    console.log('Saved audit_modal_trafik_sanitized.png');
  }

  // Close modal
  const closeBtn = page.locator('button[aria-label="Kapat"]').first();
  if (await closeBtn.count() > 0) {
    await closeBtn.click();
    await page.waitForTimeout(500);
  }

  // 2. Navigate to slug page: /zamansigorta/kasko
  console.log('Navigating to http://localhost:3000/zamansigorta/kasko ...');
  await page.goto('http://localhost:3000/zamansigorta/kasko', { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(artifactDir, 'audit_slug_kasko_sanitized.png'), fullPage: false });
  console.log('Saved audit_slug_kasko_sanitized.png');

  // 3. Navigate to slug page: /zamansigorta/bireysel-emeklilik
  console.log('Navigating to http://localhost:3000/zamansigorta/bireysel-emeklilik ...');
  await page.goto('http://localhost:3000/zamansigorta/bireysel-emeklilik', { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(artifactDir, 'audit_slug_bes_sanitized.png'), fullPage: false });
  console.log('Saved audit_slug_bes_sanitized.png');

  await browser.close();
  console.log('All verification screenshots captured successfully!');
}

main().catch(err => {
  console.error('Error running playwright:', err);
  process.exit(1);
});
