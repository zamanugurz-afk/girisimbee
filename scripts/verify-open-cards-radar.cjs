const { chromium } = require('playwright');
const path = require('path');

async function main() {
  const browser = await chromium.launch({
    channel: 'msedge',
    headless: true,
  });

  const context = await browser.newContext({
    viewport: { width: 1440, height: 950 },
  });

  const page = await context.newPage();

  console.log('1. Navigating to http://localhost:3000 ...');
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle', timeout: 30000 });

  // Scroll to #referans-section
  const section = page.locator('#referans-section');
  await section.waitFor({ state: 'visible', timeout: 15000 });
  await section.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1500);

  const screenshotDir = 'C:\\Users\\ugurz\\.gemini\\antigravity\\brain\\5b7b8069-729e-408c-8c11-b14920753e89';
  
  // Screenshot 1: Overview with Open Card, no location badge, and "İletişime Geç"
  const out1 = path.join(screenshotDir, 'referansim_radar_open_card.png');
  await section.screenshot({ path: out1 });
  console.log('Saved open card screenshot to:', out1);

  // 2. Set demo auth so user is authenticated
  console.log('2. Setting authenticated session to test DirectContactModal...');
  await page.evaluate(() => {
    localStorage.setItem('girisimbee_demo_auth', '1');
    document.cookie = 'girisimbee_demo_auth=1; path=/';
  });

  await page.reload({ waitUntil: 'networkidle' });
  const sectionReloaded = page.locator('#referans-section');
  await sectionReloaded.waitFor({ state: 'visible', timeout: 15000 });
  await sectionReloaded.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1500);

  // Click on "💬 İletişime Geç" as authenticated user
  const contactBtn = sectionReloaded.locator('button:has-text("İletişime Geç")');
  console.log('Contact button count:', await contactBtn.count());
  await contactBtn.first().click();
  await page.waitForTimeout(1000);

  // Screenshot 2: DirectContactModal open
  const out2 = path.join(screenshotDir, 'referansim_radar_direct_contact_modal.png');
  await page.screenshot({ path: out2 });
  console.log('Saved DirectContactModal screenshot to:', out2);

  await browser.close();
  console.log('All verifications finished successfully!');
}

main().catch((err) => {
  console.error('Error in verification:', err);
  process.exit(1);
});
