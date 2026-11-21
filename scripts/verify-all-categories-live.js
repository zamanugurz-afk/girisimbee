const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const ARTIFACTS_DIR = 'C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89/trend_evidence';
if (!fs.existsSync(ARTIFACTS_DIR)) fs.mkdirSync(ARTIFACTS_DIR, { recursive: true });

async function verifyLiveCategories() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();

  const results = {};
  const urlsToTest = [
    { name: 'is_seek', url: 'http://localhost:3000/is?flow=seek', label: 'İş Arıyorum (Aday İlanları)' },
    { name: 'is_hire', url: 'http://localhost:3000/is?flow=hire', label: 'İşe Alıyorum (İş İlanları)' },
    { name: 'is_unified', url: 'http://localhost:3000/is', label: 'Kariyer ve İş Fırsatları' },
    { name: 'isletme_devri', url: 'http://localhost:3000/isletme-devri', label: 'İşletme Devri' },
    { name: 'girisim_ortaklik', url: 'http://localhost:3000/girisim-ortaklik', label: 'Girişim Ortaklık' },
    { name: 'hizmetler', url: 'http://localhost:3000/kategori/hizmetler', label: 'Ustalar ve Hizmetler' },
    { name: 'dijital_ai', url: 'http://localhost:3000/dijital-ai', label: 'Dijital ve AI Çözümleri' },
    { name: 'franchise', url: 'http://localhost:3000/franchise/buy', label: 'Franchise Fırsatları' },
    { name: 'investors', url: 'http://localhost:3000/investors', label: 'Yatırımcılar' },
  ];

  for (const item of urlsToTest) {
    console.log(`\nTesting ${item.label} (${item.url})...`);
    await page.goto(item.url, { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(1000);

    // Check for Next.js error overlays or red error badges
    const hasNextError = await page.evaluate(() => {
      const portal = document.querySelector('nextjs-portal');
      const errBanner = document.body.innerText.includes('1 error') || document.body.innerText.includes('Unhandled Runtime Error');
      return Boolean(portal || errBanner);
    });

    // Check listing cards or listing items on page
    const cardCount = await page.evaluate(() => {
      // Look for cards, links to /ilan/, or article tags
      const ilanLinks = document.querySelectorAll('a[href^="/ilan/"]');
      const articles = document.querySelectorAll('article');
      return Math.max(ilanLinks.length, articles.length);
    });

    // Get titles of cards found
    const cardTitles = await page.evaluate(() => {
      const titles = [];
      const links = document.querySelectorAll('a[href^="/ilan/"] h3, a[href^="/ilan/"] h2, article h3');
      links.forEach(el => titles.push(el.innerText.trim()));
      return titles.slice(0, 5);
    });

    const screenshotPath = path.join(ARTIFACTS_DIR, `live-${item.name}.png`);
    await page.screenshot({ path: screenshotPath });

    results[item.name] = {
      label: item.label,
      url: item.url,
      hasNextError,
      cardCount,
      sampleTitles: cardTitles,
      screenshot: screenshotPath,
    };

    console.log(`✅ ${item.label}: cardCount=${cardCount}, hasNextError=${hasNextError}`);
    if (cardTitles.length > 0) {
      console.log(`   Sample: "${cardTitles[0]}"`);
    }
  }

  await browser.close();
  console.log('\n========================================');
  console.log('ALL CATEGORIES LIVE VERIFICATION FINISHED');
  console.log('========================================');
  console.log(JSON.stringify(results, null, 2));
}

verifyLiveCategories().catch(err => {
  console.error('Verification failed:', err);
  process.exit(1);
});
