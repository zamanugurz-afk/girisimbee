const { chromium } = require('playwright');
const path = require('path');

async function verifyContextualButtons() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  // Use demo cookie so auth-gated forms show the form directly (simulating logged in user like in user screenshots)
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  
  // Set demo auth cookie so /ilan/olustur opens form directly for authenticated user
  await context.addCookies([
    {
      name: 'girisimbee_demo_auth',
      value: '1',
      domain: 'localhost',
      path: '/'
    }
  ]);

  const page = await context.newPage();

  const testCases = [
    {
      name: '1. İş Arıyorum (/is?flow=seek) -> ?category=is-bul',
      url: 'http://localhost:3000/is?flow=seek',
      expectedHref: '/ilan/olustur?category=is-bul',
      screenshot: 'verified_is_bul_click.png'
    },
    {
      name: '2. İşe Alıyorum (/is?flow=hire) -> ?category=ise-al',
      url: 'http://localhost:3000/is?flow=hire',
      expectedHref: '/ilan/olustur?category=ise-al',
      screenshot: 'verified_ise_al_click.png'
    },
    {
      name: '3. Kariyer Hub (/is) -> ?hub=career',
      url: 'http://localhost:3000/is',
      expectedHref: '/ilan/olustur?hub=career',
      screenshot: 'verified_career_hub_click.png'
    },
    {
      name: '4. Girişim Ortaklık Hub (/girisim-ortaklik) -> ?hub=venture',
      url: 'http://localhost:3000/girisim-ortaklik',
      expectedHref: '/ilan/olustur?hub=venture',
      screenshot: 'verified_venture_hub_click.png'
    },
    {
      name: '5. İşletme Devri (/isletme-devri) -> ?category=isletme-devri&intent=sell',
      url: 'http://localhost:3000/isletme-devri',
      expectedHref: '/ilan/olustur?category=isletme-devri&intent=sell',
      screenshot: 'verified_isletme_devri_click.png'
    },
    {
      name: '6. Ortaklık (/kategori/ortaklik) -> ?category=ortak-bul&intent=seeking',
      url: 'http://localhost:3000/kategori/ortaklik',
      expectedHref: '/ilan/olustur?category=ortak-bul&intent=seeking',
      screenshot: 'verified_ortaklik_click.png'
    },
    {
      name: '7. Yatırım Ara (/kategori/yatirim-ara) -> ?category=yatirim-ara',
      url: 'http://localhost:3000/kategori/yatirim-ara',
      expectedHref: '/ilan/olustur?category=yatirim-ara',
      screenshot: 'verified_yatirim_ara_click.png'
    },
    {
      name: '8. Ana Sayfa (/) -> /ilan/olustur',
      url: 'http://localhost:3000',
      expectedHref: '/ilan/olustur',
      screenshot: 'verified_home_click.png'
    }
  ];

  let passedCount = 0;

  for (const tc of testCases) {
    console.log(`\nTesting: ${tc.name}`);
    await page.goto(tc.url, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(1000);

    // Find the desktop CTA button in header
    const ctaButton = await page.$('header a:has-text("İlan Ver")');
    if (!ctaButton) {
      console.error(`❌ CTA Button not found on ${tc.url}`);
      continue;
    }

    const href = await ctaButton.getAttribute('href');
    console.log(`  Current Href: ${href}`);
    console.log(`  Expected Href: ${tc.expectedHref}`);

    if (href === tc.expectedHref) {
      console.log(`  ✓ Href matches expected!`);
      passedCount++;
    } else {
      console.error(`  ❌ Href MISMATCH! got ${href}, expected ${tc.expectedHref}`);
    }

    // Now click the button and verify where it takes us
    await ctaButton.click();
    await page.waitForTimeout(1500);

    const currentUrl = page.url();
    console.log(`  Navigated to: ${currentUrl}`);

    const shotPath = path.join('C:\\Users\\ugurz\\.gemini\\antigravity\\brain\\5b7b8069-729e-408c-8c11-b14920753e89', tc.screenshot);
    await page.screenshot({ path: shotPath, fullPage: false });
  }

  console.log(`\n=== RESULTS: ${passedCount}/${testCases.length} Passed ===`);
  await browser.close();
}

verifyContextualButtons().catch(console.error);
