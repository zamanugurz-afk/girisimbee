const { chromium } = require('playwright');
const path = require('path');

const ARTIFACT_DIR = 'C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89';

async function main() {
  console.log('🚀 Verifying Hero & Homepage Modules with the New Architecture...');
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1400, height: 900 } });
  const page = await context.newPage();

  await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);

  // 1. Verify that all 7 sidebar pills exist on the Hero
  console.log('--- Step 1: Checking Hero Sidebar Pills ---');
  const expectedPills = [
    'Lokasyon Radarı',
    'İş Kurma Asistanı',
    'Resmi Başvuru Süreci',
    'Hibe & Teşvik Radarı',
    'Benim Referansım',
    'Trend İş Fikirleri',
    'Girişimbee Market',
  ];

  for (const pillTitle of expectedPills) {
    const pill = page.locator('aside a, ul li a').filter({ hasText: pillTitle }).first();
    const isVis = await pill.isVisible();
    console.log(`Pill [${pillTitle}]:`, isVis ? '✅ Visible' : '❌ NOT VISIBLE');
    if (!isVis) {
      throw new Error(`Expected pill "${pillTitle}" to be visible in Hero sidebar!`);
    }
  }

  // Take screenshot of updated Hero
  const heroCard = page.locator('.group\\/hero-card').first();
  await heroCard.screenshot({ path: path.join(ARTIFACT_DIR, 'verified_new_hero_structure.png') });
  console.log('📸 Saved verified_new_hero_structure.png');

  // 2. Click "İş Kurma Asistanı" on Hero right sidebar
  console.log('--- Step 2: Testing Click on "İş Kurma Asistanı" ---');
  const asistanPill = page.locator('aside a, ul li a').filter({ hasText: 'İş Kurma Asistanı' }).first();
  await asistanPill.click();
  await page.waitForTimeout(1000);

  const activeTab1 = await page.evaluate(() => {
    const activeBtn = document.querySelector('#cockpit-container button[class*="shadow-"]');
    return activeBtn ? activeBtn.textContent.trim().replace(/\s+/g, ' ') : 'NONE';
  });
  const scrollY1 = await page.evaluate(() => window.scrollY);
  console.log('Active Cockpit Tab after click:', activeTab1);
  console.log('ScrollY after click:', scrollY1);
  if (!activeTab1.includes('İş Kurma Asistanı')) {
    throw new Error(`Expected active tab to be "İş Kurma Asistanı", got: ${activeTab1}`);
  }
  if (scrollY1 === 0) {
    throw new Error('Expected page to scroll down to #cockpit-container!');
  }

  // 3. Scroll back to top and test "Resmi Başvuru Süreci"
  console.log('--- Step 3: Testing Click on "Resmi Başvuru Süreci" ---');
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(500);

  const legalPill = page.locator('aside a, ul li a').filter({ hasText: 'Resmi Başvuru Süreci' }).first();
  await legalPill.click();
  await page.waitForTimeout(1000);

  const activeTab2 = await page.evaluate(() => {
    const activeBtn = document.querySelector('#cockpit-container button[class*="shadow-"]');
    return activeBtn ? activeBtn.textContent.trim().replace(/\s+/g, ' ') : 'NONE';
  });
  console.log('Active Cockpit Tab after click:', activeTab2);
  if (!activeTab2.includes('Resmi Başvuru')) {
    throw new Error(`Expected active tab to be "Resmi Başvuru", got: ${activeTab2}`);
  }

  // 4. Scroll back to top and test "Benim Referansım"
  console.log('--- Step 4: Testing Click on "Benim Referansım" ---');
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(500);

  const referansPill = page.locator('aside a, ul li a').filter({ hasText: 'Benim Referansım' }).first();
  await referansPill.click();
  await page.waitForTimeout(1000);

  const scrollY4 = await page.evaluate(() => window.scrollY);
  console.log('ScrollY after clicking Benim Referansım:', scrollY4);
  if (scrollY4 === 0) {
    throw new Error('Expected page to scroll down to #referans-cockpit-container!');
  }

  // 5. Test all 6 Hero slides
  console.log('--- Step 5: Testing All 6 Hero Slides ---');
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(500);

  const slideDots = page.locator('button[aria-label*="Slayt"]');
  const dotCount = await slideDots.count();
  console.log('Total Slide Dots:', dotCount);
  if (dotCount !== 6) {
    throw new Error(`Expected 6 slide dots, got: ${dotCount}`);
  }

  for (let i = 0; i < 6; i++) {
    await slideDots.nth(i).click();
    await page.waitForTimeout(400);
    const headingText = await page.locator('.group\\/hero-card h1').innerText();
    console.log(`Slide ${i + 1} Heading:`, headingText.replace(/\n/g, ' '));
  }

  console.log('🎉 ALL TESTS PASSED! Hero and all homepage modules match the new architecture!');
  await browser.close();
}

main().catch((err) => {
  console.error('❌ Test failed:', err);
  process.exit(1);
});
