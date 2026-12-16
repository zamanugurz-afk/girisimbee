const fs = require('fs');

const matches = JSON.parse(fs.readFileSync('scripts/ampersand-matches.json', 'utf8'));

// Extract phrases containing '&'
const phrases = {};
matches.forEach(m => {
  // Ignore raw data/radar GeoJSON points
  if (m.file.startsWith('data\\radar') || m.file.startsWith('data/radar')) return;

  // Extract quoted strings or JSX text containing '&'
  const strRegex = /['"`]([^'"`]*?\s+&\s+[^'"`]*?)['"`]/g;
  let match;
  while ((match = strRegex.exec(m.text)) !== null) {
    const p = match[1].trim();
    if (p.length > 2 && p.length < 120 && !p.includes('http') && !p.includes('{') && !p.includes('}') && !p.includes('=>')) {
      phrases[p] = (phrases[p] || 0) + 1;
    }
  }

  // Also check JSX text: >something & something<
  const jsxRegex = />([^<]*?\s+&\s+[^<]*?)</g;
  while ((match = jsxRegex.exec(m.text)) !== null) {
    const p = match[1].trim();
    if (p.length > 2 && p.length < 120 && !p.includes('{') && !p.includes('}')) {
      phrases[p] = (phrases[p] || 0) + 1;
    }
  }
});

const sorted = Object.entries(phrases).sort((a,b) => b[1] - a[1]);
console.log(`Found ${sorted.length} unique phrases with ' & ':`);
console.log('Top 60 phrases:');
sorted.slice(0, 60).forEach(([p, count]) => {
  console.log(`  [${count}] "${p}"`);
});

fs.writeFileSync('scripts/unique-amp-phrases.json', JSON.stringify(sorted, null, 2), 'utf8');
