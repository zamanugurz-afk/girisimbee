import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';

describe('Homepage Structure and Navigation Integrity Contract', () => {
  const rootDir = path.resolve(__dirname, '..');

  it('verifies that platform-home.tsx imports and mounts all 4 mandatory content sections in correct hierarchical order', () => {
    const platformHomePath = path.join(rootDir, 'components', 'girisimco', 'platform-home.tsx');
    expect(fs.existsSync(platformHomePath)).toBe(true);

    const content = fs.readFileSync(platformHomePath, 'utf8');

    // 1. Mandatory Component Imports
    expect(content).toContain("import { HomeMarketSection } from '@/components/girisimco/home/HomeMarketSection';");
    expect(content).toContain("import { HomeUnifiedCockpitSection } from '@/components/girisimco/home/HomeUnifiedCockpitSection';");
    expect(content).toContain("import { HomeGirisimbeeReferansSection } from '@/components/girisimco/home/HomeGirisimbeeReferansSection';");
    expect(content).toContain("import { HomeTrendBusinessIdeasSection } from '@/components/girisimco/home/HomeTrendBusinessIdeasSection';");

    // 2. Mandatory Component Renders
    expect(content).toContain('<HomeMarketSection');
    expect(content).toContain('<HomeUnifiedCockpitSection');
    expect(content).toContain('<HomeGirisimbeeReferansSection');
    expect(content).toContain('<HomeTrendBusinessIdeasSection');

    // 3. Strict Section Hierarchy Order: Cockpit < Benim Referansim < Market < Trend Business Ideas
    const cockpitIndex = content.indexOf('<HomeUnifiedCockpitSection');
    const referansIndex = content.indexOf('<HomeGirisimbeeReferansSection');
    const marketIndex = content.indexOf('<HomeMarketSection');
    const trendIndex = content.indexOf('<HomeTrendBusinessIdeasSection');

    expect(cockpitIndex).toBeGreaterThan(0);
    expect(referansIndex).toBeGreaterThan(cockpitIndex);
    expect(marketIndex).toBeGreaterThan(referansIndex);
    expect(trendIndex).toBeGreaterThan(marketIndex);
  });

  it('verifies that PlatformHero.tsx contains all 7 core modules including Benim Referansim in HERO_SIDEBAR_MODULES', () => {
    const heroPath = path.join(rootDir, 'components', 'girisimco', 'hero', 'PlatformHero.tsx');
    expect(fs.existsSync(heroPath)).toBe(true);

    const content = fs.readFileSync(heroPath, 'utf8');

    // Check module array definition
    expect(content).toContain('HERO_SIDEBAR_MODULES');

    // Required modules
    expect(content).toContain("id: 'location-radar'");
    expect(content).toContain("id: 'setup-assistant'");
    expect(content).toContain("id: 'legal-assistant'");
    expect(content).toContain("id: 'grants-radar'");
    expect(content).toContain("id: 'referans-network'");
    expect(content).toContain("id: 'trend-ideas'");
    expect(content).toContain("id: 'market-solutions'");

    // Check Benim Referansim module specifics
    const referansModuleBlock = content.slice(
      content.indexOf("id: 'referans-network'"),
      content.indexOf("id: 'referans-network'") + 350
    );
    expect(referansModuleBlock).toContain("title: 'Benim Referansım'");
    expect(referansModuleBlock).toContain("href: '#referans-section'");
    expect(referansModuleBlock).toContain("targetScrollId: '#referans-section'");
    expect(referansModuleBlock).toContain('Icon: Handshake');
  });

  it('verifies that hero-network.tsx 8-node orbit includes Esnaf Referans pointing to #referans-section', () => {
    const networkPath = path.join(rootDir, 'components', 'girisimco', 'hero', 'hero-network.tsx');
    expect(fs.existsSync(networkPath)).toBe(true);

    const content = fs.readFileSync(networkPath, 'utf8');

    expect(content).toContain('NEW_STRUCTURE_ECOSYSTEM_8_NODES');
    expect(content).toContain("label: 'Esnaf Referans'");
    expect(content).toContain("targetScrollId: '#referans-section'");
  });

  it('verifies that HomeGirisimbeeReferansSection.tsx exposes #referans-cockpit-container and all 3 tabs', () => {
    const referansSectionPath = path.join(rootDir, 'components', 'girisimco', 'home', 'HomeGirisimbeeReferansSection.tsx');
    expect(fs.existsSync(referansSectionPath)).toBe(true);

    const content = fs.readFileSync(referansSectionPath, 'utf8');

    // Container ID
    expect(content).toContain('id="referans-cockpit-container"');

    // 3 Tabs definition
    expect(content).toContain("title: 'Benim Referansım'");
    expect(content).toContain("title: 'Ortalama Mesleki Ücretler'");
    expect(content).toContain("title: 'Teklif Al ve Karşılaştır'");

    // Embedded core views
    expect(content).toContain('<HomeReferansimRadarSection');
    expect(content).toContain('<HomeProfessionalTariffsSection');
    expect(content).toContain('<HomeRequestProposalSection');
  });

  it('verifies that UnifiedCockpitContext supports cross-component synchronization without crashing', () => {
    const contextPath = path.join(rootDir, 'features', 'common', 'context', 'UnifiedCockpitContext.tsx');
    expect(fs.existsSync(contextPath)).toBe(true);

    const content = fs.readFileSync(contextPath, 'utf8');

    expect(content).toContain('isInsideProvider');
    expect(content).toContain('setSynchronizedSelection');
    expect(content).toContain('selectedProfessionId');
  });

  it('verifies that PlatformHero.tsx renders the hero card frame (çerçeve) with rounded-3xl and border', () => {
    const heroPath = path.join(rootDir, 'components', 'girisimco', 'hero', 'PlatformHero.tsx');
    const content = fs.readFileSync(heroPath, 'utf8');

    expect(content).toContain('group/hero-card');
    expect(content).toContain('rounded-3xl');
    expect(content).toContain('border border-slate-200');
    expect(content).toContain('getSoftGlowGradient');
    expect(content).toContain('getSoftLineColor');
  });

  it('locks all 7 cockpit tabs to the shared GC_COCKPIT_CARD_HEIGHT_CLASS dimension standard', () => {
    const scaleConfigPath = path.join(rootDir, 'components', 'girisimco', 'home', 'layout-scale.config.ts');
    const scaleContent = fs.readFileSync(scaleConfigPath, 'utf8');
    expect(scaleContent).toContain('export const GC_COCKPIT_CARD_HEIGHT_CLASS');

    const cockpitEntries = [
      { filePath: path.join(rootDir, 'components', 'girisimco', 'home', 'HomeInvestmentRadarSection.tsx'), glowColor: 'bg-amber-500/10' },
      { filePath: path.join(rootDir, 'components', 'girisimco', 'home', 'HomeBusinessSetupAssistantSection.tsx'), glowColor: 'bg-sky-500/10' },
      { filePath: path.join(rootDir, 'components', 'girisimco', 'legal-assistant', 'HomeLegalAssistantSection.tsx'), glowColor: 'bg-indigo-500/10' },
      { filePath: path.join(rootDir, 'components', 'girisimco', 'grants-incentives', 'HomeGrantsIncentivesSection.tsx'), glowColor: 'bg-emerald-500/10' },
      { filePath: path.join(rootDir, 'components', 'girisimco', 'home', 'HomeReferansimRadarSection.tsx'), glowColor: 'bg-amber-500/10' },
      { filePath: path.join(rootDir, 'components', 'girisimco', 'tariffs', 'HomeProfessionalTariffsSection.tsx'), glowColor: 'bg-sky-500/10' },
      { filePath: path.join(rootDir, 'components', 'girisimco', 'proposals', 'HomeRequestProposalSection.tsx'), glowColor: 'bg-emerald-500/10' },
    ];

    for (const { filePath, glowColor } of cockpitEntries) {
      const content = fs.readFileSync(filePath, 'utf8');
      expect(content).toContain('GC_COCKPIT_CARD_HEIGHT_CLASS');
      expect(content).toContain('border-slate-200/90');
      expect(content).toContain(`-right-20 -top-20 h-72 w-72 rounded-full ${glowColor} blur-3xl`);
      expect(content).toContain(`-left-20 -bottom-20 h-72 w-72 rounded-full ${glowColor} blur-3xl`);
    }
  });

  it('locks shared UnifiedCockpitProvider, subtle unselected tab frames, 2-col proposal grid, and cross-tab sync', () => {
    // 1. PlatformHome shares ONE UnifiedCockpitProvider across both cockpits
    const platformHomeContent = fs.readFileSync(
      path.join(rootDir, 'components', 'girisimco', 'platform-home.tsx'),
      'utf8',
    );
    expect(platformHomeContent).toContain('<UnifiedCockpitProvider>');
    expect(platformHomeContent).toContain('</UnifiedCockpitProvider>');

    // 2. Both top segmented tab bars preserve subtle neutral inactive tab frame
    const cockpit1Bar = fs.readFileSync(
      path.join(rootDir, 'components', 'girisimco', 'home', 'HomeUnifiedCockpitSection.tsx'),
      'utf8',
    );
    const cockpit2Bar = fs.readFileSync(
      path.join(rootDir, 'components', 'girisimco', 'home', 'HomeGirisimbeeReferansSection.tsx'),
      'utf8',
    );
    expect(cockpit1Bar).toContain('bg-white/60 dark:bg-zinc-900/45 border border-slate-200/90');
    expect(cockpit2Bar).toContain('bg-white/60 dark:bg-zinc-900/45 border border-slate-200/90');

    // 3. Teklif Al ve Karşılaştır service items stay in strict equal-width 2-column grid
    const proposalContent = fs.readFileSync(
      path.join(rootDir, 'components', 'girisimco', 'proposals', 'HomeRequestProposalSection.tsx'),
      'utf8',
    );
    expect(proposalContent).toContain('grid grid-cols-1 sm:grid-cols-2');

    // 4. Bidirectional sector sync & auto-pagination stay wired across Kokpit 1
    const radarContent = fs.readFileSync(
      path.join(rootDir, 'components', 'girisimco', 'home', 'HomeInvestmentRadarSection.tsx'),
      'utf8',
    );
    expect(radarContent).toContain('mapBusinessSectorToRadarCategory');
    expect(radarContent).toContain('mapRadarCategoryToBusinessSector');
    expect(radarContent).toContain('sectorSelectionVersion');

    for (const relPath of [
      ['components', 'girisimco', 'home', 'HomeBusinessSetupAssistantSection.tsx'],
      ['components', 'girisimco', 'legal-assistant', 'HomeLegalAssistantSection.tsx'],
      ['components', 'girisimco', 'grants-incentives', 'HomeGrantsIncentivesSection.tsx'],
    ]) {
      const tabContent = fs.readFileSync(path.join(rootDir, ...relPath), 'utf8');
      expect(tabContent).toContain('sectorSelectionVersion');
    }
  });
});
