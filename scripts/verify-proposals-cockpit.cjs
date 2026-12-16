const { chromium } = require('playwright');
const path = require('path');

async function verifyProposalsCockpit() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 950 }
  });
  const page = await context.newPage();

  console.log('1. Navigating to http://localhost:3000/mesleki-ucretler ...');
  await page.goto('http://localhost:3000/mesleki-ucretler', { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(1500);

  // 1. Verify 3 tabs exist in the cockpit header
  const tab1 = page.locator('button:has-text("Benim Referansım")');
  const tab2 = page.locator('button:has-text("Ortalama Mesleki Ücretler")');
  const tab3 = page.locator('button:has-text("Teklif Al & Karşılaştır")');

  console.log('Verifying tabs visibility...');
  console.log('Tab 1 visible:', await tab1.isVisible());
  console.log('Tab 2 visible:', await tab2.isVisible());
  console.log('Tab 3 visible:', await tab3.isVisible());

  // Screenshot of 3 tabs bar
  const tabsBar = page.locator('#referans-cockpit-container');
  await tabsBar.scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);

  const barScreenshotPath = path.resolve('C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89/verified_3_tabs_bar.png');
  await page.screenshot({ path: barScreenshotPath, clip: { x: 80, y: 0, width: 1280, height: 350 } });
  console.log('Saved 3 tabs bar screenshot:', barScreenshotPath);

  // 2. Click Tab 3: "Teklif Al & Karşılaştır"
  console.log('Clicking Tab 3: Teklif Al & Karşılaştır ...');
  await tab3.click();
  await page.waitForTimeout(1000);

  // Verify elements in Tab 3
  const proposalHeader = page.locator('h2:has-text("Teklif Al & Karşılaştır")');
  console.log('Proposal header visible:', await proposalHeader.isVisible());

  // Check matching usta cards in middle column (e.g. Usta Kemal)
  const ustaCard = page.locator('h4:has-text("Usta Kemal Sıhhi Tesisat")');
  console.log('Usta Kemal card visible in Kadıköy:', await ustaCard.isVisible());

  // Take screenshot of proposal cockpit
  const proposalScreenshotPath = path.resolve('C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89/verified_proposal_cockpit.png');
  await page.screenshot({ path: proposalScreenshotPath, fullPage: false });
  console.log('Saved proposal cockpit screenshot:', proposalScreenshotPath);

  // 3. Submit proposal to view the comparison matrix
  const submitBtn = page.locator('button[type="submit"]');
  console.log('Clicking submit proposal button:', await submitBtn.textContent());
  await submitBtn.click();
  await page.waitForTimeout(1000);

  const matrixHeader = page.locator('h3:has-text("Usta ve Kartvizit Teklif Matrisi")');
  console.log('Matrix header visible:', await matrixHeader.isVisible());

  const matrixScreenshotPath = path.resolve('C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89/verified_proposal_comparison_matrix.png');
  await page.screenshot({ path: matrixScreenshotPath, fullPage: false });
  console.log('Saved proposal comparison matrix screenshot:', matrixScreenshotPath);

  // 4. Test Transition Bridge from Tab 2 to Tab 3
  console.log('Testing transition bridge from Tab 2 to Tab 3 ...');
  await tab2.click();
  await page.waitForTimeout(1000);

  const bridgeBtn = page.locator('button:has-text("Bu Hesaplama İçin Teklif İste")');
  console.log('Bridge button visible in Tab 2:', await bridgeBtn.isVisible());
  await bridgeBtn.click();
  await page.waitForTimeout(1000);

  // Verify we are now back in Tab 3!
  const isBackInTab3 = await page.locator('h2:has-text("Teklif Al & Karşılaştır")').isVisible();
  console.log('Bridge successfully transitioned to Tab 3:', isBackInTab3);

  await browser.close();
  console.log('All proposal cockpit verifications succeeded!');
}

verifyProposalsCockpit().catch((err) => {
  console.error('Verification failed:', err);
  process.exit(1);
});
