const fs = require('fs');
const path = require('path');

function getFiles(dir, match) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) {
      if (!file.includes('node_modules') && !file.includes('.next')) {
        results = results.concat(getFiles(file, match));
      }
    } else if (file.endsWith(match)) {
      results.push(file);
    }
  });
  return results;
}

const pageFiles = getFiles('app', 'page.tsx');

pageFiles.forEach(f => {
  const content = fs.readFileSync(f, 'utf8');
  const hasOffset = content.includes('gc-header-offset') || content.includes('pt-[var(--gc-header-height') || content.includes('pt-16') || content.includes('pt-20') || content.includes('pt-24');
  if (!hasOffset) {
    console.log(`NO DIRECT OFFSET: ${f}`);
  }
});
