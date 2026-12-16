const fs = require('fs');
const path = require('path');

function searchEverywhere(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    if (file === 'node_modules' || file === '.next' || file === '.git') continue;
    const p = path.join(dir, file);
    if (fs.statSync(p).isDirectory()) {
      searchEverywhere(p);
    } else {
      try {
        const content = fs.readFileSync(p, 'utf8');
        if (/Mimarl[ıi]k\s*&\s*[İI]ç/i.test(content)) {
          console.log(`FOUND in ${p}`);
          content.split('\n').forEach((l, idx) => {
            if (/Mimarl[ıi]k\s*&\s*[İI]ç/i.test(l)) {
              console.log(`  Line ${idx+1}: ${l.trim()}`);
            }
          });
        }
      } catch(e) {}
    }
  }
}

searchEverywhere(path.join(__dirname, '..'));
