const { chromium } = require('playwright');
const path = require('path');

async function testContinuousFlow() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });

  console.log('--- 1. Navigating to Home Page ---');
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(1000);

  const brainDir = 'c:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89';

  const orbitContainer = page.locator('div[aria-label="Ekosistem Modülleri"]');
  await orbitContainer.scrollIntoViewIfNeeded();

  // Check animation attributes
  const radarAnimInfo = await page.evaluate(() => {
    const sweepG = document.querySelector('div[aria-label="Ekosistem Modülleri"] svg g.animate-spin');
    const inners = Array.from(document.querySelectorAll('.gc-radar-node-inner'));
    return {
      hasAnimateSpin: !!sweepG,
      animationDuration: sweepG ? sweepG.style.animationDuration : null,
      animationTiming: sweepG ? sweepG.style.animationTimingFunction : null,
      innerCount: inners.length,
      sampleAnimation: inners[0] ? inners[0].style.animation : null,
      sampleDelay: inners[0] ? inners[0].style.animationDelay : null,
      nodeDelays: inners.map(el => el.style.animationDelay)
    };
  });

  console.log('Radar Animation Info:', JSON.stringify(radarAnimInfo, null, 2));

  // Take 3 snapshots across time (0s, 0.8s, 1.7s) to visually confirm continuous linear rotation and node sweep
  await page.waitForTimeout(200);
  await orbitContainer.screenshot({ path: path.join(brainDir, 'verified_continuous_radar_t0.png') });
  console.log('Captured continuous t0 screenshot');

  await page.waitForTimeout(800);
  await orbitContainer.screenshot({ path: path.join(brainDir, 'verified_continuous_radar_t1.png') });
  console.log('Captured continuous t1 screenshot (+800ms)');

  await page.waitForTimeout(900);
  await orbitContainer.screenshot({ path: path.join(brainDir, 'verified_continuous_radar_t2.png') });
  console.log('Captured continuous t2 screenshot (+1700ms)');

  // Test Hover override
  console.log('--- 2. Testing Hover Override ---');
  const ustalar = page.locator('div[aria-label="Ekosistem Modülleri"] a:has-text("Ustalar")');
  await ustalar.hover();
  await page.waitForTimeout(300);
  await orbitContainer.screenshot({ path: path.join(brainDir, 'verified_continuous_radar_hover.png') });
  console.log('Captured continuous hover screenshot');

  await browser.close();
  console.log('--- Verification Complete ---');
}

testContinuousFlow();
