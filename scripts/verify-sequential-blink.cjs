const { chromium } = require('playwright');
const path = require('path');

async function testSequentialBlink() {
  console.log('Testing 30s sequential blink in Playwright...');
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  const page = await context.newPage();

  const artifactDir = path.join(
    'C:',
    'Users',
    'ugurz',
    '.gemini',
    'antigravity',
    'brain',
    '5b7b8069-729e-408c-8c11-b14920753e89'
  );

  try {
    await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded', timeout: 30000 });
    const cockpit = page.locator('#cockpit-container');
    await cockpit.scrollIntoViewIfNeeded();

    console.log('Waiting for the 30s cycle to trigger (detecting .animate-tab-blink on DOM)...');
    
    // Wait for the first blinking tab (Assistant) to appear with .animate-tab-blink
    await page.waitForFunction(
      () => {
        const el = document.querySelector('.animate-tab-blink');
        return el !== null;
      },
      null,
      { timeout: 60000 }
    );

    const firstBlinkingText = await page.evaluate(() => {
      const el = document.querySelector('.animate-tab-blink');
      return el ? el.textContent : null;
    });
    console.log('Detected blinking tab 1:', firstBlinkingText);
    await cockpit.screenshot({ path: path.join(artifactDir, 'blink_1_detected.png') });

    // Wait for the second blinking tab (Legal)
    await page.waitForTimeout(1300);
    const secondBlinkingText = await page.evaluate(() => {
      const el = document.querySelector('.animate-tab-blink');
      return el ? el.textContent : null;
    });
    console.log('Detected blinking tab 2:', secondBlinkingText);
    await cockpit.screenshot({ path: path.join(artifactDir, 'blink_2_detected.png') });

    // Wait for the third blinking tab (Grants)
    await page.waitForTimeout(1300);
    const thirdBlinkingText = await page.evaluate(() => {
      const el = document.querySelector('.animate-tab-blink');
      return el ? el.textContent : null;
    });
    console.log('Detected blinking tab 3:', thirdBlinkingText);
    await cockpit.screenshot({ path: path.join(artifactDir, 'blink_3_detected.png') });

    // Wait for blink cycle to finish
    await page.waitForTimeout(1500);
    const noneBlinking = await page.evaluate(() => {
      return document.querySelector('.animate-tab-blink') === null;
    });
    console.log('All tabs stopped blinking (cycle complete):', noneBlinking);

    // Verify Lokasyon Radarı is still active and was NOT switched
    const radarTab = cockpit.locator('button:has-text("Lokasyon Radarı")');
    const radarClasses = await radarTab.getAttribute('class');
    const isRadarActive = radarClasses.includes('border-emerald-500');
    console.log('Lokasyon Radarı remained continuously active:', isRadarActive);
    await cockpit.screenshot({ path: path.join(artifactDir, 'blink_cycle_finished.png') });

    if (firstBlinkingText && secondBlinkingText && thirdBlinkingText && noneBlinking && isRadarActive) {
      console.log('=== FULL SEQUENTIAL BLINK CYCLE TEST PASSED SUCCESSFULLY! ===');
    }
  } catch (err) {
    console.error('Error during test:', err);
    process.exit(1);
  } finally {
    await browser.close();
  }
}

testSequentialBlink();
