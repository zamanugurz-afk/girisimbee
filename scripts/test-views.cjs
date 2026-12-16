const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  try {
    // 1. Check form page
    await page.goto('http://localhost:3000/zamansigorta/kasko', { waitUntil: 'networkidle' });
    await page.screenshot({ path: 'C:/Users/ugurz/.gemini/antigravity/brain/d4e2842a-8184-474a-96e2-b38ecfd6ee7c/current_form_view.png', fullPage: false });
    console.log('Saved current_form_view.png');

    // 2. Check main page dropdown
    await page.goto('http://localhost:3000/zamansigorta', { waitUntil: 'networkidle' });
    // Click on "Sağlık" button in nav
    const saglikBtn = await page.locator('nav button:has-text("Sağlık")').first();
    if (await saglikBtn.count() > 0) {
      await saglikBtn.click();
      await page.waitForTimeout(500);
      await page.screenshot({ path: 'C:/Users/ugurz/.gemini/antigravity/brain/d4e2842a-8184-474a-96e2-b38ecfd6ee7c/current_nav_dropdown.png', fullPage: false });
      console.log('Saved current_nav_dropdown.png');
    }
  } catch (err) {
    console.error('Error:', err);
  } finally {
    await browser.close();
  }
})();
