const { chromium } = require('playwright');
const path = require('path');

const ARTIFACT_DIR = 'C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89';

async function main() {
  console.log('🚀 Verifying Typography Across All 6 Hero Slides...');
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1400, height: 900 } });
  const page = await context.newPage();

  await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);

  const heroCard = page.locator('.group\\/hero-card').first();

  for (let i = 0; i < 6; i++) {
    const dot = page.locator(`button[aria-label*="Slayt ${i + 1}"]`).first();
    await dot.click();
    await page.waitForTimeout(500);

    const titleEl = page.locator('h1').first();
    const metrics = await titleEl.evaluate((el) => {
      const computed = window.getComputedStyle(el);
      return {
        fontSize: computed.fontSize,
        lineHeight: computed.lineHeight,
        ratio: (parseFloat(computed.lineHeight) / parseFloat(computed.fontSize)).toFixed(2),
        text: el.innerText.replace(/\n/g, ' / '),
      };
    });

    console.log(`Slide ${i + 1}: ${metrics.text}`);
    console.log(`  -> Font: ${metrics.fontSize}, LineHeight: ${metrics.lineHeight}, Ratio: ${metrics.ratio}`);
    if (parseFloat(metrics.ratio) < 1.15) {
      throw new Error(`Slide ${i + 1} has insufficient line-height ratio: ${metrics.ratio}`);
    }

    await heroCard.screenshot({ path: path.join(ARTIFACT_DIR, `verified_slide${i + 1}_typography_fixed.png`) });
    console.log(`  📸 Saved verified_slide${i + 1}_typography_fixed.png`);
  }

  await browser.close();
  console.log('🎉 All 6 slides have verified, non-overlapping, spacious typography!');
}

main().catch((err) => {
  console.error('❌ Failed:', err);
  process.exit(1);
});
