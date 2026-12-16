const fs = require('fs');
const content = fs.readFileSync('features/common/master-sectors-registry.ts', 'utf8');
const matches = content.match(/id:\s*['"][^'"]+['"]/g);
console.log('MASTER_SECTORS_LIST count:', matches ? matches.length : 0);
