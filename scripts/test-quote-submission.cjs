const { chromium } = require('playwright');

async function testSubmission() {
  console.log('🚀 Testing Quote Submission in ProposalCrm...');
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });

  await context.addCookies([
    { name: 'girisimbee_demo_auth', value: '1', domain: 'localhost', path: '/' },
    { name: 'girisimbee_cookie_consent', value: 'accepted', domain: 'localhost', path: '/' },
  ]);

  const page = await context.newPage();
  page.on('console', msg => console.log('PAGE LOG:', msg.text()));
  page.on('pageerror', err => console.log('PAGE ERROR:', err.message));

  try {
    await page.goto('http://localhost:3000/dashboard/islerim', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);

    const initialBadge = await page.locator('span:has-text("Bekliyor") + span, [aria-label*="bildirim"]').first().innerText().catch(() => 'N/A');
    console.log('Initial badge before submit:', initialBadge);

    // Click "Hızlı Teklif Ver"
    console.log('Clicking "Hızlı Teklif Ver"...');
    await page.locator('button:has-text("Hızlı Teklif Ver")').first().click();
    await page.waitForTimeout(600);

    // Click "Teklifi İlet"
    console.log('Clicking "Teklifi İlet" inside modal...');
    const submitBtn = page.locator('button[type="submit"]:has-text("Teklifi İlet")');
    await submitBtn.waitFor({ state: 'visible', timeout: 5000 });
    await submitBtn.click();
    await page.waitForTimeout(1000);

    // Check if modal is still open
    const isModalOpen = await page.locator('.fixed.inset-0').isVisible();
    console.log('Is modal still open after submit?:', isModalOpen);

    // Check jobs list text
    const textFirstCard = await page.locator('#crm-job-001, text=#GB-TKLF-8921').first().locator('..').innerText().catch(() => 'N/A');
    console.log('First card text after submit:', textFirstCard);

    // Check open leads count badge
    const badgeAfter = await page.locator('button:has-text("Yeni Açık Fırsatlar")').innerText().catch(() => 'N/A');
    console.log('Open leads button text after submit:', badgeAfter);

    const sidebarBadge = await page.locator('a[href="/dashboard/islerim"]').innerText().catch(() => 'N/A');
    console.log('Sidebar text after submit:', sidebarBadge);

    await page.screenshot({ path: 'test_after_submit.png' });
  } catch (error) {
    console.error('Test error:', error);
  } finally {
    await browser.close();
  }
}

testSubmission();
