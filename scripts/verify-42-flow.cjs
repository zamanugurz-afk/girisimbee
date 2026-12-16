const { chromium } = require('playwright');

async function test42Flow() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });

  await page.goto('http://localhost:3000', { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(1000);

  const animInfo = await page.evaluate(() => {
    const sweepG = document.querySelector('div[aria-label="Ekosistem Modülleri"] svg g.animate-spin');
    const inners = Array.from(document.querySelectorAll('.gc-radar-node-inner'));
    return {
      duration: sweepG ? sweepG.style.animationDuration : null,
      innerCount: inners.length,
      nodeDelays: inners.map(el => el.style.animationDelay)
    };
  });

  console.log('Updated Radar 4.2s Info:', JSON.stringify(animInfo, null, 2));
  await browser.close();
}

test42Flow();
