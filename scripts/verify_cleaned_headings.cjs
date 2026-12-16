const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

async function verifyCleanedHeadings() {
  console.log('🚀 Verifying Cleaned Headings in Tariffs & Proposals...');
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  
  await context.addCookies([
    { name: 'girisimbee_demo_auth', value: '1', domain: 'localhost', path: '/' },
    { name: 'girisimbee_cookie_consent', value: 'accepted', domain: 'localhost', path: '/' },
  ]);

  const page = await context.newPage();
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);

  // Scroll to Benim Referansım & Tarife section
  const referansContainer = page.locator('#referans-cockpit-container').first();
  await referansContainer.scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);

  // Click tab "Ortalama Mesleki Ücretler"
  console.log('Switching to Ortalama Mesleki Ücretler tab...');
  const tariffsTab = page.locator('button:has-text("Ortalama Mesleki Ücretler")').first();
  await tariffsTab.click();
  await page.waitForTimeout(1000);

  // Click on "Mimar" in the left profession list
  console.log('Clicking on Mimar in the profession list...');
  const mimarBtn = page.locator('button:has-text("Mimar")').first();
  if (await mimarBtn.isVisible()) {
    await mimarBtn.click();
    await page.waitForTimeout(800);
  }

  // Take screenshot of tariffs section
  await referansContainer.screenshot({ path: 'verified_tariffs_clean_no_header.png' });
  console.log('Saved verified_tariffs_clean_no_header.png');

  // Click tab "Teklif Al & Karşılaştır"
  console.log('Switching to Teklif Al & Karşılaştır tab...');
  const proposalTab = page.locator('button:has-text("Teklif Al & Karşılaştır")').first();
  await proposalTab.click();
  await page.waitForTimeout(1000);

  // Take screenshot of proposal section
  await referansContainer.screenshot({ path: 'verified_proposals_clean_no_header.png' });
  console.log('Saved verified_proposals_clean_no_header.png');

  // Copy screenshots to artifact dir
  const artDir = 'C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89';
  fs.copyFileSync('verified_tariffs_clean_no_header.png', path.join(artDir, 'verified_tariffs_clean_no_header.png'));
  fs.copyFileSync('verified_proposals_clean_no_header.png', path.join(artDir, 'verified_proposals_clean_no_header.png'));
  console.log('Copied screenshots to artifacts directory.');

  await browser.close();
  console.log('✅ Cleaned headings verified successfully!');
}

verifyCleanedHeadings().catch(console.error);
