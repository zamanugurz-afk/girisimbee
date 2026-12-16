const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

async function runVerification() {
  console.log('🚀 Starting Comprehensive Platform Verification with Playwright (MS Edge)...');
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 }
  });
  const page = await context.newPage();

  const results = {
    heroFrameFound: false,
    heroFrameBox: null,
    heroNodesCount: 0,
    sidebarModulesCount: 0,
    marketSectionFound: false,
    cockpitSectionFound: false,
    referansSectionFound: false,
    trendSectionFound: false,
    proposalCrmTestSuccess: false,
    ampersandsFoundInHeadings: []
  };

  try {
    // 1. Visit Homepage
    console.log('Navigating to http://localhost:3000 ...');
    await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(2000);

    // Check Hero Card Frame (.group/hero-card)
    const heroCard = await page.$('.group\\/hero-card');
    if (heroCard) {
      results.heroFrameFound = true;
      results.heroFrameBox = await heroCard.boundingBox();
      console.log('✅ Hero Frame (.group/hero-card) found! Dimensions:', results.heroFrameBox);
    } else {
      console.error('❌ Hero Frame (.group/hero-card) NOT found!');
    }

    // Check 8-node orbit
    const nodes = await page.$$('[aria-label="Ekosistem Modülleri"] a');
    results.heroNodesCount = nodes.length;
    console.log(`✅ Orbit nodes count: ${nodes.length}`);

    // Check Hero Sidebar 7 Modules
    const modules = await page.$$('a[href^="#"], a[href^="/market"]');
    // More specifically, check sidebar modules inside hero
    const sidebarButtons = await page.$$('.group\\/hero-card a[href^="#"], .group\\/hero-card a[href*="market"]');
    results.sidebarModulesCount = sidebarButtons.length;
    console.log(`✅ Hero sidebar action buttons count: ${sidebarButtons.length}`);

    // Check 4 Main Sections
    results.marketSectionFound = (await page.$('#market-section')) !== null;
    results.cockpitSectionFound = (await page.$('#cockpit-container')) !== null;
    results.referansSectionFound = (await page.$('#referans-cockpit-container')) !== null;
    results.trendSectionFound = (await page.$('#trend-ideas-section')) !== null;

    console.log('Sections status:', {
      market: results.marketSectionFound,
      cockpit: results.cockpitSectionFound,
      referans: results.referansSectionFound,
      trend: results.trendSectionFound
    });

    // Capture Hero Screenshot
    const artifactsDir = 'C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89';
    await page.screenshot({
      path: path.join(artifactsDir, 'verified_final_hero_frame.png'),
      clip: { x: 0, y: 0, width: 1440, height: 850 }
    });
    console.log('📸 Hero screenshot saved to verified_final_hero_frame.png');

    // Scroll to Benim Referansim
    const referansSec = await page.$('#referans-cockpit-container');
    if (referansSec) {
      await referansSec.scrollIntoViewIfNeeded();
      await page.waitForTimeout(1000);
      await page.screenshot({
        path: path.join(artifactsDir, 'verified_final_referans_section.png')
      });
      console.log('📸 Referans section screenshot saved.');

      // Click Tab 3: Teklif Al ve Karşılaştır (where Proposal CRM view is mounted)
      const tabs = await page.$$('#referans-cockpit-container button');
      for (const t of tabs) {
        const text = await t.innerText();
        if (text.includes('Teklif Al')) {
          console.log('Clicking Teklif Al ve Karşılaştır tab...');
          await t.click();
          await page.waitForTimeout(1500);
          break;
        }
      }

      await page.screenshot({
        path: path.join(artifactsDir, 'verified_final_proposals_cockpit.png')
      });
      console.log('📸 Proposals cockpit screenshot saved.');
    }

    // Check for lingering & in visible text headings
    const headings = await page.$$eval('h1, h2, h3, h4, [role="tab"], .font-display, [class*="badge"]', elements => {
      return elements.map(e => e.innerText).filter(t => t && t.includes(' & '));
    });
    results.ampersandsFoundInHeadings = headings;
    console.log('Lingering & in headings count:', headings.length, headings);

    console.log('\n--- VERIFICATION RESULT ---');
    console.log(JSON.stringify(results, null, 2));

  } catch (err) {
    console.error('Error during verification:', err);
  } finally {
    await browser.close();
  }
}

runVerification();
