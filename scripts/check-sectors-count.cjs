const fs = require('fs');
const content = fs.readFileSync('features/common/master-sectors-registry.ts', 'utf8');
const idMatches = content.match(/id:\s*['"][^'"]+['"]/g) || [];
console.log('Total id matches in file:', idMatches.length);
const { MASTER_SECTORS_LIST } = require('./features/common/master-sectors-registry.ts');
console.log('MASTER_SECTORS_LIST length:', MASTER_SECTORS_LIST.length);
