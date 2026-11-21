const { chromium } = require('playwright');

async function checkErrors() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const urls = [
    'http://localhost:3000/yasal/kvkk-aydinlatma',
    'http://localhost:3000/kayit',
    'http://localhost:3000/kayit?type=individual',
    'http://localhost:3000/kayit?type=company',
    'http://localhost:3000/ilan/olustur'
  ];

  for (const url of urls) {
    console.log('\n--- Checking URL:', url);
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    const errors = [];
    page.on('pageerror', err => errors.push({ type: 'pageerror', text: err.message }));
    page.on('console', msg => {
      if (msg.type() === 'error') {
        errors.push({ type: 'console.error', text: msg.text() });
      }
    });

    try {
      await page.goto(url, { waitUntil: 'networkidle', timeout: 20000 });
      await page.waitForTimeout(1000);
      
      const overlayError = await page.evaluate(() => {
        const portal = document.querySelector('nextjs-portal');
        if (portal && portal.shadowRoot) {
          const text = portal.shadowRoot.innerText || '';
          return { hasPortal: true, text: text.slice(0, 500) };
        }
        return { hasPortal: false };
      });
      console.log('Overlay check:', overlayError);
    } catch (e) {
      console.log('Navigation error:', e.message);
    }

    if (errors.length > 0) {
      console.log('Detected errors on', url, ':', errors);
    } else {
      console.log('Clean (no console errors) on', url);
    }
    await page.close();
  }

  await browser.close();
}

checkErrors().catch(console.error);
