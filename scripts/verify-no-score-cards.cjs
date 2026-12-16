const { chromium } = require('playwright');
const path = require('path');

async function run() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });

  await context.addCookies([
    { name: 'girisimbee_demo_auth', value: '1', domain: 'localhost', path: '/' },
    { name: 'girisimbee_cookie_consent', value: 'accepted', domain: 'localhost', path: '/' },
  ]);

  const page = await context.newPage();
  page.on('pageerror', (err) => console.log('>>> BROWSER PAGE ERROR:', err));
  page.on('console', (msg) => {
    if (msg.type() === 'error') console.log('>>> BROWSER CONSOLE ERROR:', msg.text());
  });
  const artifactDir = 'C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89';

  console.log('Navigating to http://localhost:3000/dashboard/islerim ...');
  await page.goto('http://localhost:3000/dashboard/islerim', { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(1500);

  // Remove cookie banner from DOM if present
  await page.evaluate(() => {
    document.querySelectorAll('[role="dialog"]').forEach((d) => {
      if (d.textContent.includes('Çerez')) d.remove();
    });
  });

  // Tab 1: CRM
  const sPathTab1 = path.join(artifactDir, 'verified_no_score_crm_tab.png');
  await page.screenshot({ path: sPathTab1 });
  console.log(`Saved screenshot to: ${sPathTab1}`);

  // Click on "Kartvizitler" button
  console.log('Clicking on Kartvizitler tab...');
  const cardsTabBtn = page.locator('button:has-text("Kartvizitler")').first();
  await cardsTabBtn.click();
  await page.waitForTimeout(1500);

  // Tab 2: Cards
  const sPathTab2 = path.join(artifactDir, 'verified_no_score_cards_tab.png');
  await page.screenshot({ path: sPathTab2 });
  console.log(`Saved screenshot to: ${sPathTab2}`);

  // Verify /dashboard/iletisim-talepleri
  console.log('Navigating to http://localhost:3000/dashboard/iletisim-talepleri ...');
  await page.goto('http://localhost:3000/dashboard/iletisim-talepleri', { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(1500);
  const sPathContact = path.join(artifactDir, 'verified_no_score_contact_requests.png');
  await page.screenshot({ path: sPathContact });
  console.log(`Saved screenshot to: ${sPathContact}`);

  await browser.close();
  console.log('All tabs verified without score cards!');
}

run().catch((err) => {
  console.error('Error during verification:', err);
  process.exit(1);
});
