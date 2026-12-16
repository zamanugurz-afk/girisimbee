const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const page = await context.newPage();

  console.log('Navigating to http://localhost:3000 ...');
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(1500);

  // 1. Check Hero sidebar modules
  const referansPill = page.locator('a:has-text("Benim Referansım")').first();
  const isPillVisible = await referansPill.isVisible();
  console.log('Hero Sidebar - Benim Referansım Pill Visible:', isPillVisible);

  const artifactDir = 'C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89';
  
  await page.screenshot({ 
    path: path.join(artifactDir, 'verified_hero_with_benim_referansim.png'),
    clip: { x: 0, y: 0, width: 1440, height: 750 }
  });
  console.log('Saved hero screenshot: verified_hero_with_benim_referansim.png');

  // 2. Click Benim Referansım in Hero or smooth scroll to it
  await referansPill.click();
  await page.waitForTimeout(1500);

  // 3. Verify Referans Cockpit Section
  const referansContainer = page.locator('#referans-cockpit-container');
  const isReferansVisible = await referansContainer.isVisible();
  console.log('Referans Cockpit Container Visible:', isReferansVisible);

  const referansBox = await referansContainer.boundingBox();
  console.log('Referans Bounding Box:', referansBox);

  // Ensure map is rendered inside
  await page.waitForTimeout(1500);

  await referansContainer.screenshot({
    path: path.join(artifactDir, 'verified_benim_referansim_section.png')
  });
  console.log('Saved referans section screenshot: verified_benim_referansim_section.png');

  // 4. Test clicking the second tab "Ortalama Mesleki Ücretler"
  const tariffsTab = referansContainer.locator('button:has-text("Ortalama Mesleki Ücretler")').first();
  if (await tariffsTab.isVisible()) {
    console.log('Clicking tariffs tab...');
    await tariffsTab.click();
    await page.waitForTimeout(1000);
    await referansContainer.screenshot({
      path: path.join(artifactDir, 'verified_benim_referansim_tab2_tariffs.png')
    });
    console.log('Saved tab2 screenshot: verified_benim_referansim_tab2_tariffs.png');
  }

  // 5. Test clicking the third tab "Teklif Al ve Karşılaştır"
  const proposalsTab = referansContainer.locator('button:has-text("Teklif Al ve Karşılaştır")').first();
  if (await proposalsTab.isVisible()) {
    console.log('Clicking proposals tab...');
    await proposalsTab.click();
    await page.waitForTimeout(1000);
    await referansContainer.screenshot({
      path: path.join(artifactDir, 'verified_benim_referansim_tab3_proposals.png')
    });
    console.log('Saved tab3 screenshot: verified_benim_referansim_tab3_proposals.png');
  }

  await browser.close();
  console.log('Verification completed successfully!');
})();
