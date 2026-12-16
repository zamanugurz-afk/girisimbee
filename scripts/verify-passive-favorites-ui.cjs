const { chromium } = require('playwright');
const path = require('path');

const ARTIFACT_DIR = path.resolve('C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89');

async function run() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });

  // Authenticate as demo user + preview mode
  await context.addCookies([
    {
      name: 'girisimbee_demo_auth',
      value: '1',
      domain: 'localhost',
      path: '/',
    },
    {
      name: 'gb_preview',
      value: '1',
      domain: 'localhost',
      path: '/',
    },
  ]);

  const page = await context.newPage();

  console.log('Navigating to http://localhost:3000/dashboard/favorilerim ...');
  await page.goto('http://localhost:3000/dashboard/favorilerim', {
    waitUntil: 'networkidle',
  });

  // Verify left nav items
  const navButtons = await page.$$eval('button', buttons => buttons.map(b => b.textContent?.trim()));
  console.log('Nav buttons found:', navButtons.filter(t => t.includes('Favori') || t.includes('İlan')));

  // Check if "Pasif İlanlar" is present in the navigation
  const passiveButton = await page.$('button:has-text("Pasif İlanlar")');
  console.log('Is "Pasif İlanlar" button present in left nav?', !!passiveButton);

  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'verified_favorites_page_with_passive.png') });
  console.log('Saved screenshot: verified_favorites_page_with_passive.png');

  if (passiveButton) {
    console.log('Clicking on "Pasif İlanlar" category...');
    await passiveButton.click();
    await page.waitForTimeout(1000);
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'verified_favorites_passive_tab_clicked.png') });
    console.log('Saved screenshot: verified_favorites_passive_tab_clicked.png');
  }

  await browser.close();
}

run().catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
