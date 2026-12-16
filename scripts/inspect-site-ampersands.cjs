const fs = require('fs');
const path = require('path');

const targetDirs = ['components', 'features', 'app', 'lib'];
let allFiles = [];

function walk(dir) {
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    if (['node_modules', '.next', '.git', '.gemini', 'artifacts'].includes(file)) return;
    const full = path.join(dir, file);
    const stat = fs.statSync(full);
    if (stat && stat.isDirectory()) {
      walk(full);
    } else if (file.endsWith('.tsx') || file.endsWith('.ts')) {
      allFiles.push(full);
    }
  });
}

targetDirs.forEach(d => walk(d));

console.log(`Found ${allFiles.length} source files to inspect.`);

// Let's find all occurrences of ' & ' in strings or JSX
let occurrences = [];

allFiles.forEach(filePath => {
  const content = fs.readFileSync(filePath, 'utf8');
  const lines = content.split('\n');

  lines.forEach((line, lineIdx) => {
    // Exclude imports, comments, type definitions
    const trimmed = line.trim();
    if (trimmed.startsWith('//') || trimmed.startsWith('/*') || trimmed.startsWith('*')) return;
    if (trimmed.startsWith('import ') || trimmed.startsWith('export type ') || trimmed.startsWith('type ')) return;

    // Check if line contains ' & '
    // Match strings: '... & ...' or "... & ..." or `... & ...`
    // Or JSX text: >... & ...<
    const stringMatches = line.match(/(['"`])([^'"`]*?\s+&\s+[^'"`]*?)\1/g);
    const jsxMatches = line.match(/>([^<]*?\s+&\s+[^<]*?)</g);

    if (stringMatches || jsxMatches) {
      occurrences.push({
        file: filePath,
        line: lineIdx + 1,
        raw: trimmed,
        strings: stringMatches || [],
        jsx: jsxMatches || []
      });
    }
  });
});

console.log(`Found ${occurrences.length} candidate lines across ${new Set(occurrences.map(o => o.file)).size} files.`);

fs.writeFileSync('scripts/site-amp-candidates.json', JSON.stringify(occurrences, null, 2), 'utf8');
console.log('Saved to scripts/site-amp-candidates.json');
