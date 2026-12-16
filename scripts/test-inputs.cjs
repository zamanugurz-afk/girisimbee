const { chromium } = require('playwright');

async function testInputs() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle', timeout: 30000 });
  const cockpit = page.locator('#cockpit-container');
  await cockpit.scrollIntoViewIfNeeded();

  // Tab switch
  await page.click('button:has-text("İş Kurma Asistanı")');
  await page.waitForTimeout(1000);

  const inputs = await page.$$eval('#cockpit-container input', els => els.map(e => ({
    type: e.type,
    placeholder: e.placeholder,
    className: e.className
  })));
  console.log('Inputs found:', JSON.stringify(inputs, null, 2));

  await browser.close();
}

testInputs().catch(err => {
  console.error(err);
  process.exit(1);
});
