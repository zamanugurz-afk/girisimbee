const { chromium } = require('playwright');
const fs = require('fs');

async function verifyAll() {
  console.log('🚀 Starting Comprehensive Verification for Hero 6 Pillars & Proposal CRM...');
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  
  await context.addCookies([
    { name: 'girisimbee_demo_auth', value: '1', domain: 'localhost', path: '/' },
    { name: 'girisimbee_cookie_consent', value: 'accepted', domain: 'localhost', path: '/' },
  ]);

  const page = await context.newPage();

  // ==========================================
  // PART 1: TEST PROPOSAL CRM SUBMISSION WITH '156.000'
  // ==========================================
  console.log('\n--- Part 1: Testing Proposal Submission with formatted input (156.000) ---');
  await page.goto('http://localhost:3000/dashboard/islerim', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  // Check initial open leads
  const initialOpenLeads = await page.evaluate(() => {
    const badge = document.querySelector('button span.bg-emerald-500');
    return badge ? badge.textContent.trim() : '0';
  });
  console.log('Initial open leads count:', initialOpenLeads);

  // Click "Hızlı Teklif Ver" on first card (#GB-TKLF-8921)
  console.log('Clicking Hızlı Teklif Ver...');
  const quoteBtn = page.locator('button:has-text("Hızlı Teklif Ver")').first();
  await quoteBtn.waitFor({ state: 'visible', timeout: 10000 });
  await quoteBtn.click();
  await page.waitForTimeout(1000);

  // Find modal and input
  const modal = page.locator('.fixed.inset-0').first();
  await modal.waitFor({ state: 'visible', timeout: 10000 });
  console.log('Modal is visible: true');

  // Amount input is the first input inside the modal form
  const amountInput = modal.locator('input').first();
  await amountInput.fill('156.000');
  console.log('Filled amount: 156.000');

  // Click "Teklifi İlet"
  console.log('Clicking Teklifi İlet button...');
  const submitBtn = modal.locator('button:has-text("Teklifi İlet")').first();
  await submitBtn.click();
  await page.waitForTimeout(1500);

  // Check if modal closed
  const isModalOpen = await page.locator('.fixed.inset-0').isVisible();
  console.log('Is modal open after submit?:', isModalOpen);

  // Check new open leads count
  const afterOpenLeads = await page.evaluate(() => {
    const badge = document.querySelector('button span.bg-emerald-500');
    return badge ? badge.textContent.trim() : '0';
  });
  console.log('After submit open leads count:', afterOpenLeads);

  // Check if card now shows "Verdiğiniz Resmi Teklif" or moved to quoted
  const firstCardText = await page.locator('#GB-TKLF-8921, text=GB-TKLF-8921').first().locator('../..').innerText().catch(() => 'N/A');
  console.log('Card status text after submit:', firstCardText.replace(/\n+/g, ' | '));

  // Take screenshot of proposal CRM
  await page.screenshot({ path: 'verified_crm_after_quote_fixed.png' });
  console.log('Saved verified_crm_after_quote_fixed.png');

  // ==========================================
  // PART 2: TEST HERO 6 PILLARS VISUAL & SYNCHRONIZATION
  // ==========================================
  console.log('\n--- Part 2: Testing Hero Network 6 Pillars Visual ---');
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);

  // Check the 6 nodes in the hero visual
  const nodeLabels = await page.evaluate(() => {
    const links = Array.from(document.querySelectorAll('.aspect-square a'));
    return links.map(a => a.textContent.trim());
  });
  console.log('Orbit node labels found in Hero Network (6 Pillars):', nodeLabels);

  // Take screenshot of Hero Section
  const heroSection = page.locator('section').first();
  await heroSection.screenshot({ path: 'verified_hero_6_pillars_visual.png' });
  console.log('Saved verified_hero_6_pillars_visual.png');

  await browser.close();
  console.log('\n✅ Verification Completed Successfully!');
}

verifyAll().catch(console.error);
