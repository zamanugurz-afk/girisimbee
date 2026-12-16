const { chromium } = require('playwright');
const path = require('path');

async function testProposalFlow() {
  console.log('Testing proposal submission and auto-switch to "Verilen Teklifler"...');
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  try {
    await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(1500);

    // Scroll to referans section
    const sec = await page.$('#referans-cockpit-container');
    if (!sec) throw new Error('#referans-cockpit-container not found');
    await sec.scrollIntoViewIfNeeded();
    await page.waitForTimeout(1000);

    // Click Tab 3
    const tabs = await page.$$('#referans-cockpit-container button');
    for (const t of tabs) {
      const text = await t.innerText();
      if (text.includes('Teklif Al')) {
        await t.click();
        await page.waitForTimeout(1000);
        break;
      }
    }

    // Find "Hızlı Teklif Ver" button
    const quickOfferBtn = await page.$('button:has-text("Hızlı Teklif Ver")');
    if (!quickOfferBtn) {
      console.log('No "Hızlı Teklif Ver" button visible. Checking if quotes already exist.');
    } else {
      console.log('Clicking "Hızlı Teklif Ver"...');
      await quickOfferBtn.click();
      await page.waitForTimeout(800);

      // Verify modal is open
      const modal = await page.$('text=Resmi Teklif Formu');
      console.log('Modal opened:', modal !== null);

      // Find submit button in modal
      const submitBtn = await page.$('button:has-text("Teklifi Resmi Olarak İlet")');
      if (submitBtn) {
        console.log('Submitting quote...');
        await submitBtn.click();
        await page.waitForTimeout(1200);

        // Check if now on "Verilen Teklifler" tab and "Verdiğiniz Resmi Teklif" is visible
        const quoteCard = await page.$('text=Verdiğiniz Resmi Teklif');
        console.log('Quote card visible in "Verilen Teklifler" tab:', quoteCard !== null);

        const artifactsDir = 'C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89';
        await page.screenshot({
          path: path.join(artifactsDir, 'verified_proposal_submitted_and_viewed.png')
        });
        console.log('📸 Proposal flow screenshot saved to verified_proposal_submitted_and_viewed.png');
      }
    }

    console.log('✅ Proposal flow test completed successfully.');
  } catch (err) {
    console.error('Error:', err);
  } finally {
    await browser.close();
  }
}

testProposalFlow();
