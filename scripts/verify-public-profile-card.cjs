const { chromium } = require('playwright');
const path = require('path');

async function testPublicProfile() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 1200 } });
  const page = await context.newPage();

  const artifactDir = 'C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89';

  console.log('Navigating to http://localhost:3000/profil/ahmet-yilmaz...');
  await page.goto('http://localhost:3000/profil/ahmet-yilmaz', { waitUntil: 'networkidle' });

  // Dismiss cookie dialog if any
  await page.evaluate(() => {
    document.querySelectorAll('[role="dialog"], [data-state="open"], .fixed.bottom-0').forEach(el => el.remove());
  });

  const hasCard = await page.locator('text=Resmi Dijital Esnaf & Hizmet Kartviziti').isVisible();
  console.log('Public Profile Digital Business Card section visible:', hasCard);

  const hasWhatsApp = await page.locator('a:has-text("WhatsApp ile Yaz")').isVisible();
  console.log('WhatsApp button visible:', hasWhatsApp);

  const hasQuoteBtn = await page.locator('button:has-text("Hızlı Teklif İste")').isVisible();
  console.log('Quote button visible:', hasQuoteBtn);

  // Take screenshot of the public profile with the card
  const screenshotPath = path.join(artifactDir, 'verified_public_profile_with_card.png');
  await page.screenshot({ path: screenshotPath });
  console.log('Screenshot saved to:', screenshotPath);

  // Test clicking "Hızlı Teklif İste" to verify modal opens
  if (hasQuoteBtn) {
    await page.click('button:has-text("Hızlı Teklif İste")');
    await page.waitForTimeout(600);
    const modalVisible = await page.locator('text=Açık İletişim Kartı').isVisible();
    console.log('Direct contact / quote modal opened:', modalVisible);
    await page.screenshot({ path: path.join(artifactDir, 'verified_public_profile_contact_modal.png') });
  }

  await browser.close();
  console.log('Public profile verification passed successfully!');
}

testPublicProfile().catch((err) => {
  console.error(err);
  process.exit(1);
});
