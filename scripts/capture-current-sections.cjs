const { chromium } = require('playwright');
const path = require('path');

const ARTIFACT_DIR = 'C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89';

async function main() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1400, height: 900 } });
  const page = await context.newPage();

  await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);

  // Capture Hero
  const heroEl = page.locator('div.relative.z-10.shrink-0.my-auto.w-full').first();
  if (await heroEl.isVisible()) {
    await heroEl.screenshot({ path: path.join(ARTIFACT_DIR, 'current_hero_section.png') });
    console.log('Saved current_hero_section.png');
  }

  // Scroll and capture Market
  const marketEl = page.locator('#market-section');
  if (await marketEl.isVisible()) {
    await marketEl.scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    await marketEl.screenshot({ path: path.join(ARTIFACT_DIR, 'current_market_section.png') });
    console.log('Saved current_market_section.png');
  }

  // Scroll and capture Cockpit
  const cockpitEl = page.locator('#cockpit-container');
  if (await cockpitEl.isVisible()) {
    await cockpitEl.scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    await cockpitEl.screenshot({ path: path.join(ARTIFACT_DIR, 'current_cockpit_section.png') });
    console.log('Saved current_cockpit_section.png');
  }

  // Scroll and capture Trend Ideas
  const trendEl = page.locator('#trend-ideas-section');
  if (await trendEl.isVisible()) {
    await trendEl.scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    await trendEl.screenshot({ path: path.join(ARTIFACT_DIR, 'current_trend_ideas_section.png') });
    console.log('Saved current_trend_ideas_section.png');
  }

  // Scroll and capture Referans
  const referansEl = page.locator('#referans-cockpit-container');
  if (await referansEl.isVisible()) {
    await referansEl.scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    await referansEl.screenshot({ path: path.join(ARTIFACT_DIR, 'current_referans_section.png') });
    console.log('Saved current_referans_section.png');
  }

  await browser.close();
}

main().catch(console.error);
