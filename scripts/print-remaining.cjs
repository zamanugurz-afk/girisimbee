const fs = require('fs');
const { getTargetFiles } = require('./safe-ampersand-replacement.cjs');
const files = getTargetFiles();
let remaining = [];
files.forEach(f => {
  if (f.includes('.test.') || f.includes('.spec.')) return;
  const content = fs.readFileSync(f, 'utf8');
  const lines = content.split('\n');
  lines.forEach((l, idx) => {
    const trimmed = l.trim();
    if (trimmed.startsWith('//') || trimmed.startsWith('/*') || trimmed.startsWith('*')) return;
    if (trimmed.startsWith('import ') || trimmed.startsWith('export ') || trimmed.startsWith('type ') || trimmed.startsWith('interface ')) return;
    if (/\bas\s+[A-Za-z0-9_<>\[\]]+\s+&\s+/.test(trimmed)) return;
    if (trimmed.startsWith('{/*') && trimmed.endsWith('*/}')) return; // ignore JSX comments
    if (/\b\s+&\s+\b/.test(trimmed)) {
      remaining.push({ file: f, line: idx + 1, text: trimmed });
    }
  });
});
console.log(`Found ${remaining.length} NON-COMMENT remaining lines with ' & ':`);
remaining.forEach(r => console.log(`  ${r.file}:${r.line} -> ${r.text}`));
