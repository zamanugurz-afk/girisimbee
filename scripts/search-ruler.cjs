const fs = require('fs');
const path = require('path');

function searchRuler(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    if (file === 'node_modules' || file === '.next' || file === '.git') continue;
    const p = path.join(dir, file);
    if (fs.statSync(p).isDirectory()) {
      searchRuler(p);
    } else if (/\.(ts|tsx)$/.test(file)) {
      const content = fs.readFileSync(p, 'utf8');
      if (content.includes('Ruler') || content.includes('Triangle') || content.includes('DraftingCompass')) {
        console.log(`FOUND Ruler/Triangle in ${p}`);
        content.split('\n').forEach((l, idx) => {
          if (l.includes('Ruler') || l.includes('Triangle') || l.includes('DraftingCompass')) {
            console.log(`  Line ${idx+1}: ${l.trim()}`);
          }
        });
      }
    }
  }
}

searchRuler('c:/Users/ugurz/Downloads/project/components');
searchRuler('c:/Users/ugurz/Downloads/project/app');
searchRuler('c:/Users/ugurz/Downloads/project/features');
