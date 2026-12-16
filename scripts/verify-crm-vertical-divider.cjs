const { chromium } = require('playwright');
const path = require('path');

async function verifyVerticalDivider() {
  console.log('--- Verifying CRM Card Vertical Divider ---');
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 960 },
  });

  await context.addCookies([
    { name: 'girisimbee_demo_auth', value: '1', domain: 'localhost', path: '/' },
  ]);

  const page = await context.newPage();
  const artifactDir = path.resolve('C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89');

  try {
    await page.addInitScript(() => {
      try {
        localStorage.setItem('gc.legal.cookie_prefs.v1', JSON.stringify({
          necessary: true,
          functional: true,
          analytics: true,
          marketing: true,
          updatedAt: new Date().toISOString(),
        }));
      } catch (e) {}
    });

    console.log('Navigating to http://localhost:3000/dashboard/islerim...');
    await page.goto('http://localhost:3000/dashboard/islerim', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(2500);

    // Locate the first card
    const firstCard = page.locator('div.rounded-2xl.border.bg-white').first();
    await firstCard.waitFor({ state: 'visible', timeout: 5000 });

    // Capture screenshot of the first card
    const cardScreenshot = path.join(artifactDir, 'verified_crm_card_vertical_divider.png');
    await firstCard.screenshot({ path: cardScreenshot });
    console.log('Saved card screenshot to:', cardScreenshot);

    // Capture full dashboard screenshot
    const fullScreenshot = path.join(artifactDir, 'verified_dashboard_islerim_vertical_divider.png');
    await page.screenshot({ path: fullScreenshot });
    console.log('Saved full page screenshot to:', fullScreenshot);

    console.log('SUCCESS');
  } catch (err) {
    console.error('Test error:', err);
    process.exitCode = 1;
  } finally {
    await browser.close();
  }
}

verifyVerticalDivider();
