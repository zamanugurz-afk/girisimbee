const fs = require('fs');
const { replaceAmpersandsInContent } = require('./apply-ampersand-replacement.cjs');

const sampleFiles = [
  'components/girisimco/header.tsx',
  'components/girisimco/hero/hero-network.tsx',
  'components/girisimco/hero/PlatformHero.tsx',
  'features/merchant-referral/data/merchant-referral-catalog.ts',
  'features/professional-tariffs/data/profession-tariff-catalog.ts',
  'features/legal-assistant/data/legal-application-roadmap.ts'
];

sampleFiles.forEach(f => {
  if (!fs.existsSync(f)) return;
  const content = fs.readFileSync(f, 'utf8');
  const { newContent } = replaceAmpersandsInContent(content, f);
  const oldLines = content.split('\n');
  const newLines = newContent.split('\n');

  console.log(`\n================== DIFF SAMPLE: ${f} ==================`);
  let diffCount = 0;
  for (let i = 0; i < oldLines.length && diffCount < 6; i++) {
    if (oldLines[i] !== newLines[i]) {
      console.log(`- L${i+1}: ${oldLines[i].trim()}`);
      console.log(`+ L${i+1}: ${newLines[i].trim()}`);
      diffCount++;
    }
  }
});
