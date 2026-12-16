const { chromium } = require('playwright');
const path = require('path');

const ARTIFACT_DIR = 'C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89';

async function main() {
  console.log('🚀 Verifying Solid Opaque Proposal Modal (No background bleed)...');
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });

  await context.addCookies([
    { name: 'girisimbee_demo_auth', value: '1', domain: 'localhost', path: '/' },
    { name: 'girisimbee_cookie_consent', value: 'accepted', domain: 'localhost', path: '/' },
  ]);

  const page = await context.newPage();
  await page.goto('http://localhost:3000/dashboard/islerim', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);

  // Click "Hızlı Teklif Ver"
  const quoteButton = page.locator('button:has-text("Hızlı Teklif Ver")').first();
  await quoteButton.waitFor({ state: 'visible', timeout: 10000 });
  await quoteButton.click();
  await page.waitForTimeout(1000);

  // Modal element
  const modal = page.locator('.fixed.inset-0 .relative.my-4, .fixed.inset-0 .relative.my-6').first();
  await modal.waitFor({ state: 'visible', timeout: 5000 });

  // Take screenshot of the modal
  const screenshotPath = path.join(ARTIFACT_DIR, 'verified_solid_modal_no_bleed.png');
  await page.screenshot({ path: screenshotPath });
  console.log('📸 Saved screenshot to:', screenshotPath);

  // Also take a cropped screenshot of the modal container
  const modalBox = await modal.boundingBox();
  console.log('Modal box:', modalBox);
  if (modalBox) {
    await modal.screenshot({ path: path.join(ARTIFACT_DIR, 'verified_modal_cropped_clean.png') });
    console.log('📸 Saved cropped modal screenshot');
  }

  await browser.close();
  console.log('🎉 Solid modal verification completed successfully!');
}

main().catch((err) => {
  console.error('❌ Verification failed:', err);
  process.exit(1);
});
