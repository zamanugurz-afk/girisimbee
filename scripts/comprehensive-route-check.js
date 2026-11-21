const { chromium } = require('playwright');

async function comprehensiveCheck() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const routes = [
    '/',
    '/kayit',
    '/kayit?type=individual',
    'http://localhost:3000/kayit?type=company',
    '/giris',
    '/is',
    '/is?type=seek',
    '/is?type=hire',
    '/kesfet',
    '/market',
    '/radar',
    '/yasal/kvkk-aydinlatma',
    '/yasal/kullanici-sozlesmesi',
  ];

  let totalErrors = 0;

  for (const r of routes) {
    const url = r.startsWith('http') ? r : `http://localhost:3000${r}`;
    const page = await browser.newPage();
    const pageErrors = [];

    page.on('pageerror', err => pageErrors.push(err.message));
    page.on('console', msg => {
      if (msg.type() === 'error') pageErrors.push(msg.text());
    });

    const res = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 15000 });
    await page.waitForTimeout(500);

    const hasPortal = await page.evaluate(() => {
      const p = document.querySelector('nextjs-portal');
      return !!(p && p.shadowRoot && p.shadowRoot.querySelector('[role="dialog"], [class*="toast"]'));
    });

    if (pageErrors.length > 0 || hasPortal || (res && res.status() >= 400)) {
      console.error(`❌ ERROR on ${r}: status=${res?.status()}, portal=${hasPortal}, errors=`, pageErrors);
      totalErrors++;
    } else {
      console.log(`✅ OK: ${r} (${res?.status()})`);
    }

    await page.close();
  }

  await browser.close();
  console.log(`\n=== SUMMARY: ${totalErrors} route errors found ===`);
  if (totalErrors > 0) process.exit(1);
}

comprehensiveCheck().catch(err => {
  console.error(err);
  process.exit(1);
});
