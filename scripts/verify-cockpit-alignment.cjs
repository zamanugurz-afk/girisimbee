const { chromium } = require('playwright');
const path = require('path');

async function verifyAlignment() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });

  await page.goto('http://localhost:3000', { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(2000);

  // Measure tab bar and radar card
  const metrics = await page.evaluate(() => {
    const tabBarWrapper = document.querySelector('#cockpit-container > div:first-child');
    const tabBarPill = tabBarWrapper?.querySelector('.rounded-2xl');
    const radarSection = document.querySelector('#radar-section');
    const radarCard = radarSection?.firstElementChild;

    const tbRect = tabBarWrapper ? tabBarWrapper.getBoundingClientRect() : null;
    const tpRect = tabBarPill ? tabBarPill.getBoundingClientRect() : null;
    const rsRect = radarSection ? radarSection.getBoundingClientRect() : null;
    const rcRect = radarCard ? radarCard.getBoundingClientRect() : null;

    return {
      tabBarWrapper: tbRect ? { x: tbRect.x, width: tbRect.width, right: tbRect.x + tbRect.width } : null,
      tabBarPill: tpRect ? { x: tpRect.x, width: tpRect.width, right: tpRect.x + tpRect.width } : null,
      radarSection: rsRect ? { x: rsRect.x, width: rsRect.width, right: rsRect.x + rsRect.width } : null,
      radarCard: rcRect ? { x: rcRect.x, width: rcRect.width, right: rcRect.x + rcRect.width } : null,
    };
  });

  console.log('Alignment Metrics:', JSON.stringify(metrics, null, 2));

  // Scroll to cockpit
  await page.locator('#cockpit-container').scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);

  // Take screenshot of cockpit
  const cockpitEl = await page.locator('#cockpit-container');
  const screenshotPath = path.join('c:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89', 'verified_cockpit_perfect_alignment.png');
  await cockpitEl.screenshot({ path: screenshotPath });
  console.log('Saved screenshot to:', screenshotPath);

  // Check Tab 2 (İş Kurma Asistanı)
  await page.locator('button:has-text("İş Kurma Asistanı")').first().click();
  await page.waitForTimeout(1000);
  const assistantMetrics = await page.evaluate(() => {
    const asSection = document.querySelector('#assistant-section');
    const asCard = asSection?.firstElementChild;
    const asRect = asSection?.getBoundingClientRect();
    const acRect = asCard?.getBoundingClientRect();
    return {
      section: asRect ? { x: asRect.x, width: asRect.width } : null,
      card: acRect ? { x: acRect.x, width: acRect.width } : null,
    };
  });
  console.log('Assistant Metrics:', assistantMetrics);

  // Check Tab 4 (Hibe ve Teşvik)
  await page.locator('button:has-text("Hibe ve Teşvik")').first().click();
  await page.waitForTimeout(1000);
  const grantsMetrics = await page.evaluate(() => {
    const grSection = document.querySelector('#grants-section');
    const grCard = grSection?.firstElementChild;
    const grRect = grSection?.getBoundingClientRect();
    const gcRect = grCard?.getBoundingClientRect();
    return {
      section: grRect ? { x: grRect.x, width: grRect.width } : null,
      card: gcRect ? { x: gcRect.x, width: gcRect.width } : null,
    };
  });
  console.log('Grants Metrics:', grantsMetrics);

  await browser.close();
}

verifyAlignment();
