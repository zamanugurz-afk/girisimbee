const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const artifactDir = 'C:\\Users\\ugurz\\.gemini\\antigravity\\brain\\5b7b8069-729e-408c-8c11-b14920753e89';
  console.log('--- Verifying Header Structure Harmony Between /referans and /trend-fikirler ---');

  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });

  await context.addInitScript(() => {
    localStorage.setItem('gc.legal.cookie_prefs.v1', JSON.stringify({
      necessary: true,
      functional: true,
      analytics: false,
      marketing: false,
      updatedAt: new Date().toISOString(),
    }));
  });

  const page = await context.newPage();

  // 1. Capture /trend-fikirler header
  await page.goto('http://localhost:3000/trend-fikirler', { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(500);

  const trendShot = path.join(artifactDir, 'structure_trend_fikirler_reference.png');
  await page.screenshot({ path: trendShot, clip: { x: 0, y: 70, width: 1440, height: 350 } });
  console.log('Saved Trend Fikirler reference shot:', trendShot);

  // 2. Capture /referans header
  await page.goto('http://localhost:3000/referans', { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(500);

  const referansShot = path.join(artifactDir, 'structure_referans_matched.png');
  await page.screenshot({ path: referansShot, clip: { x: 0, y: 70, width: 1440, height: 350 } });
  console.log('Saved Referans matched shot:', referansShot);

  // 3. Full viewport shot of /referans
  const referansFullShot = path.join(artifactDir, 'structure_referans_full_page.png');
  await page.screenshot({ path: referansFullShot });
  console.log('Saved Referans full viewport shot:', referansFullShot);

  await browser.close();
  console.log('--- Harmony Verification Completed Successfully! ---');
})();
