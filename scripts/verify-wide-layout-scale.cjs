const { chromium } = require('playwright');
const path = require('path');

const ARTIFACT_DIR = 'C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89';

async function verifyWideLayoutScale() {
  console.log('🚀 Starting Wide Layout & Scaling Verification (100% Zoom Desktop)...');
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  
  // 1920x1080 is the standard 100% full desktop resolution
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    deviceScaleFactor: 1
  });

  await context.addCookies([
    { name: 'gb_preview', value: '1', domain: 'localhost', path: '/' },
    { name: 'girisimbee_demo_auth', value: '1', domain: 'localhost', path: '/' }
  ]);

  const page = await context.newPage();
  await page.addInitScript(() => {
    localStorage.setItem('girisimbee_demo_auth', '1');
  });

  await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);

  // 1. Measure Container Widths
  const layoutMetrics = await page.evaluate(() => {
    const header = document.querySelector('header > div');
    const heroCard = document.querySelector('.group\\/hero-card');
    const bentoContainer = document.querySelector('.relative.z-10.mx-auto.w-full.max-w-\\[1360px\\], .relative.z-10.mx-auto.w-full.max-w-\\[1440px\\]');
    const marketContainer = document.querySelector('#market-section .max-w-\\[1360px\\], #market-section .max-w-\\[1440px\\]');
    const cockpitContainer = document.querySelector('#cockpit-container .max-w-\\[1360px\\], #cockpit-container .max-w-\\[1440px\\]');
    const referansContainer = document.querySelector('#referans-cockpit-container .max-w-\\[1360px\\], #referans-cockpit-container .max-w-\\[1440px\\]');
    const trendContainer = document.querySelector('#trend-ideas-section .max-w-\\[1360px\\], #trend-ideas-section .max-w-\\[1440px\\]');
    const heroSidebar = document.querySelector('ul.flex.flex-col.gap-1\\.5');
    const heroTitle = document.querySelector('h1.font-display');
    const bentoFirstTitle = document.querySelector('h4.font-bold');

    return {
      headerWidth: header ? Math.round(header.getBoundingClientRect().width) : null,
      heroCardWidth: heroCard ? Math.round(heroCard.getBoundingClientRect().width) : null,
      bentoContainerWidth: bentoContainer ? Math.round(bentoContainer.getBoundingClientRect().width) : null,
      marketContainerWidth: marketContainer ? Math.round(marketContainer.getBoundingClientRect().width) : null,
      cockpitContainerWidth: cockpitContainer ? Math.round(cockpitContainer.getBoundingClientRect().width) : null,
      referansContainerWidth: referansContainer ? Math.round(referansContainer.getBoundingClientRect().width) : null,
      trendContainerWidth: trendContainer ? Math.round(trendContainer.getBoundingClientRect().width) : null,
      heroSidebarWidth: heroSidebar ? Math.round(heroSidebar.getBoundingClientRect().width) : null,
      heroTitleComputedFontSize: heroTitle ? window.getComputedStyle(heroTitle).fontSize : null,
      bentoTitleComputedFontSize: bentoFirstTitle ? window.getComputedStyle(bentoFirstTitle).fontSize : null,
    };
  });

  console.log('--- 100% Zoom Wide Layout Metrics ---');
  console.table(layoutMetrics);

  // Screenshot 1: Hero & 4 Bento Cards (The exact view from user image)
  const heroBentoScreenshot = path.join(ARTIFACT_DIR, 'verified_wide_hero_and_bento.png');
  await page.screenshot({ path: heroBentoScreenshot, fullPage: false });
  console.log(`Saved screenshot: ${heroBentoScreenshot}`);

  // Screenshot 2: Scroll down to Market & Cockpit
  await page.evaluate(() => window.scrollTo(0, 1100));
  await page.waitForTimeout(800);
  const marketScreenshot = path.join(ARTIFACT_DIR, 'verified_wide_market_and_cockpit.png');
  await page.screenshot({ path: marketScreenshot, fullPage: false });
  console.log(`Saved screenshot: ${marketScreenshot}`);

  // Screenshot 3: Scroll down to Referans & Trend Ideas
  await page.evaluate(() => window.scrollTo(0, 2700));
  await page.waitForTimeout(800);
  const referansScreenshot = path.join(ARTIFACT_DIR, 'verified_wide_referans_and_trend.png');
  await page.screenshot({ path: referansScreenshot, fullPage: false });
  console.log(`Saved screenshot: ${referansScreenshot}`);

  await browser.close();
  console.log('✅ Wide Layout Verification Completed Successfully!');
}

verifyWideLayoutScale().catch((err) => {
  console.error('Verification failed:', err);
  process.exit(1);
});
