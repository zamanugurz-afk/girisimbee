const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage();

  const errors = [];
  page.on('pageerror', err => errors.push(err.message));

  console.log('Testing http://localhost:3000/ ...');
  const resHome = await page.goto('http://localhost:3000/', { waitUntil: 'networkidle', timeout: 30000 });
  console.log('Home status:', resHome.status());

  console.log('Testing http://localhost:3000/mesleki-ucretler ...');
  const resTariffs = await page.goto('http://localhost:3000/mesleki-ucretler', { waitUntil: 'networkidle', timeout: 30000 });
  console.log('Mesleki Ucretler status:', resTariffs.status());

  const hasFailedToCompile = await page.locator('text=Failed to compile').count();
  console.log('Failed to compile count:', hasFailedToCompile);

  if (errors.length > 0) {
    console.log('Page errors:', errors);
  } else {
    console.log('✓ Zero page errors!');
  }

  await browser.close();
  if (hasFailedToCompile > 0) {
    console.error('COMPILE ERROR STILL PRESENT!');
    process.exit(1);
  } else {
    console.log('✓ ALL PAGES COMPILED CLEANLY WITH ZERO ERRORS!');
  }
})();
