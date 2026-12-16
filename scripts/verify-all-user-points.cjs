const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

async function runComprehensiveAudit() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });

  console.log('--- 1. Navigating to Home Page ---');
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(2000);

  const brainDir = 'c:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89';

  // --- POINT 1 & 2: HERO FRAME, 8-NODE ORBIT, BENTO CARDS ---
  console.log('--- Checking Hero Frame & Bento Cards ---');
  const heroCardEl = page.locator('.group\\/hero-card');
  await heroCardEl.scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);

  const heroMetrics = await page.evaluate(() => {
    const heroCard = document.querySelector('.group\\/hero-card');
    const bentoContainer = heroCard?.closest('.relative')?.nextElementSibling;
    const bentoCards = document.querySelectorAll('.grid-cols-1.sm\\:grid-cols-2.lg\\:grid-cols-4 > div');

    const heroRect = heroCard ? heroCard.getBoundingClientRect() : null;
    const bentoFirst = bentoCards[0] ? bentoCards[0].getBoundingClientRect() : null;
    const bentoLast = bentoCards[bentoCards.length - 1] ? bentoCards[bentoCards.length - 1].getBoundingClientRect() : null;

    // Orbit node labels
    const nodeLabels = Array.from(document.querySelectorAll('.group\\/hero-card .group\\/node span, .group\\/hero-card .group span.text-\\[10\\.5px\\]'))
      .map(el => el.textContent.trim())
      .filter(t => t.length > 0);

    return {
      heroCard: heroRect ? { x: Math.round(heroRect.x), width: Math.round(heroRect.width), right: Math.round(heroRect.x + heroRect.width) } : null,
      bentoSpan: (bentoFirst && bentoLast) ? {
        left: Math.round(bentoFirst.x),
        right: Math.round(bentoLast.x + bentoLast.width),
        totalWidth: Math.round((bentoLast.x + bentoLast.width) - bentoFirst.x)
      } : null,
      orbitNodeLabels: nodeLabels,
    };
  });
  console.log('Hero & Bento Metrics:', JSON.stringify(heroMetrics, null, 2));

  // Screenshot of Hero Card
  await heroCardEl.screenshot({ path: path.join(brainDir, 'verified_point1_hero_card.png') });
  console.log('Captured Hero Card screenshot.');

  // Screenshot of Orbit Visual
  const orbitSvg = page.locator('.group\\/hero-card svg[viewBox="0 0 300 300"]');
  if (await orbitSvg.count() > 0) {
    await orbitSvg.first().screenshot({ path: path.join(brainDir, 'verified_point2_orbit_visual.png') });
    console.log('Captured Orbit Visual screenshot.');
  }

  // --- POINT 3: AMPERSAND AUDIT ---
  console.log('--- Checking Ampersands across page text ---');
  const ampersands = await page.evaluate(() => {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const violations = [];
    let node;
    while ((node = walker.nextNode())) {
      const text = node.textContent;
      if (/\s&\s/.test(text) || /Mimarlık\s*&/i.test(text) || /Hibe\s*&/i.test(text)) {
        const parent = node.parentElement;
        if (parent && parent.tagName !== 'SCRIPT' && parent.tagName !== 'STYLE') {
          violations.push({ text: text.trim(), tag: parent.tagName, class: parent.className });
        }
      }
    }
    return violations;
  });
  console.log(`Ampersand Violations on Home Page: ${ampersands.length}`);

  // --- POINT 4: COCKPIT PERFECT ALIGNMENT ---
  console.log('--- Checking Cockpit Alignment for All 4 Tabs ---');
  await page.locator('#cockpit-container').scrollIntoViewIfNeeded();
  await page.waitForTimeout(1000);

  const tabs = [
    { name: 'radar', selector: 'button:has-text("Lokasyon Radarı")', sectionId: '#radar-section' },
    { name: 'assistant', selector: 'button:has-text("İş Kurma Asistanı")', sectionId: '#assistant-section' },
    { name: 'legal', selector: 'button:has-text("Resmi Başvuru")', sectionId: '#legal-section' },
    { name: 'grants', selector: 'button:has-text("Hibe ve Teşvik")', sectionId: '#grants-section' }
  ];

  const alignmentResults = [];

  for (const t of tabs) {
    await page.locator(t.selector).first().click();
    await page.waitForTimeout(600);

    const m = await page.evaluate((secId) => {
      const tabBarPill = document.querySelector('#cockpit-container > div:first-child .rounded-2xl');
      const section = document.querySelector(secId);
      const card = section?.firstElementChild;

      const tpRect = tabBarPill ? tabBarPill.getBoundingClientRect() : null;
      const cRect = card ? card.getBoundingClientRect() : null;

      return {
        tabBarPill: tpRect ? { x: Math.round(tpRect.x), width: Math.round(tpRect.width), right: Math.round(tpRect.x + tpRect.width) } : null,
        card: cRect ? { x: Math.round(cRect.x), width: Math.round(cRect.width), right: Math.round(cRect.x + cRect.width) } : null,
        leftOffset: (tpRect && cRect) ? Math.round(cRect.x - tpRect.x) : null,
        widthDiff: (tpRect && cRect) ? Math.round(cRect.width - tpRect.width) : null,
      };
    }, t.sectionId);

    alignmentResults.push({ tab: t.name, ...m });
  }

  console.log('Cockpit Alignment Results across all 4 tabs:');
  console.log(JSON.stringify(alignmentResults, null, 2));

  // Switch back to radar and take screenshot of Cockpit
  await page.locator('button:has-text("Lokasyon Radarı")').first().click();
  await page.waitForTimeout(600);
  const cockpitLocator = page.locator('#cockpit-container');
  await cockpitLocator.screenshot({ path: path.join(brainDir, 'verified_point3_cockpit_alignment.png') });
  console.log('Captured Cockpit screenshot.');

  // --- POINT 5: SECTION ORDER AUDIT (GEMINI.md Rule 6) ---
  console.log('--- Verifying Homepage Section Order ---');
  const sectionIds = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('main > section, main > div'))
      .map(el => el.id)
      .filter(id => id.length > 0);
  });
  console.log('Rendered Main Section IDs:', sectionIds);

  const report = {
    timestamp: new Date().toISOString(),
    heroMetrics,
    ampersandViolations: ampersands.length,
    alignmentResults,
    sectionIds
  };

  fs.writeFileSync(path.join(brainDir, 'comprehensive_audit_final.json'), JSON.stringify(report, null, 2));
  console.log('Saved final audit report.');

  await browser.close();
}

runComprehensiveAudit();
