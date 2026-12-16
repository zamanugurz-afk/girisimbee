const fs = require('fs');
const path = require('path');

function searchRadar(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const p = path.join(dir, file);
    if (fs.statSync(p).isDirectory()) {
      searchRadar(p);
    } else if (/\.(ts|tsx)$/.test(file)) {
      const content = fs.readFileSync(p, 'utf8');
      if (content.includes('Mimarlık') || content.includes('mimarlik')) {
        console.log(`FOUND in ${p}`);
        content.split('\n').forEach((l, idx) => {
          if (l.includes('Mimarlık') || l.includes('mimarlik')) {
            console.log(`  Line ${idx+1}: ${l.trim()}`);
          }
        });
      }
    }
  }
}

searchRadar('c:/Users/ugurz/Downloads/project/features/radar');
searchRadar('c:/Users/ugurz/Downloads/project/components/girisimco');
