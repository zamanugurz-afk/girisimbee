const fs = require('fs');
const path = require('path');
const { replaceAmpersandsInContent } = require('./apply-ampersand-replacement.cjs');

const TARGET_DIRS = ['components', 'app', 'features', 'lib', 'data/tariffs', 'data/trend-ideas', 'tests'];

function getFiles(dir) {
  let results = [];
  if (!fs.existsSync(dir)) return results;
  const list = fs.readdirSync(dir);
  for (const file of list) {
    if (['node_modules', '.next', '.git', '.gemini', 'artifacts'].includes(file)) continue;
    const full = path.join(dir, file);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) {
      results = results.concat(getFiles(full));
    } else if (/\.(tsx|ts|json)$/.test(file) && !file.endsWith('.d.ts')) {
      results.push(full);
    }
  }
  return results;
}

let allFiles = [];
TARGET_DIRS.forEach(d => {
  allFiles = allFiles.concat(getFiles(d));
});

console.log(`Starting site-wide replacement of '&' with 've' across ${allFiles.length} files...`);

let modifiedFiles = [];
let totalCount = 0;

allFiles.forEach(file => {
  // Skip snapshots or coverage
  if (file.includes('snapshot') || file.includes('coverage')) return;
  // Skip script files
  if (file.startsWith('scripts')) return;

  const original = fs.readFileSync(file, 'utf8');
  const { newContent, changed } = replaceAmpersandsInContent(original, file);

  if (changed) {
    const originalMatches = (original.match(/\s+&\s+/g) || []).length;
    const newMatches = (newContent.match(/\s+&\s+/g) || []).length;
    const count = originalMatches - newMatches;

    fs.writeFileSync(file, newContent, 'utf8');
    modifiedFiles.push({ file, count });
    totalCount += count;
  }
});

console.log(`\nReplacement Completed Successfully!`);
console.log(`- Modified files: ${modifiedFiles.length}`);
console.log(`- Total '&' replaced with 've': ${totalCount}`);

fs.writeFileSync('scripts/replacement-report.json', JSON.stringify(modifiedFiles, null, 2), 'utf8');
console.log(`Saved report to scripts/replacement-report.json`);
