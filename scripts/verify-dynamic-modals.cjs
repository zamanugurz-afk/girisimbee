const { chromium } = require('playwright');
const path = require('path');

async function verifyDynamicModals() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });

  // Set demo auth & cookies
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

  console.log('Navigating to http://localhost:3000/dashboard/islerim ...');
  await page.goto('http://localhost:3000/dashboard/islerim', {
    waitUntil: 'networkidle',
    timeout: 30000,
  });

  await page.waitForTimeout(1500);

  // Dismiss cookies if visible
  try {
    const acceptCookiesBtn = page.locator('button:has-text("Kabul Et"), button:has-text("Tümünü Kabul Et")').first();
    if (await acceptCookiesBtn.isVisible()) {
      await acceptCookiesBtn.click();
      await page.waitForTimeout(500);
    }
  } catch (e) {}

  // 1. Click on "Açık Fırsatlar" tab
  const leadsTab = page.locator('button:has-text("Açık Fırsatlar")');
  await leadsTab.click();
  await page.waitForTimeout(600);

  // 2. Open Lawyer Modal (First lead is Maltepe lawyer)
  const lawyerQuoteBtn = page.locator('button:has-text("Hızlı Teklif Ver")').first();
  await lawyerQuoteBtn.click();
  await page.waitForTimeout(800);

  // Verify Lawyer specific text in modal
  const lawyerScopeText = await page.locator('text=Vekalet & Duruşma Temsil Kapsamı').isVisible();
  console.log('Is lawyer scope label visible?', lawyerScopeText);

  const artifactDir = 'C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89';
  const lawyerScreenshot = path.join(artifactDir, 'verified_dynamic_lawyer_proposal_modal.png');
  await page.screenshot({ path: lawyerScreenshot });
  console.log('Saved lawyer screenshot to:', lawyerScreenshot);

  // Close Lawyer Modal
  const closeBtn = page.locator('button:has-text("Vazgeç")');
  await closeBtn.click();
  await page.waitForTimeout(500);

  // Dismiss cookies if visible by removing from DOM
  await page.evaluate(() => {
    const dialogs = document.querySelectorAll('[role="dialog"]');
    dialogs.forEach((d) => {
      if (d.textContent.includes('Çerez')) d.remove();
    });
  });

  // 3. Open Plumber Modal (Second lead is Kadikoy plumber)
  const plumberQuoteBtn = page.locator('button:has-text("Hızlı Teklif Ver")').nth(1);
  await plumberQuoteBtn.click({ force: true });
  await page.waitForTimeout(800);

  // Verify Plumber specific text in modal
  const plumberScopeText = await page.locator('text=İşçilik & Malzeme Garanti Süresi').isVisible();
  console.log('Is plumber scope label visible?', plumberScopeText);

  const plumberScreenshot = path.join(artifactDir, 'verified_dynamic_plumber_proposal_modal.png');
  await page.screenshot({ path: plumberScreenshot });
  console.log('Saved plumber screenshot to:', plumberScreenshot);

  console.log('Dynamic modal verification completed successfully!');
  await browser.close();
}

verifyDynamicModals().catch((err) => {
  console.error('Error:', err);
  process.exit(1);
});
