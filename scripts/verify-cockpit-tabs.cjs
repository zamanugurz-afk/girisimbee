const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

async function verifyCockpitTabs() {
  console.log('Starting Playwright test for Unified Cockpit Tabs...');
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
    await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(2000);

    // Scroll to cockpit container
    const cockpit = page.locator('#cockpit-container');
    await cockpit.scrollIntoViewIfNeeded();
    await page.waitForTimeout(1000);

    // Check active tab
    const radarTab = cockpit.locator('button:has-text("Lokasyon Radarı")');
    const assistantTab = cockpit.locator('button:has-text("İş Kurma Asistanı")');
    const legalTab = cockpit.locator('button:has-text("Resmi Başvuru")');
    const grantsTab = cockpit.locator('button:has-text("Hibe & Teşvik Radarı")');

    // 1. Verify initial active tab is Lokasyon Radarı
    const radarClassesInitial = await radarTab.getAttribute('class');
    const isRadarActive = radarClassesInitial.includes('bg-white') && radarClassesInitial.includes('border-emerald-500');
    console.log('1. Initial tab is Lokasyon Radarı active:', isRadarActive);

    // 2. Wait 6 seconds (previously it auto-switched every 3.75 seconds)
    console.log('2. Waiting 6 seconds to ensure NO auto-switch occurs...');
    await page.waitForTimeout(6000);

    const radarClassesAfterWait = await radarTab.getAttribute('class');
    const assistantClassesAfterWait = await assistantTab.getAttribute('class');
    const isRadarStillActive = radarClassesAfterWait.includes('border-emerald-500');
    const isAssistantStillInactive = !assistantClassesAfterWait.includes('border-sky-500');

    console.log('2. After 6 seconds, Lokasyon Radarı is still active:', isRadarStillActive);
    console.log('2. Assistant is still inactive (no auto-switch):', isAssistantStillInactive);

    // Capture screenshot of stable Lokasyon Radarı tab
    const screenshot1Path = path.join(artifactDir, 'cockpit_radar_stable.png');
    await cockpit.screenshot({ path: screenshot1Path });
    console.log('Saved screenshot 1 to:', screenshot1Path);

    // 3. Click İş Kurma Asistanı manually
    console.log('3. Clicking İş Kurma Asistanı manually...');
    await assistantTab.click();
    await page.waitForTimeout(1000);

    const assistantClassesAfterClick = await assistantTab.getAttribute('class');
    const isAssistantActive = assistantClassesAfterClick.includes('bg-white') && assistantClassesAfterClick.includes('border-sky-500');
    console.log('3. Assistant tab is active after click:', isAssistantActive);

    const screenshot2Path = path.join(artifactDir, 'cockpit_assistant_active.png');
    await cockpit.screenshot({ path: screenshot2Path });
    console.log('Saved screenshot 2 to:', screenshot2Path);

    // 4. Click back to Lokasyon Radarı
    console.log('4. Clicking back to Lokasyon Radarı...');
    await radarTab.click();
    await page.waitForTimeout(1000);

    const radarClassesFinal = await radarTab.getAttribute('class');
    const isRadarActiveFinal = radarClassesFinal.includes('bg-white') && radarClassesFinal.includes('border-emerald-500');
    console.log('4. Lokasyon Radarı is active again:', isRadarActiveFinal);

    if (isRadarActive && isRadarStillActive && isAssistantStillInactive && isAssistantActive && isRadarActiveFinal) {
      console.log('=== ALL TESTS PASSED SUCCESSFULLY! ===');
    } else {
      throw new Error('Test assertions failed!');
    }
  } catch (err) {
    console.error('Error during verification:', err);
    process.exit(1);
  } finally {
    await browser.close();
  }
}

verifyCockpitTabs();
