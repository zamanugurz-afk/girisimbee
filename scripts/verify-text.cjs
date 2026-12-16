const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });
  await page.goto('http://localhost:3000/zamansigorta/kasko', { waitUntil: 'networkidle' });

  const title = await page.locator('main h1').innerText();
  console.log('Title text:', title);

  const pills = await page.locator('main button:has-text("#")').allInnerTexts();
  console.log('Pill texts:', pills);

  const vitrinBadge = await page.locator('main div:has-text("Teminat Detayı")').first().innerText();
  console.log('Vitrin Badge:', vitrinBadge);

  await browser.close();
})();
