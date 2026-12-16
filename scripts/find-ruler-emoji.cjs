const fs = require('fs');
const path = require('path');

function searchEmoji(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    if (file === 'node_modules' || file === '.next' || file === '.git') continue;
    const p = path.join(dir, file);
    if (fs.statSync(p).isDirectory()) {
      searchEmoji(p);
    } else if (/\.(ts|tsx|js|json|md)$/.test(file)) {
      const content = fs.readFileSync(p, 'utf8');
      if (content.includes('📐')) {
        console.log(`FOUND 📐 in ${p}`);
        content.split('\n').forEach((line, idx) => {
          if (line.includes('📐')) {
            console.log(`  Line ${idx+1}: ${line.trim()}`);
          }
        });
      }
    }
  }
}

searchEmoji(path.join(__dirname, '..', 'components'));
searchEmoji(path.join(__dirname, '..', 'app'));
searchEmoji(path.join(__dirname, '..', 'features'));
searchEmoji(path.join(__dirname, '..', 'data'));
searchEmoji(path.join(__dirname, '..', 'lib'));
