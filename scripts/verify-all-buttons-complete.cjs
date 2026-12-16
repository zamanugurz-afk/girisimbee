const { chromium } = require('playwright');
const path = require('path');

const ARTIFACT_DIR = 'C:\\Users\\ugurz\\.gemini\\antigravity\\brain\\5b7b8069-729e-408c-8c11-b14920753e89';

async function verifyAll() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1400, height: 1100 } });

  const errors = [];
  page.on('pageerror', err => errors.push(err.message));

  console.log('--- Loading Homepage ---');
  await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);

  // Reject cookies if banner is up
  try {
    const rejectBtn = await page.$('button:has-text("Reddet")');
    if (rejectBtn) await rejectBtn.click();
  } catch (e) {}

  // 1. TEST ASSISTANT TAB
  console.log('\n--- 1. Testing İş Kurma Asistanı ---');
  const assistantTab = await page.$('button:has-text("İş Kurma Asistanı")');
  await assistantTab.click();
  await page.waitForTimeout(1000);

  const assistantParent = await page.$('#assistant-section .rounded-3xl');
  const asstBox = await assistantParent.boundingBox();
  console.log('Assistant container dimensions:', asstBox.width, 'x', asstBox.height);

  const asstCardShot = path.join(ARTIFACT_DIR, 'verified_asst_cockpit_card.png');
  await assistantParent.screenshot({ path: asstCardShot });
  console.log('Saved assistant cockpit card screenshot:', asstCardShot);

  const asstPdfBtn = await page.$('button:has-text("Detaylı Fizibilite PDF İndir")');
  const asstUstaBtn = await page.$('a:has-text("Pazarda Ekipman & Usta Bul")');
  console.log('asstPdfBtn visible:', await asstPdfBtn?.isVisible());
  console.log('asstUstaBtn visible:', await asstUstaBtn?.isVisible());

  // Click asstPdfBtn
  await asstPdfBtn.click();
  await page.waitForTimeout(1000);

  const asstDocDownloadBtn = await page.$('button:has-text("Raporu İndir (.doc)")');
  const asstPrintBtn = await page.$('button:has-text("Yazdır / PDF Kaydet")');
  console.log('Modal asstDocDownloadBtn visible:', await asstDocDownloadBtn?.isVisible());
  console.log('Modal asstPrintBtn visible:', await asstPrintBtn?.isVisible());

  const shot1 = path.join(ARTIFACT_DIR, 'verified_asst_modal.png');
  await page.screenshot({ path: shot1 });
  console.log('Saved:', shot1);

  // Close modal
  const closeAsstModal = await page.$('button:has(.lucide-x)');
  if (closeAsstModal) await closeAsstModal.click();
  await page.waitForTimeout(500);

  // 2. TEST LEGAL TAB
  console.log('\n--- 2. Testing Resmi Başvuru ---');
  const legalTab = await page.$('button:has-text("Resmi Başvuru")');
  await legalTab.click();
  await page.waitForTimeout(1000);

  const legalParent = await page.$('#legal-section .rounded-3xl');
  const legalBox = await legalParent.boundingBox();
  console.log('Legal container dimensions:', legalBox.width, 'x', legalBox.height);

  const legalCardShot = path.join(ARTIFACT_DIR, 'verified_legal_cockpit_card.png');
  await legalParent.screenshot({ path: legalCardShot });
  console.log('Saved legal cockpit card screenshot:', legalCardShot);

  const legalPdfBtn = await page.$('button:has-text("Yol Haritasını PDF İndir")');
  const legalDocBtn = await page.$('button:has-text("Hazır Sözleşme Paketini Al")');
  console.log('legalPdfBtn visible:', await legalPdfBtn?.isVisible());
  console.log('legalDocBtn visible:', await legalDocBtn?.isVisible());

  // Click legalPdfBtn
  await legalPdfBtn.click();
  await page.waitForTimeout(800);
  const legalRoadmapDocBtn = await page.$('button:has-text("Raporu İndir (.doc)")');
  const legalRoadmapPrintBtn = await page.$('button:has-text("Raporu Yazdır / PDF İndir")');
  console.log('Roadmap Modal Doc Download visible:', await legalRoadmapDocBtn?.isVisible());
  console.log('Roadmap Modal Print visible:', await legalRoadmapPrintBtn?.isVisible());

  const shot3 = path.join(ARTIFACT_DIR, 'verified_legal_roadmap_modal.png');
  await page.screenshot({ path: shot3 });
  console.log('Saved:', shot3);

  const closeLegalModal = await page.$('button:has-text("Kapat"), button:has(.lucide-x)');
  if (closeLegalModal) await closeLegalModal.click();
  await page.waitForTimeout(500);

  // Click legalDocBtn
  await legalDocBtn.click();
  await page.waitForTimeout(800);
  const legalContractCopyBtn = await page.$('button:has-text("Metni Kopyala")');
  const legalContractDocBtn = await page.$('button:has-text("Taslağı İndir (.doc)")');
  console.log('Contract Modal Copy visible:', await legalContractCopyBtn?.isVisible());
  console.log('Contract Modal Doc Download visible:', await legalContractDocBtn?.isVisible());

  const shot4 = path.join(ARTIFACT_DIR, 'verified_legal_contract_modal.png');
  await page.screenshot({ path: shot4 });
  console.log('Saved:', shot4);

  console.log('\n--- BROWSER ERRORS ---');
  console.log(errors.length === 0 ? '✓ ZERO ERRORS!' : errors);

  await browser.close();
}

verifyAll().catch(console.error);
