const fs = require('fs');

const files = [
  'app/trend-fikirler/page.tsx',
  'app/yatirim-radari/page.tsx',
  'app/kesfet/page.tsx',
  'app/is/page.tsx',
  'app/kategori/[slug]/page.tsx',
  'app/is-kurma-asistani/page.tsx',
  'components/girisimco/platform-home.tsx'
];

files.forEach(f => {
  if (fs.existsSync(f)) {
    const content = fs.readFileSync(f, 'utf8');
    const firstLines = content.split('\n').slice(0, 45).join('\n');
    console.log(`=== ${f} ===`);
    const rootMatch = content.match(/<div[^>]*className=["']([^"']+)["']/);
    if (rootMatch) {
      console.log('Root div className:', rootMatch[1]);
    }
  }
});
