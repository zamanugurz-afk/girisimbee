const { chromium } = require('playwright');
const path = require('path');

const ARTIFACT_DIR = path.resolve('C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89');

async function run() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });

  await context.addCookies([
    { name: 'girisimbee_demo_auth', value: '1', domain: 'localhost', path: '/' },
    { name: 'gb_preview', value: '1', domain: 'localhost', path: '/' },
  ]);

  const page = await context.newPage();

  // Intercept /api/favorites to return 3 rich mock items (1 active, 2 passive)
  await page.route('**/api/favorites*', async route => {
    if (route.request().method() === 'GET') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          ok: true,
          ids: ['item-active-1', 'item-passive-2', 'item-passive-3'],
          items: [
            {
              id: 'item-active-1',
              listingTitle: 'Senior Cloud & DevOps Mühendisi (AWS, Kubernetes)',
              listingHref: '/ilan/senior-cloud-devops-1',
              category: 'is_arayan',
              categoryLabel: 'İş Arayan',
              contentKind: 'ilanlar',
              location: 'İstanbul, Kadıköy',
              publishedAt: '2026-11-20T00:00:00.000Z',
              addedAt: '2026-11-28T00:00:00.000Z',
              viewCount: 340,
              isShowcase: true,
              isUrgentShowcase: true,
              isPassive: false,
              status: 'published',
              statusLabel: 'Yayında',
            },
            {
              id: 'item-passive-2',
              listingTitle: 'Kıdemli Mobil Uygulama Geliştirici (Flutter & iOS Swift)',
              listingHref: '/ilan/kidemli-mobil-gelistirici-2',
              category: 'is_arayan',
              categoryLabel: 'Pasif İlan',
              originalCategory: 'is_arayan',
              originalCategoryLabel: 'İş Arayan',
              contentKind: 'pasif',
              location: 'Ankara, Çankaya',
              publishedAt: '2026-10-15T00:00:00.000Z',
              addedAt: '2026-11-26T00:00:00.000Z',
              viewCount: 190,
              isShowcase: false,
              isUrgentShowcase: false,
              isPassive: true,
              status: 'expired',
              statusLabel: 'Süresi Doldu',
            },
            {
              id: 'item-passive-3',
              listingTitle: 'Eğlenceli Çocuk Atölyesi ve Robotik Kodlama Merkezi Bayiliği',
              listingHref: '/ilan/robotik-kodlama-bayilik-3',
              category: 'franchise',
              categoryLabel: 'Pasif İlan',
              originalCategory: 'franchise',
              originalCategoryLabel: 'Franchise İlanları',
              contentKind: 'pasif',
              location: 'Bursa, Nilüfer',
              publishedAt: '2026-11-01T00:00:00.000Z',
              addedAt: '2026-11-24T00:00:00.000Z',
              viewCount: 520,
              isShowcase: false,
              isUrgentShowcase: false,
              isPassive: true,
              status: 'paused',
              statusLabel: 'Yayından Kaldırıldı',
            },
          ],
        }),
      });
    } else {
      await route.continue();
    }
  });

  // Also set localStorage to trigger hydration
  await page.addInitScript(() => {
    localStorage.setItem('girisimbee_user_favorites', JSON.stringify(['item-active-1', 'item-passive-2', 'item-passive-3']));
  });

  console.log('Navigating to http://localhost:3000/dashboard/favorilerim ...');
  await page.goto('http://localhost:3000/dashboard/favorilerim', {
    waitUntil: 'networkidle',
  });
  await page.waitForTimeout(1500);

  // Take screenshot of "Tüm Favorilerim" showing active and passive cards with badges and top KPI
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'verified_favorites_all_with_passive_cards.png') });
  console.log('Saved screenshot: verified_favorites_all_with_passive_cards.png');

  // Click on "Pasif İlanlar" in left nav
  const passiveNav = await page.$('button:has-text("Pasif İlanlar")');
  if (passiveNav) {
    console.log('Clicking on Pasif İlanlar left navigation button...');
    await passiveNav.click();
    await page.waitForTimeout(1000);
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'verified_favorites_pasif_tab_only.png') });
    console.log('Saved screenshot: verified_favorites_pasif_tab_only.png');
  }

  // Click on "Genel İlanlar" to verify passive items do not leak into active categories
  const genelNav = await page.$('button:has-text("Genel İlanlar")');
  if (genelNav) {
    console.log('Clicking on Genel İlanlar category...');
    await genelNav.click();
    await page.waitForTimeout(1000);
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'verified_favorites_active_category_only.png') });
    console.log('Saved screenshot: verified_favorites_active_category_only.png');
  }

  await browser.close();
}

run().catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
