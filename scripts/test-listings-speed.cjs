const { chromium } = require('playwright');
const path = require('path');

const ARTIFACT_DIR = path.resolve('C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89');

async function run() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  const errors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') {
      console.log('BROWSER_ERR:', msg.text());
      errors.push(msg.text());
    }
  });
  page.on('pageerror', err => {
    console.log('PAGE_ERR:', err.message);
    errors.push(err.message);
  });

  console.log('=== TEST 1: /ilan/olustur (Instant Category Picker) ===');
  let t0 = Date.now();
  await page.goto('http://localhost:3000/ilan/olustur', { waitUntil: 'domcontentloaded' });
  const olusturDCL = Date.now() - t0;
  console.log(`[PERF] /ilan/olustur DOMContentLoaded in ${olusturDCL}ms`);

  // Check if skeleton is present
  const skeletonEl = await page.$('.animate-pulse');
  console.log('[CHECK] Is pulsing skeleton blocking the screen?', !!skeletonEl);

  // Check category title
  await page.waitForSelector('text=Hangi tür ilan vereceksiniz?', { timeout: 10000 });
  const totalLoad = Date.now() - t0;
  console.log(`[PERF] /ilan/olustur fully interactive category picker in ${totalLoad}ms`);

  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'verified_ilan_olustur_instant.png') });
  console.log('Saved screenshot: verified_ilan_olustur_instant.png');

  console.log('\n=== TEST 2: /ilan/[id] (Opening Listing Detail) ===');
  t0 = Date.now();
  const listingSlug = 'b2b-saas-ve-yapay-zeka-girisimlerine-500k-2-5m-tl--6';
  await page.goto(`http://localhost:3000/ilan/${listingSlug}`, { waitUntil: 'domcontentloaded' });
  const detailDCL = Date.now() - t0;
  console.log(`[PERF] /ilan/${listingSlug} DOMContentLoaded in ${detailDCL}ms`);

  await page.waitForSelector('h1', { timeout: 10000 });
  const title = await page.$eval('h1', el => el.textContent?.trim());
  console.log(`[CHECK] Listing title: "${title}" in ${Date.now() - t0}ms`);

  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'verified_ilan_detay_fast.png') });
  console.log('Saved screenshot: verified_ilan_detay_fast.png');

  console.log('\n=== SUMMARY ===');
  console.log(`Errors encountered: ${errors.length}`);
  if (errors.length > 0) {
    console.log('Errors:', errors);
  } else {
    console.log('ALL CHECKS PASSED WITH 0 ERRORS!');
  }

  await browser.close();
}

run().catch(err => {
  console.error('Test run failed:', err);
  process.exit(1);
});
