const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

(async () => {
  console.log('--- STARTING PLAYWRIGHT VERIFICATION FOR SANITIZED UI ---');
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  const page = await context.newPage();

  const artifactDir = path.resolve('C:/Users/ugurz/.gemini/antigravity/brain/d4e2842a-8184-474a-96e2-b38ecfd6ee7c');

  try {
    // 1. Visit /zamansigorta
    console.log('Navigating to http://localhost:3000/zamansigorta ...');
    await page.goto('http://localhost:3000/zamansigorta', { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(1000);

    // 2. Click on the car to open Kasko quote modal
    console.log('Opening Car modal (Kasko)...');
    const carZone = page.locator('div[title*="Kasko"], div[title*="Trafik"]').first();
    if (await carZone.count() > 0) {
      await carZone.click();
    } else {
      // Click via svg click zone
      await page.click('body', { position: { x: 380, y: 350 } });
    }
    await page.waitForTimeout(800);

    // Verify modal is open
    const modal = page.locator('#zaman-modern-quote-modal');
    if (await modal.count() > 0 && await modal.isVisible()) {
      console.log('Quote modal is visible!');
      const modalText = await modal.innerText();
      
      const forbidden = ['ücretsiz', 'ucretsiz', 'hediye', 'bedava', 'şartsız', 'sartsiz', 'kesintisiz iade', '%100 iade', 'milyonluk', 'SEDDK Onaylı', 'SBM Onayı', 'SBM Tescili', 'Sıfır Ek Ücret', 'Net Acente İndirimi'];
      let foundForbidden = [];
      forbidden.forEach(word => {
        if (modalText.toLowerCase().includes(word.toLowerCase())) {
          foundForbidden.push(word);
        }
      });
      console.log('Forbidden words in modal text:', foundForbidden);

      // Screenshot of modal
      await page.screenshot({ path: path.join(artifactDir, 'audit_sanitized_kasko_modal.png') });
      console.log('Saved audit_sanitized_kasko_modal.png');

      // Click on Zorunlu Trafik tab
      console.log('Switching to Zorunlu Trafik tab...');
      const trafikTab = modal.locator('button').filter({ hasText: 'Zorunlu Trafik' });
      if (await trafikTab.count() > 0) {
        await trafikTab.click();
        await page.waitForTimeout(500);
        await page.screenshot({ path: path.join(artifactDir, 'audit_sanitized_trafik_modal.png') });
        console.log('Saved audit_sanitized_trafik_modal.png');
      }

      // Close modal
      const closeBtn = modal.locator('button[aria-label="Kapat"]');
      await closeBtn.click();
      await page.waitForTimeout(500);
    } else {
      console.log('Modal did not open via click, checking direct slug page');
    }

    // 3. Test elderly couple modal (BES / TSS / ÖSS)
    console.log('Opening Elderly modal...');
    const elderlyZone = page.locator('div[title*="Yaşlı"], div[title*="Emeklilik"]').first();
    if (await elderlyZone.count() > 0) {
      await elderlyZone.click();
      await page.waitForTimeout(800);
      await page.screenshot({ path: path.join(artifactDir, 'audit_sanitized_elderly_modal.png') });
      console.log('Saved audit_sanitized_elderly_modal.png');
      const closeBtn = page.locator('#zaman-modern-quote-modal button[aria-label="Kapat"]');
      if (await closeBtn.count() > 0) await closeBtn.click();
      await page.waitForTimeout(500);
    }

    // 4. Test slug page /zamansigorta/kasko
    console.log('Navigating to /zamansigorta/kasko...');
    await page.goto('http://localhost:3000/zamansigorta/kasko', { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(1000);
    const slugText = await page.innerText('body');
    const slugForbidden = ['ücretsiz', 'ucretsiz', 'hediye', 'bedava', 'şartsız', 'sartsiz', 'kesintisiz iade', '%100 iade', 'milyonluk', 'SEDDK Onaylı', 'SBM Onayı', 'SBM Tescili', 'Sıfır Ek Ücret', 'Net Acente İndirimi'];
    let foundInSlug = [];
    slugForbidden.forEach(w => {
      if (slugText.toLowerCase().includes(w.toLowerCase())) foundInSlug.push(w);
    });
    console.log('Forbidden words in /zamansigorta/kasko:', foundInSlug);
    await page.screenshot({ path: path.join(artifactDir, 'audit_sanitized_slug_kasko.png') });
    console.log('Saved audit_sanitized_slug_kasko.png');

    // 5. Test slug page /zamansigorta/seyahat
    console.log('Navigating to /zamansigorta/seyahat...');
    await page.goto('http://localhost:3000/zamansigorta/seyahat', { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(1000);
    await page.screenshot({ path: path.join(artifactDir, 'audit_sanitized_slug_seyahat.png') });
    console.log('Saved audit_sanitized_slug_seyahat.png');

    console.log('--- ALL PLAYWRIGHT CHECKS COMPLETED SUCCESSFULLY ---');
  } catch (err) {
    console.error('Error during verification:', err);
  } finally {
    await browser.close();
  }
})();
