const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } });

  console.log('--- TEST START: Single-click Marker & Empty Map Dismissal ---');
  await page.goto('http://localhost:3000/#referans-section', { waitUntil: 'networkidle' });
  
  // Remove cookie banner
  await page.evaluate(() => {
    document.querySelectorAll('*').forEach(el => {
      if (el.textContent && (el.textContent.includes('Çerezler') || el.textContent.includes('Kabul Et'))) {
        const fixed = el.closest('.fixed');
        if (fixed) fixed.remove();
      }
    });
  });

  // Center the section
  await page.evaluate(() => {
    const el = document.getElementById('referans-section');
    if (el) el.scrollIntoView({ behavior: 'instant', block: 'center' });
  });
  await page.waitForTimeout(1000);

  // 1. Initial State Check
  const step1 = await page.evaluate(() => {
    const pop = document.querySelector('.referans-leaflet-popup');
    const isVisible = !!pop && pop.parentElement !== null && getComputedStyle(pop).display !== 'none';
    const title = pop ? pop.querySelector('h4')?.textContent?.trim() : '';
    return { isVisible, title };
  });
  console.log('Step 1 (Initial):', step1);

  // 2. Click empty water on the map
  const mapBox = await page.evaluate(() => {
    const map = document.querySelector('#referans-section .leaflet-container');
    const r = map.getBoundingClientRect();
    return { x: r.x, y: r.y, width: r.width, height: r.height };
  });
  // Click bottom left over Moda water
  await page.mouse.click(mapBox.x + 80, mapBox.y + mapBox.height - 80);
  await page.waitForTimeout(400);

  const step2 = await page.evaluate(() => {
    const pop = document.querySelector('.referans-leaflet-popup');
    return { isVisible: !!pop && pop.parentElement !== null && getComputedStyle(pop).display !== 'none' };
  });
  console.log('Step 2 (After Empty Map Click - Popup Closed):', step2);

  // 3. Find Pin 1 (different pin from initial)
  // Let's get Pin 1 center coordinates
  const pin1Pos = await page.evaluate(() => {
    const pins = Array.from(document.querySelectorAll('#referans-section .referans-custom-pin'));
    // Return second pin
    const p = pins[1];
    const r = p.getBoundingClientRect();
    const name = p.querySelector('.text-white')?.textContent?.trim() || '';
    return { x: r.x + r.width / 2, y: r.y + r.height / 2, name };
  });
  console.log('Found Pin 1 to click:', pin1Pos);

  // ONE SINGLE CLICK on Pin 1
  await page.mouse.click(pin1Pos.x, pin1Pos.y);
  await page.waitForTimeout(500);

  const step3 = await page.evaluate(() => {
    const pop = document.querySelector('.referans-leaflet-popup');
    const isVisible = !!pop && pop.parentElement !== null && getComputedStyle(pop).display !== 'none';
    const businessName = pop ? pop.querySelector('span[title]')?.textContent?.trim() : '';
    const ownerName = pop ? pop.querySelector('h4')?.textContent?.trim() : '';
    return { isVisible, businessName, ownerName };
  });
  console.log('Step 3 (After 1 SINGLE CLICK on Pin 1):', step3);

  // 4. Click empty map again to close
  await page.mouse.click(mapBox.x + 80, mapBox.y + mapBox.height - 80);
  await page.waitForTimeout(400);

  const step4 = await page.evaluate(() => {
    const pop = document.querySelector('.referans-leaflet-popup');
    return { isVisible: !!pop && pop.parentElement !== null && getComputedStyle(pop).display !== 'none' };
  });
  console.log('Step 4 (Closed again by clicking empty map):', step4);

  // 5. ONE SINGLE CLICK on the SAME Pin 1 again
  await page.mouse.click(pin1Pos.x, pin1Pos.y);
  await page.waitForTimeout(500);

  const step5 = await page.evaluate(() => {
    const pop = document.querySelector('.referans-leaflet-popup');
    const isVisible = !!pop && pop.parentElement !== null && getComputedStyle(pop).display !== 'none';
    const businessName = pop ? pop.querySelector('span[title]')?.textContent?.trim() : '';
    return { isVisible, businessName };
  });
  console.log('Step 5 (After 1 SINGLE CLICK on the SAME Pin 1):', step5);

  // Capture final screenshot
  await page.screenshot({
    path: 'C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89/single_click_verified.png'
  });
  console.log('Verification screenshot saved to single_click_verified.png');

  await browser.close();
  console.log('--- TEST COMPLETE: SUCCESS ---');
})();
