const { chromium } = require('playwright');
const path = require('path');

async function main() {
  const browser = await chromium.launch({
    channel: 'msedge',
    headless: true,
  });

  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
  });

  const page = await context.newPage();

  console.log('Navigating to http://localhost:3000...');
  await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForTimeout(3000);

  console.log('Scrolling to #referans-section...');
  const referansSection = page.locator('#referans-section');
  await referansSection.scrollIntoViewIfNeeded();
  await page.waitForTimeout(2000);

  // Haritadaki pop-up açık mı kontrol et
  const popup = page.locator('.referans-leaflet-popup').first();
  await popup.waitFor({ state: 'visible', timeout: 5000 });

  // Pop-up içindeki tel ve mailto linklerini say
  const telLinks = await popup.locator('a[href^="tel:"]').count();
  const mailtoLinks = await popup.locator('a[href^="mailto:"]').count();

  console.log('Tel links count in popup:', telLinks);
  console.log('Mailto links count in popup:', mailtoLinks);

  // Telefon ve e-posta metinlerinin görünür olduğunu doğrula
  const phoneText = await popup.locator('span:has-text("543 21 09")').count();
  const emailText = await popup.locator('span:has-text("@guvensigorta.com")').count();

  console.log('Phone span count:', phoneText);
  console.log('Email span count:', emailText);

  // Pop-up ekran görüntüsü al
  const artifactDir = path.resolve('C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89');
  const shotPath = path.join(artifactDir, 'non_clickable_contact_card_popup.png');
  await popup.screenshot({ path: shotPath });
  console.log('Saved popup closeup screenshot to:', shotPath);

  if (telLinks === 0 && mailtoLinks === 0 && phoneText > 0 && emailText > 0) {
    console.log('SUCCESS: Phone and email are static non-clickable spans!');
  } else {
    throw new Error('Verification failed: Links still exist or text missing');
  }

  await browser.close();
}

main().catch((err) => {
  console.error('Error:', err);
  process.exit(1);
});
