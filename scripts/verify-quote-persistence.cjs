const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const ARTIFACT_DIR = 'C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89';

async function main() {
  console.log('🚀 Starting Proposal Quote Persistence & Badge Decrement Verification...');
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({
    viewport: { width: 1400, height: 900 }
  });

  await context.addCookies([
    {
      name: 'girisimbee_demo_auth',
      value: '1',
      domain: 'localhost',
      path: '/',
    },
    {
      name: 'girisimbee_cookie_consent',
      value: 'accepted',
      domain: 'localhost',
      path: '/',
    },
  ]);

  const page = await context.newPage();

  // 1. Reset localStorage to clean state on initial page load
  await page.goto('http://localhost:3000/dashboard/islerim', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);
  await page.evaluate(() => {
    localStorage.removeItem('girisimbee_proposal_crm_jobs_v2');
  });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);

  // 2. Verify initial state: 2 open leads
  console.log('--- Step 1: Checking Initial State (2 Leads) ---');
  
  // Left nav "Yeni Açık Fırsatlar"
  const leadBtn = page.locator('button:has-text("Yeni Açık Fırsatlar")');
  await leadBtn.waitFor({ state: 'visible', timeout: 8000 });
  const leadBtnText = await leadBtn.innerText();
  console.log('Initial Lead Nav Text:', leadBtnText.replace(/\s+/g, ' '));
  if (!leadBtnText.includes('2')) {
    throw new Error(`Expected initial open leads count to be 2, got: ${leadBtnText}`);
  }

  // Sidebar badge for İşlerim
  const sidebarIslerim = page.locator('aside a').filter({ hasText: 'CRM' }).first();
  const sidebarText = await sidebarIslerim.innerText();
  console.log('Initial Sidebar Text:', sidebarText.replace(/\s+/g, ' '));
  if (!sidebarText.includes('2')) {
    throw new Error(`Expected sidebar badge to be 2, got: ${sidebarText}`);
  }

  // Take screenshot before quote
  const screenshotBefore = path.join(ARTIFACT_DIR, 'verified_quote_persistence_1_before.png');
  await page.screenshot({ path: screenshotBefore, fullPage: false });
  console.log('📸 Saved before screenshot to:', screenshotBefore);

  // 3. Open Quick Quote Modal for #GB-TKLF-8921
  console.log('--- Step 2: Submitting Quote for #GB-TKLF-8921 ---');
  const quickQuoteBtn = page.getByRole('button', { name: /Hızlı Teklif Ver/i }).first();
  await quickQuoteBtn.click();
  await page.waitForTimeout(500);

  // Modal should be open
  const modal = page.locator('div.fixed.inset-0');
  await modal.waitFor({ state: 'visible', timeout: 4000 });
  console.log('Modal is open.');

  // Submit the quote
  const submitBtn = modal.getByRole('button', { name: /Teklifi İlet/i });
  await submitBtn.click();
  await page.waitForTimeout(1000);

  // Modal should be closed
  const isModalVisible = await modal.isVisible();
  console.log('Modal closed:', !isModalVisible);

  // 4. Verify immediate reactive state updates
  console.log('--- Step 3: Checking Reactive Badge Updates (0ms delay) ---');
  const leadBtnTextAfter = await leadBtn.innerText();
  console.log('Updated Lead Nav Text:', leadBtnTextAfter.replace(/\s+/g, ' '));
  if (!leadBtnTextAfter.includes('1')) {
    throw new Error(`Expected open leads count to drop to 1 immediately, got: ${leadBtnTextAfter}`);
  }

  const sidebarTextAfter = await sidebarIslerim.innerText();
  console.log('Updated Sidebar Text:', sidebarTextAfter.replace(/\s+/g, ' '));
  if (!sidebarTextAfter.includes('1')) {
    throw new Error(`Expected sidebar badge to drop to 1 immediately, got: ${sidebarTextAfter}`);
  }

  // Take screenshot immediately after quote
  const screenshotAfter = path.join(ARTIFACT_DIR, 'verified_quote_persistence_2_after_quote.png');
  await page.screenshot({ path: screenshotAfter, fullPage: false });
  console.log('📸 Saved after quote screenshot to:', screenshotAfter);

  // 5. Test Persistence Across Page Reload (F5)
  console.log('--- Step 4: Testing Page Reload (F5) Persistence ---');
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);

  const leadBtnReload = page.locator('button:has-text("Yeni Açık Fırsatlar")');
  const leadBtnTextReload = await leadBtnReload.innerText();
  console.log('Reloaded Lead Nav Text:', leadBtnTextReload.replace(/\s+/g, ' '));
  if (!leadBtnTextReload.includes('1')) {
    throw new Error(`FAILED PERSISTENCE: After page reload, open leads count reverted to: ${leadBtnTextReload}`);
  }

  const sidebarIslerimReload = page.locator('aside a').filter({ hasText: 'CRM' }).first();
  const sidebarTextReload = await sidebarIslerimReload.innerText();
  console.log('Reloaded Sidebar Text:', sidebarTextReload.replace(/\s+/g, ' '));
  if (!sidebarTextReload.includes('1')) {
    throw new Error(`FAILED PERSISTENCE: After page reload, sidebar badge reverted to: ${sidebarTextReload}`);
  }

  // Click "Verilen Teklifler" tab and verify #GB-TKLF-8921 is there in "quoted" stage
  const quotedTab = page.getByRole('button', { name: /Verilen Teklif/i });
  await quotedTab.click();
  await page.waitForTimeout(500);

  const quotedCard = page.locator('text=GB-TKLF-8921').first();
  const isQuotedVisible = await quotedCard.isVisible();
  console.log('Is #GB-TKLF-8921 visible under Verilen Teklifler:', isQuotedVisible);
  if (!isQuotedVisible) {
    throw new Error('Expected #GB-TKLF-8921 to be listed under Verilen Teklifler!');
  }

  // Take screenshot after reload
  const screenshotReload = path.join(ARTIFACT_DIR, 'verified_quote_persistence_3_reloaded.png');
  await page.screenshot({ path: screenshotReload, fullPage: false });
  console.log('📸 Saved reload screenshot to:', screenshotReload);

  console.log('🎉 ALL TESTS PASSED! Lead count drops immediately and persists across page reloads!');
  await browser.close();
}

main().catch((err) => {
  console.error('❌ Test failed:', err);
  process.exit(1);
});
