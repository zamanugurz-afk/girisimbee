const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 }
  });

  await context.addCookies([
    { name: 'girisimbee_demo_auth', value: '1', domain: 'localhost', path: '/' }
  ]);

  const page = await context.newPage();

  await page.addInitScript(() => {
    localStorage.setItem('gc.legal.cookie_prefs.v1', JSON.stringify({
      necessary: true,
      analytics: true,
      marketing: true,
      timestamp: Date.now()
    }));
    localStorage.setItem('girisimbee_demo_auth', '1');
  });

  console.log('Navigating to http://localhost:3000/referans?action=leave-card...');
  await page.goto('http://localhost:3000/referans?action=leave-card', { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForTimeout(1500);

  const artifactDir = 'C:\\Users\\ugurz\\.gemini\\antigravity\\brain\\5b7b8069-729e-408c-8c11-b14920753e89';

  // Wait for modal heading
  const heading = page.locator('h2:has-text("Esnaf Çemberine Kartvizitini Bırak")');
  await heading.waitFor({ state: 'visible', timeout: 10000 });
  console.log('Modal heading found!');

  const modal = page.locator('.max-w-5xl').first();
  await modal.screenshot({
    path: path.join(artifactDir, 'leave_card_modal_swapped.png')
  });
  console.log('Saved leave_card_modal_swapped.png');

  // Also close up on the swapped fields
  const rowLocator = modal.locator('div.grid.grid-cols-1.sm\\:grid-cols-2.gap-3').nth(1);
  if (await rowLocator.count() > 0) {
    await rowLocator.screenshot({
      path: path.join(artifactDir, 'swapped_row_close_up.png')
    });
    console.log('Saved swapped_row_close_up.png');
  }

  await browser.close();
  console.log('Done!');
})();
