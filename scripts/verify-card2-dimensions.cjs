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

  const referansSection = page.locator('#referans-section');
  await referansSection.scrollIntoViewIfNeeded();
  await page.waitForTimeout(2000);

  const artifactDir = path.resolve('C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89');
  
  // 1. Tüm kokpit ekran görüntüsü
  const shot1 = path.join(artifactDir, 'referansim_equalized_cockpit.png');
  await referansSection.screenshot({ path: shot1 });
  console.log('Saved cockpit shot to:', shot1);

  // 2. Sağ sütunun yakın çekim görüntüsü
  const rightCol = referansSection.locator('.lg\\:col-span-3').last();
  const shot2 = path.join(artifactDir, 'referansim_right_col_equalized.png');
  await rightCol.screenshot({ path: shot2 });
  console.log('Saved right column shot to:', shot2);

  await browser.close();
}

main().catch((err) => {
  console.error('Error:', err);
  process.exit(1);
});
