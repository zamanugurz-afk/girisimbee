const { chromium } = require('playwright');
const path = require('path');

async function testDashboardIslerim() {
  console.log('Testing /dashboard/islerim (Proposal CRM)...');
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    extraHTTPHeaders: {
      'x-test-session': '1'
    }
  });
  await context.addCookies([
    { name: 'girisimbee_demo_auth', value: '1', domain: 'localhost', path: '/' },
    { name: 'gb_preview', value: '1', domain: 'localhost', path: '/' }
  ]);
  const page = await context.newPage();

  try {
    await page.goto('http://localhost:3000/dashboard/islerim', { waitUntil: 'networkidle', timeout: 30000 });
    console.log('Final page URL:', page.url());
    console.log('Final page title:', await page.title());
    const content = await page.content();
    console.log('Content preview:', content.slice(0, 500));

    const artifactsDir = 'C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89';
    await page.screenshot({
      path: path.join(artifactsDir, 'verified_dashboard_islerim_initial.png')
    });
    console.log('📸 Initial screenshot saved to verified_dashboard_islerim_initial.png');

    // Find "Hızlı Teklif Ver" button
    const quickOfferBtn = await page.$('button:has-text("Hızlı Teklif Ver")');
    if (quickOfferBtn) {
      console.log('Clicking "Hızlı Teklif Ver"...');
      await quickOfferBtn.click();
      await page.waitForTimeout(800);

      // Verify modal
      const modal = await page.$('text=Resmi Teklif Formu');
      console.log('Modal opened:', modal !== null);

      // Submit
      const submitBtn = await page.$('button:has-text("Teklifi Resmi Olarak İlet")');
      if (submitBtn) {
        console.log('Submitting quote...');
        await submitBtn.click();
        await page.waitForTimeout(1500);

        // Verify that it moved to "Verilen Teklifler"
        const quotedTabActive = await page.$('button[role="tab"][aria-selected="true"], button.active, text=Verdiğiniz Resmi Teklif');
        console.log('Found quote state:', quotedTabActive !== null);

        await page.screenshot({
          path: path.join(artifactsDir, 'verified_dashboard_islerim_after_submit.png')
        });
        console.log('📸 After submit screenshot saved to verified_dashboard_islerim_after_submit.png');
      }
    } else {
      console.log('No "Hızlı Teklif Ver" button, checking items...');
    }

    // Check for lingering ampersands on /dashboard/islerim
    const ampersands = await page.$$eval('body *', elems => {
      return elems
        .map(e => e.innerText)
        .filter(t => t && t.includes(' & ') && !t.includes('&&'))
        .slice(0, 10);
    });
    console.log('Any lingering ampersands on /dashboard/islerim:', ampersands);

  } catch (err) {
    console.error('Error on /dashboard/islerim:', err);
  } finally {
    await browser.close();
  }
}

testDashboardIslerim();
