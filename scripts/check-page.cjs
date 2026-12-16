const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage();
  
  await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);
  console.log('Current URL:', page.url());
  console.log('Title:', await page.title());
  
  const content = await page.content();
  console.log('Has cockpit-container:', content.includes('cockpit-container'));
  console.log('Has radar-section:', content.includes('radar-section'));
  console.log('Has referans-section:', content.includes('referans-section'));

  await browser.close();
})();
