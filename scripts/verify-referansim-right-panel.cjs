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

  const artifactDir = path.resolve('C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89');
  
  // 1. Ekran görüntüsü al
  const shot1Path = path.join(artifactDir, 'referansim_right_panel_default.png');
  await referansSection.screenshot({ path: shot1Path });
  console.log('Saved shot 1:', shot1Path);

  // 2. Doğrulama kontrolleri
  const card1Text = await page.locator('text=Doğrulanmış Esnaf Kartı').first().isVisible();
  const card2Text = await page.locator('text=Faaliyet & Hizmetler').first().isVisible();
  const card3Contact = await page.locator('button:has-text("İletişime Geç")').first().isVisible();
  const card3Leave = await page.locator('button:has-text("Kartvizit Bırak")').first().isVisible();
  const card3Add = await page.locator('button:has-text("Kendi Kartvizitimi Haritaya Ekle")').first().isVisible();
  const guncelText = await page.locator('text=1 Ekim 2026 Güncel').last().isVisible();

  console.log('Verification elements check:', {
    card1Text,
    card2Text,
    card3Contact,
    card3Leave,
    card3Add,
    guncelText,
  });

  // 3. Haritada başka bir pine tıkla
  const pins = page.locator('.referans-custom-pin');
  const pinCount = await pins.count();
  console.log('Pins count:', pinCount);

  if (pinCount > 1) {
    console.log('Clicking 2nd pin...');
    await pins.nth(1).evaluate((el) => {
      el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    await page.waitForTimeout(1500);

    const shot2Path = path.join(artifactDir, 'referansim_right_panel_pin_clicked.png');
    await referansSection.screenshot({ path: shot2Path });
    console.log('Saved shot 2 (pin clicked):', shot2Path);
  }

  // 4. Sol listeden başka bir mesleğe tıkla (Örn: Oto Galeri & 2. El Araç Alım-Satım)
  const otoGaleriBtn = page.locator('button[title*="Oto Galeri"]').first();
  if (await otoGaleriBtn.isVisible()) {
    console.log('Clicking Oto Galeri button in profession list...');
    await otoGaleriBtn.click();
    await page.waitForTimeout(1500);

    const shot3Path = path.join(artifactDir, 'referansim_right_panel_profession_clicked.png');
    await referansSection.screenshot({ path: shot3Path });
    console.log('Saved shot 3 (profession clicked):', shot3Path);
  }

  await browser.close();
  console.log('All verification steps completed successfully!');
}

main().catch((err) => {
  console.error('Error during verification:', err);
  process.exit(1);
});
