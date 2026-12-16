const fs = require('fs');
const path = require('path');

function searchAll(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    if (file === 'node_modules' || file === '.next' || file === '.git') continue;
    const p = path.join(dir, file);
    if (fs.statSync(p).isDirectory()) {
      searchAll(p);
    } else if (/\.(ts|tsx|js|json|md)$/.test(file)) {
      const content = fs.readFileSync(p, 'utf8');
      if (content.includes('Mimarlık &') || content.includes('Mimarlık & İç') || (content.includes('Mimarlık') && content.includes('&') && content.includes('İç Mimarlık'))) {
        console.log(`FOUND in ${p}`);
        content.split('\n').forEach((line, idx) => {
          if (line.includes('Mimarlık') && line.includes('&')) {
            console.log(`  Line ${idx+1}: ${line.trim()}`);
          }
        });
      }
    }
  }
}

searchAll(path.join(__dirname, '..', 'components'));
searchAll(path.join(__dirname, '..', 'app'));
searchAll(path.join(__dirname, '..', 'features'));
searchAll(path.join(__dirname, '..', 'data'));
