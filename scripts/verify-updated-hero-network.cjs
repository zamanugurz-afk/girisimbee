const { chromium } = require('playwright');
const path = require('path');

const ARTIFACT_DIR = 'C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89';

async function main() {
  console.log('🚀 Verifying Hero Network Visual & New Structure Nodes...');
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1400, height: 950 } });
  const page = await context.newPage();

  await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);

  // 1. Check center nodes
  console.log('--- Step 1: Checking Center Orbit Nodes in Hero ---');
  const expectedNodes = [
    'Lokasyon Radarı',
    'İş Kurma Asistanı',
    'Hibe & Teşvik Radarı',
    'Resmi Başvuru Süreci',
  ];

  for (const nodeLabel of expectedNodes) {
    const nodeEl = page.locator('div[class*="aspect-square"] a').filter({ hasText: nodeLabel }).first();
    const isVisible = await nodeEl.isVisible();
    console.log(`Node [${nodeLabel}]:`, isVisible ? '✅ Visible in orbit' : '❌ NOT VISIBLE');
    if (!isVisible) {
      throw new Error(`Expected orbit node "${nodeLabel}" to be visible!`);
    }
  }

  // 2. Select Slide 5 (Hibe & Teşvik Radarı) — the exact slide from user image
  console.log('--- Step 2: Selecting Slide 5 (Hibe & Teşvik) ---');
  const slide5Dot = page.locator('button[aria-label*="Slayt 5"]').first();
  await slide5Dot.click();
  await page.waitForTimeout(1000);

  const heroCard = page.locator('.group\\/hero-card').first();
  await heroCard.screenshot({ path: path.join(ARTIFACT_DIR, 'verified_updated_slide5_grants.png') });
  console.log('📸 Saved verified_updated_slide5_grants.png');

  // Verify that Slide 5 active node styling is applied
  const grantsNode = page.locator('div[class*="aspect-square"] a').filter({ hasText: 'Hibe & Teşvik Radarı' }).first();
  const grantsTextClass = await grantsNode.locator('span').last().getAttribute('class');
  console.log('Grants node class when active:', grantsTextClass);

  // 3. Select Slide 2 (Lokasyon Radarı)
  console.log('--- Step 3: Selecting Slide 2 (Lokasyon Radarı) ---');
  const slide2Dot = page.locator('button[aria-label*="Slayt 2"]').first();
  await slide2Dot.click();
  await page.waitForTimeout(1000);
  await heroCard.screenshot({ path: path.join(ARTIFACT_DIR, 'verified_updated_slide2_radar.png') });
  console.log('📸 Saved verified_updated_slide2_radar.png');

  // 4. Test clicking on Center Node "İş Kurma Asistanı"
  console.log('--- Step 4: Testing Click on Center Node "İş Kurma Asistanı" ---');
  const asistanNode = page.locator('div[class*="aspect-square"] a').filter({ hasText: 'İş Kurma Asistanı' }).first();
  await asistanNode.click();
  await page.waitForTimeout(1000);

  const activeTabAfterClick = await page.evaluate(() => {
    const activeBtn = document.querySelector('#cockpit-container button[class*="shadow-"]');
    return activeBtn ? activeBtn.textContent.trim().replace(/\s+/g, ' ') : 'NONE';
  });
  const scrollYAfterClick = await page.evaluate(() => window.scrollY);
  console.log('Active Cockpit Tab after clicking center node:', activeTabAfterClick);
  console.log('ScrollY after click:', scrollYAfterClick);
  if (!activeTabAfterClick.includes('İş Kurma Asistanı')) {
    throw new Error(`Expected active tab to be "İş Kurma Asistanı", got: ${activeTabAfterClick}`);
  }
  if (scrollYAfterClick === 0) {
    throw new Error('Expected page to scroll down to #cockpit-container!');
  }

  // 5. Test clicking on Center Node "Hibe & Teşvik Radarı"
  console.log('--- Step 5: Testing Click on Center Node "Hibe & Teşvik Radarı" ---');
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(500);

  const grantsNodeClick = page.locator('div[class*="aspect-square"] a').filter({ hasText: 'Hibe & Teşvik Radarı' }).first();
  await grantsNodeClick.click();
  await page.waitForTimeout(1000);

  const activeTabGrants = await page.evaluate(() => {
    const activeBtn = document.querySelector('#cockpit-container button[class*="shadow-"]');
    return activeBtn ? activeBtn.textContent.trim().replace(/\s+/g, ' ') : 'NONE';
  });
  console.log('Active Cockpit Tab after clicking Hibe node:', activeTabGrants);
  if (!activeTabGrants.includes('Hibe & Teşvik')) {
    throw new Error(`Expected active tab to be "Hibe & Teşvik", got: ${activeTabGrants}`);
  }

  // Full page screenshot
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'verified_hero_and_bento_new_structure.png') });
  console.log('📸 Saved verified_hero_and_bento_new_structure.png');

  await browser.close();
  console.log('🎉 All Hero Network Visual checks passed successfully!');
}

main().catch((err) => {
  console.error('❌ Verification failed:', err);
  process.exit(1);
});
