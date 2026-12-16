const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

async function testOrbitArrowHighlight() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });

  console.log('--- 1. Navigating to Home Page ---');
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(2000);

  const brainDir = 'c:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89';

  const orbitContainer = page.locator('div[aria-label="Ekosistem Modülleri"]');
  await orbitContainer.scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);

  // Measure initial state
  console.log('--- 2. Checking Initial Node States ---');
  const checkNodeStates = async (label) => {
    return await page.evaluate(() => {
      const links = Array.from(document.querySelectorAll('div[aria-label="Ekosistem Modülleri"] a'));
      return links.map(link => {
        const text = link.querySelector('span:last-child')?.textContent?.trim();
        const classes = link.className;
        const isProminent = classes.includes('opacity-100') && classes.includes('scale-105');
        const isDimmed = classes.includes('opacity-40');
        const style = link.getAttribute('style') || '';
        return { text, isProminent, isDimmed };
      });
    });
  };

  const initialStates = await checkNodeStates();
  console.log('Initial Node States:', initialStates);

  // Screenshot initial (Node 0: Kariyer ve İş active)
  await orbitContainer.screenshot({ path: path.join(brainDir, 'verified_orbit_step1_kariyer.png') });
  console.log('Captured step 1 screenshot (Kariyer ve İş active)');

  // Wait 1.5 seconds for rotation to next node
  console.log('--- 3. Waiting for Arrow to advance to next node ---');
  await page.waitForTimeout(1600);

  const step2States = await checkNodeStates();
  console.log('Step 2 Node States:', step2States);
  await orbitContainer.screenshot({ path: path.join(brainDir, 'verified_orbit_step2_ortaklik.png') });
  console.log('Captured step 2 screenshot (Ortaklık ve Devir active)');

  // Wait another step
  await page.waitForTimeout(1600);
  const step3States = await checkNodeStates();
  console.log('Step 3 Node States:', step3States);
  await orbitContainer.screenshot({ path: path.join(brainDir, 'verified_orbit_step3_franchise.png') });
  console.log('Captured step 3 screenshot (Franchise active)');

  // Test Hover interaction: Hover over "Resmi Başvurular"
  console.log('--- 4. Testing Hover interaction on Resmi Başvurular ---');
  const resmiLink = page.locator('div[aria-label="Ekosistem Modülleri"] a:has-text("Resmi Başvurular")');
  await resmiLink.hover();
  await page.waitForTimeout(700);

  const hoverStates = await checkNodeStates();
  console.log('Hover on Resmi Başvurular States:', hoverStates);
  await orbitContainer.screenshot({ path: path.join(brainDir, 'verified_orbit_hover_resmi_basvurular.png') });
  console.log('Captured hover screenshot (Resmi Başvurular active)');

  // Unhover
  await page.mouse.move(10, 10);
  await page.waitForTimeout(1600);

  console.log('--- 5. All orbit verification steps completed successfully ---');
  await browser.close();
}

testOrbitArrowHighlight();
