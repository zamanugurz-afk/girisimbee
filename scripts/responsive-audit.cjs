const { chromium } = require('playwright');
const path = require('path');

const AUDIT_DIR = 'C:\\Users\\ugurz\\.gemini\\antigravity\\brain\\5b7b8069-729e-408c-8c11-b14920753e89\\night_audit';

async function responsiveAudit() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  
  const viewports = [
    { name: 'mobile', width: 375, height: 812 },
    { name: 'tablet', width: 768, height: 1024 },
  ];

  const pagesToTest = [
    { name: 'home', url: 'http://localhost:3000' },
    { name: 'kesfet', url: 'http://localhost:3000/kesfet' },
    { name: 'cat_yatirim', url: 'http://localhost:3000/kategori/yatirim-ara' },
    { name: 'ilan_olustur', url: 'http://localhost:3000/ilan/olustur' },
    { name: 'giris', url: 'http://localhost:3000/giris' },
    { name: 'kayit', url: 'http://localhost:3000/kayit' },
  ];

  const results = [];

  for (const vp of viewports) {
    console.log(`\n=== Testing Viewport: ${vp.name} (${vp.width}x${vp.height}) ===`);
    const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
    const page = await context.newPage();

    for (const pt of pagesToTest) {
      try {
        await page.goto(pt.url, { waitUntil: 'domcontentloaded', timeout: 20000 });
        await page.waitForTimeout(1000);

        // Check horizontal overflow
        const overflow = await page.evaluate((w) => {
          return {
            hasOverflow: document.documentElement.scrollWidth > w + 2,
            scrollWidth: document.documentElement.scrollWidth,
            clientWidth: w
          };
        }, vp.width);

        if (overflow.hasOverflow) {
          console.warn(`[OVERFLOW] [${vp.name}] ${pt.name}: scrollWidth=${overflow.scrollWidth}px > ${vp.width}px`);
          results.push({ viewport: vp.name, page: pt.name, ...overflow });
        } else {
          console.log(`✓ [${vp.name}] ${pt.name}: No overflow (${overflow.scrollWidth}px <= ${vp.width}px)`);
        }

        const shotPath = path.join(AUDIT_DIR, `responsive_${vp.name}_${pt.name}.png`);
        await page.screenshot({ path: shotPath, fullPage: false });
      } catch (err) {
        console.error(`Error on ${pt.name} (${vp.name}):`, err.message);
      }
    }
    await context.close();
  }

  await browser.close();
  console.log('\nResponsive Audit Finished. Total Overflow Issues:', results.length);
}

responsiveAudit().catch(console.error);
