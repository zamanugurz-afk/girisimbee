const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });

  await page.goto('http://localhost:3000/zamansigorta/kasko', { waitUntil: 'networkidle' });
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'C:/Users/ugurz/.gemini/antigravity/brain/d4e2842a-8184-474a-96e2-b38ecfd6ee7c/removed_badge_kasko.png', fullPage: false });
  console.log('Saved removed_badge_kasko.png');

  // Verify SEDDK is not present in main
  const hasSeddk = await page.locator('main').innerText();
  console.log('Contains SEDDK in main:', hasSeddk.includes('SEDDK & SBM Onaylı'));

  await browser.close();
})();
