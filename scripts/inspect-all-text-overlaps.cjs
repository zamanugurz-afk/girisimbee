const { chromium } = require('playwright');
const path = require('path');

const ARTIFACT_DIR = 'C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89';

async function main() {
  console.log('🔍 Inspecting typography and text overlaps across all sections...');
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1400, height: 900 } });
  const page = await context.newPage();

  await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);

  // Check each of the 6 slides
  for (let i = 0; i < 6; i++) {
    const dot = page.locator(`button[aria-label*="Slayt ${i + 1}"]`).first();
    await dot.click();
    await page.waitForTimeout(400);

    const titleEl = page.locator('h1').first();
    const titleBox = await titleEl.boundingBox();
    const titleMetrics = await titleEl.evaluate((el) => {
      const computed = window.getComputedStyle(el);
      return {
        fontSize: computed.fontSize,
        lineHeight: computed.lineHeight,
        letterSpacing: computed.letterSpacing,
        fontFamily: computed.fontFamily,
        text: el.innerText,
      };
    });

    console.log(`\n--- Slayt ${i + 1} Typography Metrics ---`);
    console.log('Text:\n' + titleMetrics.text);
    console.log(`Font Size: ${titleMetrics.fontSize}, Line Height: ${titleMetrics.lineHeight}, Ratio: ${(parseFloat(titleMetrics.lineHeight) / parseFloat(titleMetrics.fontSize)).toFixed(2)}`);
    console.log(`Bounding Box: width=${titleBox.width}, height=${titleBox.height}`);

    await titleEl.screenshot({ path: path.join(ARTIFACT_DIR, `inspect_slide_${i + 1}_title.png`) });
  }

  await browser.close();
  console.log('\n✅ Completed initial typography measurement.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
