const { chromium } = require('playwright');
const path = require('path');

async function testCallbackModal() {
  const artifactDir = 'C:\\Users\\ugurz\\.gemini\\antigravity\\brain\\d4e2842a-8184-474a-96e2-b38ecfd6ee7c';
  const browser = await chromium.launch({ channel: 'msedge', headless: true });

  const viewports = [
    { name: 'desktop_900p', width: 1440, height: 900 },
    { name: 'laptop_768p', width: 1366, height: 768 },
    { name: 'compact_700p', width: 1280, height: 700 },
  ];

  for (const vp of viewports) {
    const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
    await page.goto('http://localhost:3000/zamansigorta', { waitUntil: 'networkidle' });

    // Click the center wheel button to open CallbackModal
    const centerBtn = page.locator('button[title*="Arayalım"]').first();
    await centerBtn.waitFor({ state: 'visible', timeout: 5000 });
    await centerBtn.click({ force: true });
    await page.waitForTimeout(600);

    // Verify modal and DEVAM ET button are visible
    const submitBtn = page.locator('button[type="submit"]:has-text("DEVAM ET")');
    const isVisible = await submitBtn.isVisible();
    const box = await submitBtn.boundingBox();
    console.log(`Viewport ${vp.name}: Submit button visible = ${isVisible}, Box =`, box);

    // Screenshot the modal
    await page.screenshot({ path: path.join(artifactDir, `audit_callback_modal_${vp.name}.png`) });
    console.log(`Saved audit_callback_modal_${vp.name}.png`);

    await page.close();
  }

  await browser.close();
  console.log('All CallbackModal verification screenshots completed successfully.');
}

testCallbackModal().catch(console.error);
