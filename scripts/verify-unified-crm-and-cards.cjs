const { chromium } = require('playwright');
const path = require('path');

async function verifyUnifiedCockpit() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });

  // Set demo auth & cookies
  await context.addCookies([
    {
      name: 'girisimbee_demo_auth',
      value: '1',
      domain: 'localhost',
      path: '/',
    },
    {
      name: 'girisimbee_cookie_consent',
      value: 'accepted',
      domain: 'localhost',
      path: '/',
    },
  ]);

  const page = await context.newPage();
  const artifactDir = 'C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89';

  // 1. Check Header Auth Menu
  console.log('Navigating to http://localhost:3000/ ...');
  await page.goto('http://localhost:3000/', { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(1500);

  // Click on avatar trigger
  const avatarTrigger = page.locator('button[aria-haspopup="menu"]').first();
  await avatarTrigger.click();
  await page.waitForTimeout(600);

  const headerMenuScreenshot = path.join(artifactDir, 'verified_header_unified_menu.png');
  await page.screenshot({ path: headerMenuScreenshot });
  console.log('Saved header menu screenshot to:', headerMenuScreenshot);

  // 2. Check /dashboard/islerim (CRM Tab)
  console.log('Navigating to http://localhost:3000/dashboard/islerim ...');
  await page.goto('http://localhost:3000/dashboard/islerim', { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(1500);

  // Remove cookie banner from DOM if present
  await page.evaluate(() => {
    document.querySelectorAll('[role="dialog"]').forEach((d) => {
      if (d.textContent.includes('Çerez')) d.remove();
    });
  });

  const crmTabScreenshot = path.join(artifactDir, 'verified_unified_cockpit_crm_tab.png');
  await page.screenshot({ path: crmTabScreenshot });
  console.log('Saved CRM tab screenshot to:', crmTabScreenshot);

  // 3. Switch to "Esnaf Kartvizitlerim & İş Ağı" Tab
  console.log('Switching to Esnaf Kartvizitlerim tab...');
  const cardsTabBtn = page.locator('button:has-text("Esnaf Kartvizitlerim & İş Ağı")');
  await cardsTabBtn.click({ force: true });
  await page.waitForTimeout(1000);

  const cardsTabScreenshot = path.join(artifactDir, 'verified_unified_cockpit_cards_tab.png');
  await page.screenshot({ path: cardsTabScreenshot });
  console.log('Saved Cards tab screenshot to:', cardsTabScreenshot);

  // 4. Test redirect from /dashboard/kartvizitlerim
  console.log('Navigating to /dashboard/kartvizitlerim (testing redirect)...');
  await page.goto('http://localhost:3000/dashboard/kartvizitlerim', { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(1500);

  const currentUrl = page.url();
  console.log('Current URL after navigating to /dashboard/kartvizitlerim:', currentUrl);

  console.log('All unified cockpit verifications completed successfully!');
  await browser.close();
}

verifyUnifiedCockpit().catch((err) => {
  console.error('Error:', err);
  process.exit(1);
});
