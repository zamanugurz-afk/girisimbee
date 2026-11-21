const { chromium } = require('playwright');

async function findNextError() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const urls = [
    'http://localhost:3000/is',
    'http://localhost:3000/is?type=seek',
    'http://localhost:3000/kesfet',
    'http://localhost:3000/is-firsatlari',
    'http://localhost:3000/yasal/kvkk-aydinlatma',
    'http://localhost:3000/yasal/kullanici-sozlesmesi',
    'http://localhost:3000/yasal/gizlilik',
    'http://localhost:3000/yasal/cerez',
  ];

  for (const url of urls) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    const errors = [];
    page.on('pageerror', err => errors.push({ type: 'pageerror', text: err.message, stack: err.stack }));
    page.on('console', msg => {
      if (msg.type() === 'error') {
        errors.push({ type: 'console.error', text: msg.text() });
      }
    });

    await page.goto(url, { waitUntil: 'networkidle', timeout: 15000 });
    await page.waitForTimeout(1000);

    // If on /is, click "İlk İlanı Oluştur" button if present
    const ilaniOlusturBtn = page.locator('button:has-text("İlk İlanı Oluştur"), a:has-text("İlk İlanı Oluştur")');
    if (await ilaniOlusturBtn.count() > 0) {
      console.log('Found "İlk İlanı Oluştur" button on', url, ', clicking...');
      await ilaniOlusturBtn.first().click();
      await page.waitForTimeout(1000);
    }

    // Inspect nextjs-portal shadow DOM
    const nextErrorText = await page.evaluate(() => {
      const portal = document.querySelector('nextjs-portal');
      if (portal && portal.shadowRoot) {
        return portal.shadowRoot.innerHTML;
      }
      return null;
    });

    if (nextErrorText) {
      console.log('>>> NEXTJS-PORTAL ERROR DETECTED ON', url, ':');
      console.log(nextErrorText.slice(0, 1000));
    }

    if (errors.length > 0) {
      console.log('>>> CONSOLE/PAGE ERRORS ON', url, ':', errors);
    } else {
      console.log('Checked', url, '- CLEAN');
    }

    await page.close();
  }

  await browser.close();
}

findNextError().catch(console.error);
