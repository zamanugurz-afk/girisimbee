const { chromium } = require('playwright');
const path = require('path');

async function test58Flow() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });

  await page.goto('http://localhost:3000', { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(1000);

  const brainDir = 'c:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89';
  const orbitContainer = page.locator('div[aria-label="Ekosistem Modülleri"]');
  await orbitContainer.scrollIntoViewIfNeeded();

  const animInfo = await page.evaluate(() => {
    const sweepG = document.querySelector('div[aria-label="Ekosistem Modülleri"] svg g.animate-spin');
    const links = Array.from(document.querySelectorAll('div[aria-label="Ekosistem Modülleri"] a'));
    return {
      duration: sweepG ? sweepG.style.animationDuration : null,
      nodes: links.map(a => ({
        label: a.querySelector('span:last-child')?.textContent?.trim(),
        styleLeft: a.style.left,
        styleTop: a.style.top
      }))
    };
  });

  console.log('Updated Radar 5.8s Info:', JSON.stringify(animInfo, null, 2));

  // Capture screenshot of new spacious orbit layout
  await orbitContainer.screenshot({ path: path.join(brainDir, 'verified_spacious_orbit_58s.png') });
  console.log('Captured screenshot verified_spacious_orbit_58s.png');

  await browser.close();
}

test58Flow();
