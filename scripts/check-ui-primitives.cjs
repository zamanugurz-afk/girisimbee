const fs = require('fs');
const list = fs.readdirSync('components/ui');
let uiMatches = [];
list.forEach(f => {
  const content = fs.readFileSync('components/ui/' + f, 'utf8');
  if (content.includes(' & ')) {
    uiMatches.push(f);
  }
});
console.log('UI primitives with ampersand:', uiMatches);
