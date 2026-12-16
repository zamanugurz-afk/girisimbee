const fs = require('fs');
const path = require('path');

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    if (['node_modules', '.next', '.git'].includes(file)) return;
    const full = path.join(dir, file);
    const stat = fs.statSync(full);
    if (stat && stat.isDirectory()) {
      results = results.concat(walk(full));
    } else if (file.endsWith('.test.ts') || file.endsWith('.spec.ts')) {
      results.push(full);
    }
  });
  return results;
}

const testFiles = walk('.');
console.log(`Found ${testFiles.length} test files.`);

let testMatches = [];
testFiles.forEach(f => {
  const content = fs.readFileSync(f, 'utf8');
  const lines = content.split('\n');
  lines.forEach((l, idx) => {
    if (l.includes('expect(') && l.includes(' & ')) {
      testMatches.push({ file: f, line: idx + 1, text: l.trim() });
    }
  });
});

console.log(`Found ${testMatches.length} expect assertions with ' & ':`);
testMatches.slice(0, 30).forEach(m => console.log(`  ${m.file}:${m.line} -> ${m.text}`));
