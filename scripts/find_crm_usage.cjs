const fs = require('fs');
const path = require('path');

function search(dir) {
  const files = fs.readdirSync(dir);
  for (const f of files) {
    const full = path.join(dir, f);
    if (f === 'node_modules' || f === '.next' || f === '.git') continue;
    const stat = fs.statSync(full);
    if (stat.isDirectory()) search(full);
    else if (f.endsWith('.tsx') || f.endsWith('.ts')) {
      const code = fs.readFileSync(full, 'utf8');
      if (code.includes('ProposalCrmCockpitView') || code.includes('proposal_crm')) {
        console.log('Found:', full);
      }
    }
  }
}

search('.');
