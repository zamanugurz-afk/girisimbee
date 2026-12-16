const fs = require('fs');
const path = require('path');

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    if (['node_modules', '.next', '.git', '.gemini', 'artifacts'].includes(file)) return;
    const full = path.join(dir, file);
    const stat = fs.statSync(full);
    if (stat && stat.isDirectory()) {
      results = results.concat(walk(full));
    } else if (file.endsWith('.tsx') || file.endsWith('.ts') || file.endsWith('.json')) {
      results.push(full);
    }
  });
  return results;
}

const files = walk('.');
let stringMatches = [];

files.forEach(f => {
  const content = fs.readFileSync(f, 'utf8');
  const lines = content.split('\n');
  lines.forEach((line, idx) => {
    // Check if line contains isolated '&' (not &&, not &amp;, not ?a=1&b=2)
    // Looking for Turkish conjunction usage e.g. " ve " replacement candidate
    if (/\b\s*&\s*\b/.test(line) || /['"`][^'"`]*?\s+&\s+[^'"`]*?['"`]/.test(line) || />[^<]*?\s+&\s+[^<]*?</.test(line)) {
      // Filter out pure TypeScript type intersections like: `type Foo = Bar & Baz;` or `as A & B`
      const trimmed = line.trim();
      if (/^(export\s+)?(type|interface)\s+/.test(trimmed) && trimmed.includes('&') && !trimmed.includes('"') && !trimmed.includes("'")) {
        return;
      }
      if (/as\s+[A-Za-z0-9_<>\[\]]+\s+&\s+/.test(trimmed) && !trimmed.includes('"') && !trimmed.includes("'")) {
        return;
      }
      stringMatches.push({ file: f, line: idx + 1, text: trimmed });
    }
  });
});

console.log('Total matches found:', stringMatches.length);
const grouped = {};
stringMatches.forEach(m => {
  const norm = m.file.replace(/\\/g, '/');
  const topDir = norm.split('/').slice(0, 2).join('/');
  grouped[topDir] = (grouped[topDir] || 0) + 1;
});
console.log('Grouped by top directory:');
Object.entries(grouped).sort((a,b) => b[1] - a[1]).forEach(([k,v]) => {
  console.log(`  ${k}: ${v}`);
});

fs.writeFileSync('scripts/ampersand-matches.json', JSON.stringify(stringMatches, null, 2), 'utf8');
console.log('Saved detailed matches to scripts/ampersand-matches.json');
