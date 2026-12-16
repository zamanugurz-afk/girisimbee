const fs = require('fs');

const files = [
  'components/girisimco/hero/PlatformHero.tsx',
  'components/girisimco/home/HomeUnifiedCockpitSection.tsx',
  'components/girisimco/home/HomeTrendBusinessIdeasSection.tsx',
  'components/girisimco/home/HomeMarketSection.tsx',
  'components/girisimco/home/HomeFeaturedBento.tsx',
];

files.forEach(f => {
  if (fs.existsSync(f)) {
    const c = fs.readFileSync(f, 'utf8');
    const h1 = c.match(/<h1[^>]*className=["']([^"']+)["'][^>]*>([\s\S]*?)<\/h1>/);
    const h2 = c.match(/<h2[^>]*className=["']([^"']+)["'][^>]*>([\s\S]*?)<\/h2>/);
    const h3 = c.match(/<h3[^>]*className=["']([^"']+)["'][^>]*>([\s\S]*?)<\/h3>/);
    console.log(`=== ${f} ===`);
    if (h1) console.log('H1:', h1[1], '->', h1[2].replace(/<[^>]+>/g, '').trim().slice(0, 40));
    if (h2) console.log('H2:', h2[1], '->', h2[2].replace(/<[^>]+>/g, '').trim().slice(0, 40));
    if (h3) console.log('H3:', h3[1], '->', h3[2].replace(/<[^>]+>/g, '').trim().slice(0, 40));
  }
});
