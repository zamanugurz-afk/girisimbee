const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const EVIDENCE_DIR = 'C:\\Users\\ugurz\\.gemini\\antigravity\\brain\\5b7b8069-729e-408c-8c11-b14920753e89\\trend_evidence';
if (!fs.existsSync(EVIDENCE_DIR)) {
  fs.mkdirSync(EVIDENCE_DIR, { recursive: true });
}

async function verifyCandidateGate() {
  console.log('🚀 Starting Candidate Contact Request Company Gate Verification (Updated Flow)...\n');
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1400, height: 900 } });
  const page = await context.newPage();

  try {
    // 1. Visit candidate listing
    const candidateUrl = 'http://localhost:3000/ilan/senior-cloud-devops-muhendisi-aws-kubernetes-terra-31';
    console.log(`1. Navigating to ${candidateUrl} ...`);
    await page.goto(candidateUrl, { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(1000);

    // Accept cookies if banner visible
    const acceptCookies = page.locator('button:has-text("Kabul Et")');
    if (await acceptCookies.isVisible().catch(() => false)) {
      await acceptCookies.click();
      await page.waitForTimeout(500);
    }

    // 2. Verify that there is NO "Şirket Profili Gereklidir" info box beforehand!
    console.log('2. Verifying absence of preliminary warning box...');
    const preliminaryWarning = await page.locator('text=Şirket Profili Gereklidir').isVisible().catch(() => false);
    console.log(`Preliminary warning box visible (should be false): ${preliminaryWarning}`);

    // 3. Verify clean "İLETİŞİM TALEBİ GÖNDER" button
    console.log('3. Checking "İLETİŞİM TALEBİ GÖNDER" button...');
    const contactBtn = page.locator('button:has-text("İLETİŞİM TALEBİ GÖNDER"), button:has-text("İletişim Talebi Gönder")').first();
    const contactBtnVisible = await contactBtn.isVisible().catch(() => false);
    console.log(`"İLETİŞİM TALEBİ GÖNDER" button visible: ${contactBtnVisible}`);

    // Take screenshot of clean sidebar with button
    const cleanSidebarPath = path.join(EVIDENCE_DIR, 'candidate-detail-clean-sidebar.png');
    await page.screenshot({ path: cleanSidebarPath });
    console.log(`📸 Saved clean sidebar screenshot: ${cleanSidebarPath}`);

    // 4. Click "İLETİŞİM TALEBİ GÖNDER"
    console.log('4. Clicking "İLETİŞİM TALEBİ GÖNDER" button...');
    await contactBtn.click();
    await page.waitForTimeout(800);

    // 5. Verify CompanyRequiredDialog opened (2nd image match)
    console.log('5. Verifying CompanyRequiredDialog opened on click...');
    const dialogTitle = await page.locator('[role="dialog"]:has-text("İş / Şirket Profili Gereklidir")').isVisible().catch(() => false);
    console.log(`Dialog visible: ${dialogTitle}`);

    const ruleBadge = await page.locator('text=Aday Gizliliği & Güvenlik Kuralı').isVisible().catch(() => false);
    console.log(`Rule badge visible: ${ruleBadge}`);

    const guestNotice = await page.locator('text=Giriş Yapılması Gerekiyor').isVisible().catch(() => false);
    console.log(`Guest notice visible: ${guestNotice}`);

    const loginBtn = await page.locator('[role="dialog"] button:has-text("Giriş Yap")').isVisible().catch(() => false);
    const corpRegBtn = await page.locator('[role="dialog"] button:has-text("Kurumsal Hesap Aç")').isVisible().catch(() => false);
    console.log(`Action buttons visible: Login=${loginBtn}, CorpReg=${corpRegBtn}`);

    // Take screenshot of dialog matching 2nd user image
    const dialogScreenshot = path.join(EVIDENCE_DIR, 'candidate-dialog-on-click.png');
    await page.screenshot({ path: dialogScreenshot });
    console.log(`📸 Saved dialog on-click screenshot: ${dialogScreenshot}`);

    console.log('\n--- VERIFICATION COMPLETED ---');
    if (!preliminaryWarning && contactBtnVisible && dialogTitle && ruleBadge && guestNotice) {
      console.log('🎉 PERFECT! Clean button -> opens 2nd image dialog on click.');
    } else {
      console.log('⚠️ Verification flags mismatch, review output.');
    }

  } catch (err) {
    console.error('❌ Error during verification:', err);
  } finally {
    await browser.close();
  }
}

verifyCandidateGate();
