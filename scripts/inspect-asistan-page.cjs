const { chromium } = require('playwright');
const path = require('path');

async function inspectPage() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  
  await page.goto('http://localhost:3000/is-kurma-asistani', { waitUntil: 'networkidle' });
  
  const artifactDir = path.join(
    'C:',
    'Users',
    'ugurz',
    '.gemini',
    'antigravity',
    'brain',
    '5b7b8069-729e-408c-8c11-b14920753e89'
  );

  const screenshotPath = path.join(artifactDir, 'is_kurma_asistani_current.png');
  await page.screenshot({ path: screenshotPath, fullPage: false });
  console.log('Saved screenshot to:', screenshotPath);

  // Also check elements overlapping header
  const header = await page.locator('header').boundingBox();
  const breadcrumb = await page.locator('text=Ana Sayfaya Dön').boundingBox();
  console.log('Header bounding box:', header);
  console.log('Breadcrumb bounding box:', breadcrumb);

  await browser.close();
}

inspectPage().catch(err => {
  console.error(err);
  process.exit(1);
});
