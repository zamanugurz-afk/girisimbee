const { chromium } = require('playwright');
const path = require('path');

async function testInPage() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
  await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);

  // Take screenshot of current hero
  const heroCard = page.locator('.group\\/hero-card').first();
  await heroCard.screenshot({ path: 'C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89/current_hero_for_comparison.png' });
  console.log('Saved current_hero_for_comparison.png');
  await browser.close();
}

testInPage();
