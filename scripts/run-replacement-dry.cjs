const fs = require('fs');
const { TARGET_DIRS, getFiles, replaceAmpersandsInContent } = require('./apply-ampersand-replacement.cjs');

let allFiles = [];
TARGET_DIRS.forEach(d => {
  allFiles = allFiles.concat(getFiles(d));
});

console.log(`Processing ${allFiles.length} files...`);

let modifiedFiles = [];
let totalReplacements = 0;

allFiles.forEach(file => {
  // Skip test files for now in dry run
  if (file.endsWith('.test.ts') || file.endsWith('.spec.ts')) return;
  // Skip huge snapshots
  if (file.includes('snapshot') || file.includes('coverage')) return;

  const original = fs.readFileSync(file, 'utf8');
  const { newContent, changed } = replaceAmpersandsInContent(original, file);

  if (changed) {
    // Count how many ' & ' were replaced
    const originalMatches = (original.match(/\s+&\s+/g) || []).length;
    const newMatches = (newContent.match(/\s+&\s+/g) || []).length;
    const count = originalMatches - newMatches;

    modifiedFiles.push({ file, count });
    totalReplacements += count;
  }
});

console.log(`Dry run complete:`);
console.log(`  Modified files: ${modifiedFiles.length}`);
console.log(`  Total ' & ' replaced with ' ve ': ${totalReplacements}`);
console.log('\nTop 25 modified files:');
modifiedFiles.sort((a,b) => b.count - a.count).slice(0, 25).forEach(m => {
  console.log(`  [${m.count} replacements] ${m.file}`);
});
