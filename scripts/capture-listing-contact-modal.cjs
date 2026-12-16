const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await context.addCookies([
    { name: 'girisimbee_demo_auth', value: '1', domain: 'localhost', path: '/' },
    { name: 'gb_legal_consents_accepted', value: '1', domain: 'localhost', path: '/' },
    { name: 'gb_cookie_consent', value: 'accepted', domain: 'localhost', path: '/' },
  ]);
  const page = await context.newPage();
  await page.goto('http://localhost:3000/kategori/yatirim-ara', { waitUntil: 'networkidle' });
  const outDir = 'C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89';

  // Find listing card link excluding /ilan/olustur
  const card = page.locator('a[href*="/ilan/"]:not([href*="olustur"])').first();
  if (await card.isVisible()) {
    const href = await card.getAttribute('href');
    console.log('Opening listing:', href);
    await page.goto('http://localhost:3000' + href, { waitUntil: 'networkidle' });
    await page.waitForTimeout(500);

    // Click contact button
    const contactBtn = page.locator('button:has-text("İletişim"), button:has-text("Talep Gönder"), button:has-text("İletişime Geç")').first();
    if (await contactBtn.isVisible()) {
      await contactBtn.click();
      await page.waitForTimeout(600);
      await page.screenshot({ path: path.join(outDir, 'verified_popup_contact_request.png') });
      console.log('📸 Captured verified_popup_contact_request.png!');
    } else {
      console.log('No contact button found on listing page');
    }
  } else {
    console.log('No listing card found on category page');
  }

  await browser.close();
})();
