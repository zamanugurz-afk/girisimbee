const fs = require('fs');
const { getTargetFiles } = require('./safe-ampersand-replacement.cjs');

const files = getTargetFiles();
let multilineJsxLines = [];

files.forEach(f => {
  if (!f.endsWith('.tsx')) return;
  const content = fs.readFileSync(f, 'utf8');
  const lines = content.split('\n');

  lines.forEach((line, idx) => {
    const trimmed = line.trim();
    if (!trimmed.includes('&')) return;
    if (trimmed.includes('&&')) return;
    if (trimmed.startsWith('//') || trimmed.startsWith('/*') || trimmed.startsWith('*')) return;
    if (trimmed.startsWith('import ') || trimmed.startsWith('export ') || trimmed.startsWith('type ') || trimmed.startsWith('interface ')) return;

    // Check if line does NOT have quotes and does NOT have tags, but has ' & '
    const hasQuotes = /['"`]/.test(trimmed);
    const hasTags = /[<>]/.test(trimmed);
    const hasCodeChars = /[;={}()\[\]]/.test(trimmed);

    if (!hasQuotes && !hasTags && !hasCodeChars && /\s+&\s+/.test(trimmed)) {
      multilineJsxLines.push({
        file: f,
        line: idx + 1,
        text: trimmed
      });
    }
  });
});

console.log(`Found ${multilineJsxLines.length} multiline JSX text lines with '&':`);
multilineJsxLines.forEach(m => console.log(`  ${m.file}:${m.line} -> ${m.text}`));
