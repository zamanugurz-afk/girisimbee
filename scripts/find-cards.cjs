const fs = require('fs');
const path = require('path');

function searchFiles(dir, term) {
  for (const f of fs.readdirSync(dir)) {
    if (f === 'node_modules' || f === '.next' || f === '.git') continue;
    const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) {
      searchFiles(p, term);
    } else if (/\.(tsx|ts|jsx|js)$/.test(f)) {
      if (f.toLowerCase().includes(term)) {
        console.log(p);
      }
    }
  }
}

searchFiles('.', 'card');
