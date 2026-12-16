const fs = require('fs');
const { getTargetFiles, transformContent } = require('./safe-ampersand-replacement.cjs');

const files = getTargetFiles();
console.log(`Found ${files.length} target files to process...`);

let modifiedCount = 0;
let totalChanges = 0;

files.forEach(file => {
  const content = fs.readFileSync(file, 'utf8');
  const { newContent, changed } = transformContent(content, file);
  if (changed) {
    fs.writeFileSync(file, newContent, 'utf8');
    modifiedCount++;
    const oldMatches = (content.match(/\s+&\s+/g) || []).length;
    const newMatches = (newContent.match(/\s+&\s+/g) || []).length;
    totalChanges += (oldMatches - newMatches);
  }
});

console.log(`\nSafe Replacement Completed!`);
console.log(`- Modified files: ${modifiedCount}`);
console.log(`- Total ' & ' changed to ' ve ': ${totalChanges}`);
