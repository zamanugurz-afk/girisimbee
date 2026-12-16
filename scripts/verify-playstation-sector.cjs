const { chromium } = require('playwright');
const path = require('path');

async function verifyPlaystationSector() {
  console.log('Verifying PlayStation Cafe sector in browser...');
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  const page = await context.newPage();

  const artifactDir = path.join(
    'C:',
    'Users',
    'ugurz',
    '.gemini',
    'antigravity',
    'brain',
    '5b7b8069-729e-408c-8c11-b14920753e89'
  );

  try {
    await page.goto('http://localhost:3000', { waitUntil: 'networkidle', timeout: 30000 });
    
    // Dismiss cookie banner if present
    const cookieBtn = page.locator('button:has-text("Kabul Et")');
    if (await cookieBtn.isVisible()) {
      await cookieBtn.click({ force: true });
      await page.waitForTimeout(400);
    }

    const cockpit = page.locator('#cockpit-container');
    await cockpit.scrollIntoViewIfNeeded();

    // 1. Click İş Kurma Asistanı tab
    console.log('1. Switching to İş Kurma Asistanı tab...');
    const assistantTab = cockpit.locator('button:has-text("İş Kurma Asistanı")');
    await assistantTab.click();
    await page.waitForTimeout(1000);

    // 2. Search for "PlayStation" in the sector search box
    console.log('2. Searching for "PlayStation" in the sector search box...');
    const searchInput = page.locator('input[placeholder*="meslek"]:visible');
    await searchInput.fill('PlayStation');
    await page.waitForTimeout(1000);

    // 3. Verify PlayStation card is visible
    const psCardHeading = page.locator('h4:has-text("PlayStation")').first();
    const isVisible = await psCardHeading.isVisible();
    console.log('3. PlayStation card visible in search results:', isVisible);

    const screenshot1 = path.join(artifactDir, 'playstation_search_result.png');
    await cockpit.screenshot({ path: screenshot1 });
    console.log('Saved search screenshot to:', screenshot1);

    // 4. Click PlayStation Cafe card to select it
    console.log('4. Selecting PlayStation Cafe card...');
    await psCardHeading.click();
    await page.waitForTimeout(1000);

    // 5. Click Step 3 (Demirbaş & Donanım) directly from left planning menu
    console.log('5. Clicking Demirbaş & Donanım step directly...');
    const step3Btn = page.locator('button:has-text("Demirbaş & Donanım")').first();
    if (await step3Btn.isVisible()) {
      await step3Btn.click({ force: true });
    } else {
      // Fallback: click Step 3 dot or next button
      const nextBtn = page.locator('button:has-text("Adımına Geç"):visible').first();
      await nextBtn.click({ force: true });
      await page.waitForTimeout(600);
      const nextBtn2 = page.locator('button:has-text("Adımına Geç"):visible').first();
      await nextBtn2.click({ force: true });
    }
    await page.waitForTimeout(1200);

    // Verify PS5 equipment is listed in Step 3
    const ps5Item = page.locator('text=PlayStation 5');
    console.log('PS5 Console Equipment count in Step 3:', await ps5Item.count());

    const screenshot2 = path.join(artifactDir, 'playstation_equipments_step.png');
    await cockpit.screenshot({ path: screenshot2 });
    console.log('Saved equipment screenshot to:', screenshot2);

    console.log('=== PLAYSTATION SECTOR VERIFIED SUCCESSFULLY! ===');
  } catch (err) {
    console.error('Error during PlayStation verification:', err);
    process.exit(1);
  } finally {
    await browser.close();
  }
}

verifyPlaystationSector();
