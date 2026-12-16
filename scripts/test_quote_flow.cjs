const { chromium } = require('playwright');

async function testSubmitQuoteFlow() {
  console.log('Testing submit quote flow in real browser...');
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  
  await context.addCookies([
    { name: 'girisimbee_demo_auth', value: '1', domain: 'localhost', path: '/' },
    { name: 'girisimbee_cookie_consent', value: 'accepted', domain: 'localhost', path: '/' },
  ]);

  const page = await context.newPage();
  page.on('console', msg => console.log('PAGE LOG:', msg.text()));
  page.on('pageerror', err => console.log('PAGE ERROR:', err.message));

  await page.goto('http://localhost:3000/dashboard/islerim', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);

  // Check initial state
  const initialOpenLeads = await page.evaluate(() => {
    const badge = document.querySelector('button span.bg-emerald-500');
    return badge ? badge.textContent.trim() : 'NONE';
  });
  console.log('Initial open leads badge:', initialOpenLeads);

  // Click "Hızlı Teklif Ver" on first card (#GB-TKLF-8921)
  console.log('Clicking Hızlı Teklif Ver...');
  const quoteBtn = page.locator('button:has-text("Hızlı Teklif Ver")').first();
  await quoteBtn.click();
  await page.waitForTimeout(1000);

  // Check if modal is visible
  const modalVisible = await page.locator('.fixed.inset-0').isVisible();
  console.log('Modal is visible:', modalVisible);

  // Click "Teklifi İlet" button
  console.log('Clicking Teklifi İlet button...');
  const submitBtn = page.locator('button:has-text("Teklifi İlet")').first();
  await submitBtn.click();
  await page.waitForTimeout(1500);

  // Check if modal closed
  const modalStillVisible = await page.locator('.fixed.inset-0').isVisible();
  console.log('Modal still visible after click:', modalStillVisible);

  // Check state in page
  const afterOpenLeads = await page.evaluate(() => {
    const badge = document.querySelector('button span.bg-emerald-500');
    return badge ? badge.textContent.trim() : 'NONE';
  });
  console.log('After open leads badge:', afterOpenLeads);

  // Check localStorage
  const localStorageJobs = await page.evaluate(() => {
    const raw = window.localStorage.getItem('girisimbee_proposal_crm_jobs_v2');
    if (!raw) return 'NO LOCALSTORAGE';
    const jobs = JSON.parse(raw);
    return jobs.map(j => ({ id: j.id, ref: j.referenceCode, stage: j.stage, myOffer: !!j.myOffer }));
  });
  console.log('LocalStorage jobs:', JSON.stringify(localStorageJobs, null, 2));

  await browser.close();
}

testSubmitQuoteFlow().catch(console.error);
