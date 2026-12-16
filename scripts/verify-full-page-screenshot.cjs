const { chromium } = require('playwright');
const path = require('path');

async function captureFullPage() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1200 } });

  await page.goto('http://localhost:3000', { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(2000);

  const brainDir = 'c:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89';

  // 1. Hero + Bento
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(brainDir, 'verified_view1_hero_and_bento_wide.png') });

  // 2. Market + Cockpit
  const cockpit = page.locator('#cockpit-container');
  await cockpit.scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(brainDir, 'verified_view2_cockpit_aligned.png') });

  // 3. Referans Section
  const referans = page.locator('#referans-section');
  await referans.scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(brainDir, 'verified_view3_referans_aligned.png') });

  console.log('Successfully captured 3 comprehensive verification views.');
  await browser.close();
}

captureFullPage();
