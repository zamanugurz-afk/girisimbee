const { chromium } = require('playwright');
const path = require('path');

async function verifyHero8Nodes() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();

  try {
    console.log('Navigating to http://localhost:3000...');
    await page.goto('http://localhost:3000', { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(2000);

    // Verify all 8 node labels exist in DOM with 've'
    const labels = [
      'Kariyer ve İş',
      'Ortaklık ve Devir',
      'Franchise',
      'Ustalar',
      'İş Kurma Asistanı',
      'Resmi Başvurular',
      'Hibe ve Teşvik',
      'Esnaf Referans'
    ];

    console.log('Verifying 8 nodes presence with "ve":');
    for (const label of labels) {
      const el = page.locator(`span:has-text("${label}")`).first();
      const count = await el.count();
      console.log(`- "${label}": ${count > 0 ? 'FOUND' : 'MISSING'}`);
    }

    // Scroll to hero network
    const heroVisual = page.locator('.aspect-square').first();
    await heroVisual.scrollIntoViewIfNeeded();
    await page.waitForTimeout(1000);

    // Screenshot hero network visual
    const artifactPath = path.resolve(
      'C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89/verified_hero_8_nodes_with_ve.png'
    );
    await heroVisual.screenshot({ path: artifactPath });
    console.log('Screenshot saved to:', artifactPath);

    // Full hero screenshot
    const fullHeroPath = path.resolve(
      'C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89/verified_hero_full_section_with_ve.png'
    );
    const heroSection = page.locator('section').first();
    await heroSection.screenshot({ path: fullHeroPath });
    console.log('Full hero section screenshot saved to:', fullHeroPath);

  } catch (err) {
    console.error('Error during verification:', err);
  } finally {
    await browser.close();
  }
}

verifyHero8Nodes();
