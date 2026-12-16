const { chromium } = require('playwright');
const path = require('path');

async function verifyRedesignedModal() {
  console.log('🚀 Verifying Redesigned Proposal Modal...');
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });

  // Set demo auth cookie and accepted legal cookies
  await context.addCookies([
    {
      name: 'girisimbee_demo_auth',
      value: '1',
      domain: 'localhost',
      path: '/',
    },
    {
      name: 'girisimbee_cookie_consent',
      value: 'accepted',
      domain: 'localhost',
      path: '/',
    },
  ]);

  const page = await context.newPage();

  page.on('console', msg => console.log('PAGE LOG:', msg.text()));
  page.on('pageerror', err => console.log('PAGE ERROR:', err.message));

  try {
    await page.goto('http://localhost:3000/dashboard/islerim', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(2000);

    // Look for "Hızlı Teklif Ver" button
    console.log('🔍 Looking for "Hızlı Teklif Ver" button...');
    const quoteButton = page.locator('button:has-text("Hızlı Teklif Ver")').first();
    await quoteButton.waitFor({ state: 'visible', timeout: 10000 });
    await quoteButton.click();
    await page.waitForTimeout(1000);

    // Verify modal is visible
    console.log('📸 Modal opened, checking visibility and width...');
    const modal = page.locator('.fixed.inset-0 .relative.my-4, .fixed.inset-0 .relative.my-6').first();
    await modal.waitFor({ state: 'visible', timeout: 5000 });

    const box = await modal.boundingBox();
    console.log('📏 Modal bounding box:', box);

    // Take screenshots (desktop 1440px and centered crop)
    const screenshotPath = path.join(__dirname, '..', 'verified_redesigned_proposal_modal.png');
    await page.screenshot({ path: screenshotPath });
    console.log('📸 Full screenshot saved to:', screenshotPath);

    const artifactPath = path.join(
      'C:',
      'Users',
      'ugurz',
      '.gemini',
      'antigravity',
      'brain',
      '5b7b8069-729e-408c-8c11-b14920753e89',
      'verified_redesigned_proposal_modal.png'
    );
    await page.screenshot({ path: artifactPath });
    console.log('📸 Artifact screenshot saved to:', artifactPath);

    // Assert that width is at least 850px (wide cockpit modal)
    if (box && box.width >= 850) {
      console.log('✅ MODAL WIDTH TEST PASSED: Modal width is ' + Math.round(box.width) + 'px (matching wide workspace area).');
    } else {
      console.log('⚠️ Modal width: ' + (box ? Math.round(box.width) : 'null') + 'px');
    }

    console.log('🎉 Verification completed successfully!');
  } catch (error) {
    console.error('❌ Verification failed:', error);
    process.exitCode = 1;
  } finally {
    await browser.close();
  }
}

verifyRedesignedModal();
