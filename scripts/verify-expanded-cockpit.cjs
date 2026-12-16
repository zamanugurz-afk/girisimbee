const { chromium } = require('playwright');
const path = require('path');

const PAGES = [
  { url: 'http://localhost:3000/dashboard/ilanlarim', name: 'verified_wide_cockpit_ilanlarim.png' },
  { url: 'http://localhost:3000/dashboard/iletisim-talepleri', name: 'verified_wide_cockpit_iletisim.png' },
  { url: 'http://localhost:3000/dashboard/mesajlarim', name: 'verified_wide_cockpit_mesajlar.png' },
  { url: 'http://localhost:3000/dashboard/profil', name: 'verified_wide_cockpit_profil.png' },
];

async function run() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });

  await context.addCookies([
    { name: 'girisimbee_demo_auth', value: '1', domain: 'localhost', path: '/' },
    { name: 'girisimbee_cookie_consent', value: 'accepted', domain: 'localhost', path: '/' },
  ]);

  const page = await context.newPage();
  const artifactDir = 'C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89';

  for (const item of PAGES) {
    console.log(`Navigating to ${item.url} ...`);
    await page.goto(item.url, { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(1000);

    await page.evaluate(() => {
      document.querySelectorAll('[role="dialog"]').forEach((d) => {
        if (d.textContent.includes('Çerez')) d.remove();
      });
    });

    const sPath = path.join(artifactDir, item.name);
    await page.screenshot({ path: sPath });
    console.log(`Saved screenshot to: ${sPath}`);
  }

  await browser.close();
  console.log('All remaining dashboard pages verified successfully!');
}

run().catch((err) => {
  console.error('Error during verification:', err);
  process.exit(1);
});
