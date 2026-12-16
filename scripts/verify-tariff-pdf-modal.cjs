const { chromium } = require('playwright');
const path = require('path');

async function verifyTariffPdfModal() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 950 }
  });
  const page = await context.newPage();

  console.log('Navigating to http://localhost:3000/mesleki-ucretler ...');
  await page.goto('http://localhost:3000/mesleki-ucretler', { waitUntil: 'networkidle', timeout: 30000 });

  await page.waitForTimeout(1500);

  // Find the button "Detaylı Tarife Raporu (PDF)"
  const pdfBtn = page.locator('button:has-text("Detaylı Tarife Raporu")');
  console.log('Finding PDF button...');
  await pdfBtn.waitFor({ state: 'visible', timeout: 10000 });
  console.log('PDF button text:', await pdfBtn.textContent());

  // Click the PDF button
  console.log('Clicking PDF button...');
  await pdfBtn.click();
  await page.waitForTimeout(1000);

  // Verify modal is visible
  const modalHeader = page.locator('h3:has-text("2026 Resmi Tarife & Fiyat Raporu")');
  await modalHeader.waitFor({ state: 'visible', timeout: 5000 });
  console.log('Modal header visible:', await modalHeader.textContent());

  const printBtn = page.locator('button:has-text("Yazdır / PDF Olarak Kaydet")');
  console.log('Print/PDF button visible:', await printBtn.isVisible());

  // Take screenshot of the modal
  const screenshotPath = path.resolve('C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89/verified_tariff_pdf_modal.png');
  await page.screenshot({ path: screenshotPath, fullPage: false });
  console.log('Screenshot saved to:', screenshotPath);

  await browser.close();
  console.log('Verification successful!');
}

verifyTariffPdfModal().catch((err) => {
  console.error('Verification failed:', err);
  process.exit(1);
});
