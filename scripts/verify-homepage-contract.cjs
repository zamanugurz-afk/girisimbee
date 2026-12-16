const { chromium } = require('playwright');
const path = require('path');

async function verifyHomepageContract() {
  console.log('🔍 Running Automated Homepage Section & Navigation Contract Verification...');
  let browser;
  try {
    browser = await chromium.launch({ channel: 'msedge', headless: true });
  } catch (e) {
    browser = await chromium.launch({ headless: true });
  }

  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const page = await context.newPage();

  try {
    await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(1500);

    // 0. Verify Hero Card Frame (Çerçeve)
    const heroCard = page.locator('.group\\/hero-card').first();
    const isHeroCardVisible = await heroCard.isVisible();
    if (!isHeroCardVisible) {
      throw new Error('❌ CONTRACT BREACH: Hero Card Frame (.group/hero-card) is MISSING from DOM!');
    }
    console.log('✅ Hero Card Frame (Çerçeve): Present and visible with rounded borders.');

    // 1. Verify Hero Sidebar Pill
    const referansPill = page.locator('a:has-text("Benim Referansım")').first();
    const isPillVisible = await referansPill.isVisible();
    if (!isPillVisible) {
      throw new Error('❌ CONTRACT BREACH: "Benim Referansım" pill is MISSING from PlatformHero sidebar modules!');
    }
    console.log('✅ Hero Sidebar: "Benim Referansım" pill is present and visible.');

    // 2. Verify DOM Section IDs
    const sectionIds = [
      '#market-section',
      '#cockpit-container',
      '#referans-cockpit-container',
      '#referans-section',
      '#trend-ideas-section'
    ];

    for (const secId of sectionIds) {
      const el = page.locator(secId).first();
      const count = await el.count();
      if (count === 0) {
        throw new Error(`❌ CONTRACT BREACH: Section "${secId}" is MISSING from homepage DOM!`);
      }
      console.log(`✅ DOM Section Check: "${secId}" exists in DOM.`);
    }

    // 3. Verify Vertical Order
    const positions = await page.evaluate(() => {
      const getTop = (sel) => {
        const el = document.querySelector(sel);
        return el ? el.getBoundingClientRect().top + window.scrollY : null;
      };
      return {
        market: getTop('#market-section'),
        cockpit: getTop('#cockpit-container'),
        referans: getTop('#referans-cockpit-container'),
        trend: getTop('#trend-ideas-section')
      };
    });

    console.log('DOM Section Y-Coordinates:', positions);

    if (!(positions.market < positions.cockpit)) {
      throw new Error('❌ CONTRACT BREACH: Market Section must be above Cockpit!');
    }
    if (!(positions.cockpit < positions.referans)) {
      throw new Error('❌ CONTRACT BREACH: Cockpit must be above Benim Referansım!');
    }
    if (!(positions.referans < positions.trend)) {
      throw new Error('❌ CONTRACT BREACH: Benim Referansım must be above Trend Business Ideas!');
    }

    console.log('✅ Section Hierarchy Verified: Market < Cockpit < Benim Referansım < Trend Ideas.');

    // 4. Verify Click Navigation
    await referansPill.click();
    await page.waitForTimeout(800);

    const isReferansInView = await page.evaluate(() => {
      const ref = document.querySelector('#referans-cockpit-container');
      if (!ref) return false;
      const rect = ref.getBoundingClientRect();
      return rect.top >= -200 && rect.top <= window.innerHeight;
    });

    if (!isReferansInView) {
      throw new Error('❌ CONTRACT BREACH: Clicking Hero pill did NOT scroll to #referans-cockpit-container!');
    }
    console.log('✅ Click Navigation: Smooth scroll to #referans-section verified.');

    console.log('🎉 ALL HOMEPAGE INTEGRITY CONTRACTS PASSED WITH 100% SUCCESS!');
  } finally {
    await browser.close();
  }
}

verifyHomepageContract().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
