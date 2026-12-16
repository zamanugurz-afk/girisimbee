const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  const page = await context.newPage();

  console.log('Navigating to http://localhost:3000 ...');
  await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForTimeout(1000);

  // Scroll smoothly down the page to trigger intersection observers
  await page.evaluate(() => window.scrollTo(0, 1200));
  await page.waitForTimeout(1500);

  // 1. Inspect headings
  const headings = [
    { name: 'Girişimbee Market', selector: '#home-market-heading' },
    { name: 'Lokasyon Radarı', selector: '#home-radar-heading' },
    { name: 'Yeni İş Fikirleri', selector: '#home-trend-ideas-heading' },
    { name: 'Benim Referansım', selector: '#home-referans-heading' },
  ];

  console.log('\n--- HEADINGS COMPUTED STYLES ---');
  for (const h of headings) {
    const el = page.locator(h.selector);
    const count = await el.count();
    if (count > 0) {
      const styles = await el.first().evaluate((node) => {
        const computed = window.getComputedStyle(node);
        return {
          text: node.textContent?.trim(),
          fontSize: computed.fontSize,
          fontWeight: computed.fontWeight,
          lineHeight: computed.lineHeight,
          fontFamily: computed.fontFamily.split(',')[0],
          box: node.getBoundingClientRect(),
        };
      });
      console.log(`[${h.name}]: text="${styles.text}", size=${styles.fontSize}, weight=${styles.fontWeight}, line-height=${styles.lineHeight}, font=${styles.fontFamily}`);
    } else {
      console.log(`[${h.name}]: NOT FOUND via selector ${h.selector}`);
    }
  }

  // 2. Inspect containers padding and max-widths
  console.log('\n--- SECTION CONTAINERS ---');
  const sections = [
    { name: 'Market Container', selector: '#market-section > div' },
    { name: 'Cockpit Tabs Container', selector: '#cockpit-container > div' },
    { name: 'Cockpit Radar Section', selector: '#radar-section' },
    { name: 'Trend Ideas Container', selector: '#trend-ideas-section > div' },
    { name: 'Referans Cockpit Container', selector: '#referans-cockpit-container > div' },
    { name: 'Referans Section Container', selector: '#referans-section > div' },
  ];

  for (const s of sections) {
    const el = page.locator(s.selector);
    const count = await el.count();
    if (count > 0) {
      const info = await el.first().evaluate((node) => {
        const computed = window.getComputedStyle(node);
        return {
          maxWidth: computed.maxWidth,
          paddingLeft: computed.paddingLeft,
          paddingRight: computed.paddingRight,
          width: node.getBoundingClientRect().width,
        };
      });
      console.log(`[${s.name}]: maxWidth=${info.maxWidth}, pl=${info.paddingLeft}, pr=${info.paddingRight}, renderedWidth=${info.width}px`);
    } else {
      console.log(`[${s.name}]: NOT FOUND via selector ${s.selector}`);
    }
  }

  // 3. Capture screenshots
  const artifactDir = path.resolve('C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89');
  
  // Lokasyon Radarı screenshot
  const radarHeading = page.locator('#home-radar-heading');
  if (await radarHeading.count() > 0) {
    await radarHeading.scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    const radarHeaderArea = page.locator('#radar-section');
    await radarHeaderArea.screenshot({ path: path.join(artifactDir, 'verified_radar_section_heading.png') });
    console.log('Saved verified_radar_section_heading.png');
  }

  // Benim Referansım screenshot
  const referansHeading = page.locator('#home-referans-heading');
  if (await referansHeading.count() > 0) {
    await referansHeading.scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    const referansHeaderArea = page.locator('#referans-section');
    await referansHeaderArea.screenshot({ path: path.join(artifactDir, 'verified_referans_section_heading.png') });
    console.log('Saved verified_referans_section_heading.png');
  }

  await browser.close();
  console.log('\nVerification completed successfully!');
})();
