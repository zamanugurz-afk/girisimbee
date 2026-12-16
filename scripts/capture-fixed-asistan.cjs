const { chromium } = require('playwright');
const path = require('path');

async function capture() {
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

  const screenshot1 = path.join(artifactDir, 'is_kurma_asistani_fixed.png');
  await page.screenshot({ path: screenshot1, fullPage: false });
  console.log('Saved viewport screenshot to:', screenshot1);

  const screenshot2 = path.join(artifactDir, 'is_kurma_asistani_fixed_full.png');
  await page.screenshot({ path: screenshot2, fullPage: true });
  console.log('Saved fullpage screenshot to:', screenshot2);

  await browser.close();
}

capture().catch(err => {
  console.error(err);
  process.exit(1);
});
