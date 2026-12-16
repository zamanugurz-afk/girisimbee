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
  await page.goto('http://localhost:3000/ilan/senior-cloud-devops-muhendisi-aws-kubernetes-terra-31', { waitUntil: 'networkidle' });
  const outDir = 'C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89';

  const contactBtn = page.locator('button:has-text("İLETİŞİM TALEBİ GÖNDER")').first();
  if (await contactBtn.isVisible()) {
    await contactBtn.click();
    await page.waitForTimeout(600);
    await page.screenshot({ path: path.join(outDir, 'verified_popup_company_required.png') });
    console.log('📸 Captured verified_popup_company_required.png!');
  }

  await browser.close();
})();
