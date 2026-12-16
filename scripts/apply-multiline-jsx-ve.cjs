const fs = require('fs');
const { getTargetFiles } = require('./safe-ampersand-replacement.cjs');

const files = getTargetFiles();
let updatedCount = 0;
let totalReplaced = 0;

files.forEach(f => {
  if (!f.endsWith('.tsx') && !f.endsWith('.ts')) return;
  const content = fs.readFileSync(f, 'utf8');
  const lines = content.split('\n');
  let fileChanged = false;

  const newLines = lines.map((line, idx) => {
    const trimmed = line.trim();
    if (!trimmed.includes('&')) return line;
    if (trimmed.includes('&&')) return line;
    if (trimmed.startsWith('//') || trimmed.startsWith('/*') || trimmed.startsWith('*')) return line;
    if (trimmed.startsWith('import ') || trimmed.startsWith('export ') || trimmed.startsWith('type ') || trimmed.startsWith('interface ')) return line;

    const hasQuotes = /['"`]/.test(trimmed);
    const hasTags = /[<>]/.test(trimmed);
    const hasCodeChars = /[;={}()\[\]]/.test(trimmed);

    // If it's a multiline JSX text line
    if (!hasQuotes && !hasTags && !hasCodeChars && /\s+&\s+/.test(trimmed)) {
      fileChanged = true;
      totalReplaced++;
      return line.replace(/([a-zA-ZçğıöşüÇĞİÖŞÜ0-9])\s+&\s+([a-zA-ZçğıöşüÇĞİÖŞÜ0-9])/g, '$1 ve $2');
    }
    return line;
  });

  if (fileChanged) {
    fs.writeFileSync(f, newLines.join('\n'), 'utf8');
    updatedCount++;
  }
});

console.log(`Updated ${updatedCount} files with ${totalReplaced} multiline JSX replacements.`);
