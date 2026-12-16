const { chromium } = require('playwright');
const path = require('path');

async function verifyDynamicProposalButton() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 950 }
  });
  const page = await context.newPage();

  console.log('1. Navigating to http://localhost:3000/mesleki-ucretler ...');
  await page.goto('http://localhost:3000/mesleki-ucretler', { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(1500);

  // Tab 2 (Ortalama Mesleki Ücretler) should be active initially
  // Select Avukat (already default or click it)
  // Change district to Maltepe in Tab 2
  console.log('Selecting district Maltepe in Tariffs tab...');
  const districtSelect = page.locator('select').nth(1);
  await districtSelect.selectOption('Maltepe');
  await page.waitForTimeout(500);

  // Click bridge button: "Bu Hesaplama İçin Teklif İste →"
  const bridgeBtn = page.locator('button:has-text("Bu Hesaplama İçin Teklif İste")');
  console.log('Clicking bridge button in Tariffs tab...');
  await bridgeBtn.click();
  await page.waitForTimeout(1000);

  // Now we are in Tab 3 (Teklif Al & Karşılaştır)
  // Verify submit button text in Tab 3
  const submitBtn = page.locator('button[type="submit"]');
  const btnTextMaltepe = (await submitBtn.textContent()).trim();
  console.log('A) Submit button text for Maltepe + Avukat:', btnTextMaltepe);

  if (!btnTextMaltepe.includes("Maltepe'deki Tüm Avukatlardan Teklif İste")) {
    throw new Error(`Expected button text to include "Maltepe'deki Tüm Avukatlardan Teklif İste", but got "${btnTextMaltepe}"`);
  }

  // Take screenshot of Maltepe + Avukat
  const maltepeShot = path.resolve('C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89/verified_maltepe_lawyers_button.png');
  await page.screenshot({ path: maltepeShot, fullPage: false });
  console.log('Saved Maltepe screenshot to:', maltepeShot);

  // Scenario B: Switch district to "Tüm İstanbul"
  console.log('Selecting "Tüm İstanbul" in district dropdown...');
  const proposalDistrictSelect = page.locator('#teklif-al-section select').nth(1);
  await proposalDistrictSelect.selectOption('Tüm İstanbul');
  await page.waitForTimeout(800);

  const btnTextTumIstanbul = (await submitBtn.textContent()).trim();
  console.log('B) Submit button text for Tüm İstanbul + Avukat:', btnTextTumIstanbul);

  if (!btnTextTumIstanbul.includes('İstanbul Genelindeki Tüm Avukatlardan Teklif İste')) {
    throw new Error(`Expected button text to include "İstanbul Genelindeki Tüm Avukatlardan Teklif İste", but got "${btnTextTumIstanbul}"`);
  }

  const tumIstanbulShot = path.resolve('C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89/verified_tum_istanbul_lawyers_button.png');
  await page.screenshot({ path: tumIstanbulShot, fullPage: false });
  console.log('Saved Tüm İstanbul screenshot to:', tumIstanbulShot);

  // Scenario C: Switch to Kadıköy and Tesisatçı
  console.log('Selecting Kadıköy and searching Tesisatçı...');
  await proposalDistrictSelect.selectOption('Kadıköy');
  await page.waitForTimeout(500);

  const searchInput = page.locator('#teklif-al-section input[placeholder*="Meslek veya usta ara"]');
  await searchInput.fill('Tesisat');
  await page.waitForTimeout(500);

  const tesisatBtn = page.locator('#teklif-al-section button:has-text("Tesisatçı")').first();
  await tesisatBtn.click();
  await page.waitForTimeout(800);

  const btnTextKadikoyTesisat = (await submitBtn.textContent()).trim();
  console.log('C) Submit button text for Kadıköy + Tesisatçı:', btnTextKadikoyTesisat);

  if (!btnTextKadikoyTesisat.includes("Kadıköy'deki Tüm Tesisatçılardan Teklif İste")) {
    throw new Error(`Expected button text to include "Kadıköy'deki Tüm Tesisatçılardan Teklif İste", but got "${btnTextKadikoyTesisat}"`);
  }

  const kadikoyTesisatShot = path.resolve('C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89/verified_kadikoy_plumbers_button.png');
  await page.screenshot({ path: kadikoyTesisatShot, fullPage: false });
  console.log('Saved Kadıköy Tesisatçı screenshot to:', kadikoyTesisatShot);

  await browser.close();
  console.log('All dynamic proposal button verifications succeeded perfectly!');
}

verifyDynamicProposalButton().catch((err) => {
  console.error('Verification failed:', err);
  process.exit(1);
});
