const fs = require('fs');

const candidates = JSON.parse(fs.readFileSync('scripts/site-amp-candidates.json', 'utf8'));

const fileCounts = {};
candidates.forEach(c => {
  fileCounts[c.file] = (fileCounts[c.file] || 0) + 1;
});

const sortedFiles = Object.entries(fileCounts).sort((a,b) => b[1] - a[1]);
console.log(`Top 40 files with '&' in strings/JSX:`);
sortedFiles.slice(0, 40).forEach(([f, count]) => {
  console.log(`  [${count}] ${f}`);
});
