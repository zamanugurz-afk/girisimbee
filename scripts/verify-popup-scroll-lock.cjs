const { chromium } = require('playwright');

async function testScrollLock() {
  console.log('🚀 Testing Popup Body Scroll Lock with real mouse wheel...');
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });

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

  try {
    await page.goto('http://localhost:3000/dashboard/islerim', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(1500);

    // Initial state
    const scrollInitial = await page.evaluate(() => window.scrollY);
    console.log('1. Initial scroll position:', scrollInitial);

    // Open "Hızlı Teklif Ver" Modal
    console.log('2. Opening "Hızlı Teklif Ver" Popup Modal...');
    const quoteButton = page.locator('button:has-text("Hızlı Teklif Ver")').first();
    await quoteButton.waitFor({ state: 'visible', timeout: 5000 });
    await quoteButton.click();
    await page.waitForTimeout(800);

    // Verify modal is open and body is locked
    const isLocked = await page.evaluate(() => {
      const b = window.getComputedStyle(document.body).overflow;
      const h = window.getComputedStyle(document.documentElement).overflow;
      return b === 'hidden' && h === 'hidden';
    });
    console.log('3. Is background scroll locked?:', isLocked);
    if (!isLocked) throw new Error('Background was not locked!');

    // Test mouse wheel on background
    console.log('4. Simulating mouse wheel scroll on background...');
    await page.mouse.wheel(0, 800);
    await page.waitForTimeout(500);

    const scrollWhileModal = await page.evaluate(() => window.scrollY);
    console.log('Scroll position after wheel while modal is open:', scrollWhileModal);

    if (scrollWhileModal !== scrollInitial) {
      throw new Error('Background moved while modal was open!');
    }
    console.log('✅ PASS: Background screen remained 100% fixed and motionless!');

    // Close modal
    console.log('5. Closing modal via "Vazgeç" button...');
    const cancelButton = page.locator('button:has-text("Vazgeç")').first();
    await cancelButton.click();
    await page.waitForTimeout(800);

    // Verify unlocked
    const isUnlocked = await page.evaluate(() => {
      const b = window.getComputedStyle(document.body).overflow;
      const h = window.getComputedStyle(document.documentElement).overflow;
      return b !== 'hidden' && h !== 'hidden';
    });
    console.log('6. Is background scroll restored?:', isUnlocked);
    if (!isUnlocked) throw new Error('Background was not unlocked!');

    console.log('🎉 ALL TESTS PASSED: Background screen remains completely fixed when popup is open!');
  } catch (error) {
    console.error('❌ Error during scroll lock test:', error);
    process.exitCode = 1;
  } finally {
    await browser.close();
  }
}

testScrollLock();
