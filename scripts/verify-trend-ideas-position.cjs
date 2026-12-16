const { chromium } = require('playwright');
const path = require('path');

const ARTIFACT_DIR = 'C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89';

async function main() {
  console.log('🚀 Verifying Section Order on Homepage: Yeni İş Fikirleri under Benim Referansım...');
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1400, height: 900 } });
  const page = await context.newPage();

  await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);

  // 1. Measure Y offset of sections
  const positions = await page.evaluate(() => {
    const market = document.querySelector('#market-section');
    const cockpit = document.querySelector('#cockpit-container');
    const referans = document.querySelector('#referans-cockpit-container');
    const trend = document.querySelector('#trend-ideas-section');

    const getTop = (el) => {
      if (!el) return null;
      const rect = el.getBoundingClientRect();
      return rect.top + window.scrollY;
    };

    return {
      marketTop: getTop(market),
      cockpitTop: getTop(cockpit),
      referansTop: getTop(referans),
      trendTop: getTop(trend),
    };
  });

  console.log('Section Y-Positions:', positions);

  // Assert order: Market < Cockpit < Referans < Trend Ideas
  if (positions.marketTop >= positions.cockpitTop) {
    throw new Error('Market must be above Cockpit!');
  }
  if (positions.cockpitTop >= positions.referansTop) {
    throw new Error('Cockpit must be above Benim Referansım!');
  }
  if (positions.referansTop >= positions.trendTop) {
    throw new Error(`Benim Referansım (${positions.referansTop}px) MUST be ABOVE Yeni İş Fikirleri (${positions.trendTop}px)!`);
  }

  console.log('✅ Section order strictly verified:');
  console.log('   1. Market:', positions.marketTop, 'px');
  console.log('   2. Birleşik Kokpit:', positions.cockpitTop, 'px');
  console.log('   3. Benim Referansım:', positions.referansTop, 'px');
  console.log('   4. Yeni İş Fikirleri (En Altta):', positions.trendTop, 'px');

  // 2. Scroll to the bottom and capture screenshot showing Benim Referansım above and Yeni İş Fikirleri below
  const trendEl = page.locator('#trend-ideas-section');
  await trendEl.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1000);

  const screenshotPath = path.join(ARTIFACT_DIR, 'verified_trend_ideas_at_bottom.png');
  await page.screenshot({ path: screenshotPath, fullPage: false });
  console.log('📸 Saved screenshot to:', screenshotPath);

  console.log('🎉 ALL TESTS PASSED! Yeni İş Fikirleri is now located at the bottom of the page, below Benim Referansım!');
  await browser.close();
}

main().catch((err) => {
  console.error('❌ Test failed:', err);
  process.exit(1);
});
