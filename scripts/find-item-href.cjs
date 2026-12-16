const fs = require('fs');
const path = require('path');

function searchCode(dir, term) {
  for (const f of fs.readdirSync(dir)) {
    if (f === 'node_modules' || f === '.next' || f === '.git') continue;
    const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) {
      searchCode(p, term);
    } else if (/\.(tsx|ts|jsx|js)$/.test(f)) {
      const text = fs.readFileSync(p, 'utf8');
      if (text.includes(term)) {
        console.log(`${p}: contains "${term}"`);
      }
    }
  }
}

searchCode('.', 'listingsToContentItems');
searchCode('.', 'mapListingToContentItem');
searchCode('.', 'getModuleListingDetailPath');
