const { chromium } = require('playwright');
const path = require('path');

async function verifyAuthMenu() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });

  // Set demo auth cookie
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

  console.log('Navigating to http://localhost:3000/ ...');
  await page.goto('http://localhost:3000/', {
    waitUntil: 'networkidle',
    timeout: 30000,
  });

  await page.waitForTimeout(1500);

  // Click on the user avatar / profile menu in header
  const profileTrigger = page.locator('button[aria-haspopup="menu"]').first();
  console.log('Clicking profile trigger in header...');
  await profileTrigger.click();
  await page.waitForTimeout(800);

  // Check if "İşlerim & Teklif CRM" is visible
  const islerimItem = page.locator('text="İşlerim & Teklif CRM"');
  const isVisible = await islerimItem.isVisible();
  console.log('Is "İşlerim & Teklif CRM" visible in header dropdown?', isVisible);

  const artifactDir = 'C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89';
  const screenshotPath = path.join(artifactDir, 'verified_header_auth_menu_islerim.png');
  await page.screenshot({ path: screenshotPath });
  console.log('Saved screenshot to:', screenshotPath);

  await browser.close();
}

verifyAuthMenu().catch((err) => {
  console.error('Error:', err);
  process.exit(1);
});
