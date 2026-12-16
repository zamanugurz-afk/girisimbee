const fs = require('fs');
const path = require('path');

function walk(dir, fileList = []) {
  if (!fs.existsSync(dir)) return fileList;
  const files = fs.readdirSync(dir);
  for (const file of files) {
    if (file === 'node_modules' || file === '.next' || file === 'components_vector_backup' || file === '.git') continue;
    const full = path.join(dir, file);
    if (fs.statSync(full).isDirectory()) {
      walk(full, fileList);
    } else if (file.endsWith('.ts') || file.endsWith('.tsx')) {
      fileList.push(full);
    }
  }
  return fileList;
}

const terms = [
  'SEDDK Onay',
  'SBM Onay',
  'Onaylı',
  'onayli',
  'şartsız',
  'sartsiz',
  'koşulsuz',
  'kosulsuz',
  'ücretsiz',
  'ucretsiz',
  'bedava',
  'hediye',
  'kesintisiz iade',
  '%100 iade',
  'milyonluk',
  'sıfır ek ücret',
  'sifir ek ucret',
  'net acente indirimi',
  '12 danışman',
  '48.000',
  '150.000',
  'garantili iade'
];

const files = [...walk('./zamansigorta'), ...walk('./app/zamansigorta')];
let matches = [];

for (const f of files) {
  const content = fs.readFileSync(f, 'utf8');
  const lines = content.split('\n');
  lines.forEach((line, idx) => {
    terms.forEach(term => {
      if (line.toLowerCase().includes(term.toLowerCase())) {
        matches.push({ file: f, line: idx + 1, term, text: line.trim() });
      }
    });
  });
}

console.log(`Found ${matches.length} matches:`);
const byFile = {};
matches.forEach(m => {
  if (!byFile[m.file]) byFile[m.file] = [];
  byFile[m.file].push(`${m.line}: [${m.term}] ${m.text}`);
});

for (const [file, items] of Object.entries(byFile)) {
  console.log(`\n=== ${file} (${items.length} items) ===`);
  items.forEach(i => console.log('  ' + i));
}
