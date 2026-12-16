const { chromium } = require('playwright');
const path = require('path');

const ARTIFACT_DIR = 'C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89';

async function runCockpitAndRadarAudit() {
  console.log('🚀 Phase 6: Starting Cockpit Tools & Radar E2E Audit...');
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await context.addCookies([
    { name: 'gb_preview', value: '1', domain: 'localhost', path: '/' }
  ]);
  const page = await context.newPage();

  // Test 6A: Dedicated Lokasyon Radarı Page (/yatirim-radari)
  console.log('--- Test 6A: /yatirim-radari page ---');
  await page.goto('http://localhost:3000/yatirim-radari', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);

  const radarTitle = page.locator('h1').filter({ hasText: /Lokasyon Radarı/i }).first();
  console.log('Radar page title visible:', await radarTitle.isVisible().catch(() => false));

  // Check AI Yatırım Puanı & Demografi widgets
  const aiScoreWidget = page.locator('text=AI Yatırım Puanı, text=Yatırım Skoru').first();
  const demografiWidget = page.locator('text=Bölgesel Demografi, text=Hedef Kitle').first();
  console.log('AI Yatırım Puanı widget visible:', await aiScoreWidget.isVisible().catch(() => false));
  console.log('Demografi widget visible:', await demografiWidget.isVisible().catch(() => false));

  const radarScreenshot = path.join(ARTIFACT_DIR, 'audit_cockpit_1_radar_page.png');
  await page.screenshot({ path: radarScreenshot, fullPage: false });
  console.log(`Saved screenshot: ${radarScreenshot}`);

  // Test 6B: Homepage Cockpit Tabs
  console.log('--- Test 6B: Homepage Cockpit Tabs ---');
  await page.goto('http://localhost:3000#cockpit-container', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  // Tab 1: Lokasyon Radarı
  const tabRadar = page.locator('button:has-text("Lokasyon Radarı")').first();
  if (await tabRadar.isVisible()) {
    await tabRadar.click();
    await page.waitForTimeout(600);
  }

  // Tab 2: İş Kurma Asistanı
  const tabAsistan = page.locator('button:has-text("İş Kurma Asistanı")').first();
  console.log('Tab İş Kurma Asistanı visible:', await tabAsistan.isVisible().catch(() => false));
  if (await tabAsistan.isVisible()) {
    await tabAsistan.click();
    await page.waitForTimeout(800);
    const asistanScreenshot = path.join(ARTIFACT_DIR, 'audit_cockpit_2_asistan_tab.png');
    await page.screenshot({ path: asistanScreenshot, fullPage: false });
    console.log(`Saved screenshot: ${asistanScreenshot}`);
  }

  // Tab 3: Resmi Başvuru
  const tabResmi = page.locator('button:has-text("Resmi Başvuru")').first();
  console.log('Tab Resmi Başvuru visible:', await tabResmi.isVisible().catch(() => false));
  if (await tabResmi.isVisible()) {
    await tabResmi.click();
    await page.waitForTimeout(800);
    const resmiScreenshot = path.join(ARTIFACT_DIR, 'audit_cockpit_3_resmi_tab.png');
    await page.screenshot({ path: resmiScreenshot, fullPage: false });
    console.log(`Saved screenshot: ${resmiScreenshot}`);
  }

  // Tab 4: Hibe & Teşvik Radarı
  const tabHibe = page.locator('button:has-text("Hibe & Teşvik Radarı"), button:has-text("Hibe")').first();
  console.log('Tab Hibe & Teşvik visible:', await tabHibe.isVisible().catch(() => false));
  if (await tabHibe.isVisible()) {
    await tabHibe.click();
    await page.waitForTimeout(800);
    const hibeScreenshot = path.join(ARTIFACT_DIR, 'audit_cockpit_4_hibe_tab.png');
    await page.screenshot({ path: hibeScreenshot, fullPage: false });
    console.log(`Saved screenshot: ${hibeScreenshot}`);
  }

  await browser.close();
  console.log('✅ Phase 6 Completed Successfully!');
}

runCockpitAndRadarAudit().catch(err => {
  console.error('Phase 6 audit failed:', err);
  process.exit(1);
});
