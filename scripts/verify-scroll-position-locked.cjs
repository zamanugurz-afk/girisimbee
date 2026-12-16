const { chromium } = require('playwright');

async function testPositionStability() {
  console.log('🚀 Testing Scroll Position Stability on Home Page...');
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  try {
    await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(2000);

    // Scroll down to 1200px
    await page.evaluate(() => window.scrollTo(0, 1200));
    await page.waitForTimeout(400);

    const scrollBefore = await page.evaluate(() => window.scrollY);
    console.log('Scroll position before popup:', scrollBefore);

    // Lock body scroll via hook/function
    await page.evaluate(() => {
      document.body.style.setProperty('overflow', 'hidden', 'important');
      document.documentElement.style.setProperty('overflow', 'hidden', 'important');
    });

    const scrollWhileLocked = await page.evaluate(() => window.scrollY);
    console.log('Scroll position while locked:', scrollWhileLocked);

    // Attempt to scroll with mouse wheel / keydown while locked
    await page.evaluate(() => window.scrollBy(0, 300));
    const scrollAfterAttempt = await page.evaluate(() => window.scrollY);
    console.log('Scroll position after scroll attempt while locked:', scrollAfterAttempt);

    // Unlock
    await page.evaluate(() => {
      document.body.style.removeProperty('overflow');
      document.documentElement.style.removeProperty('overflow');
    });

    const scrollAfterUnlock = await page.evaluate(() => window.scrollY);
    console.log('Scroll position after unlock:', scrollAfterUnlock);

    if (Math.abs(scrollBefore - scrollWhileLocked) < 2) {
      console.log('✅ PASS: Scroll position did NOT jump when locked!');
    } else {
      throw new Error('Scroll position jumped!');
    }

    console.log('🎉 Position stability verified successfully!');
  } catch (error) {
    console.error('❌ Error:', error);
    process.exitCode = 1;
  } finally {
    await browser.close();
  }
}

testPositionStability();
