const fs = require('fs');

const candidates = JSON.parse(fs.readFileSync('scripts/site-amp-candidates.json', 'utf8'));

const compCandidates = candidates.filter(c => c.file.replace(/\\/g, '/').startsWith('components/girisimco/'));
console.log(`Found ${compCandidates.length} occurrences in components/girisimco/ across ${new Set(compCandidates.map(c => c.file)).size} files:`);

const byFile = {};
compCandidates.forEach(c => {
  byFile[c.file] = byFile[c.file] || [];
  byFile[c.file].push(c);
});

Object.entries(byFile).forEach(([f, list]) => {
  console.log(`\n--- ${f} (${list.length}) ---`);
  list.slice(0, 10).forEach(item => console.log(`  L${item.line}: ${item.raw}`));
});
