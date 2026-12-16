const fs = require('fs');
const files = [];
function walk(dir) {
  for (const f of fs.readdirSync(dir)) {
    const full = dir + '/' + f;
    if (fs.statSync(full).isDirectory()) {
      if (f !== 'node_modules' && f !== '.next' && f !== '.git') walk(full);
    } else if (f.endsWith('.tsx') || f.endsWith('.ts')) {
      files.push(full);
    }
  }
}
walk('./features');
walk('./components');
walk('./app');
for (const file of files) {
  const content = fs.readFileSync(file, 'utf8');
  const matches = content.match(/Örn:[^\n'"`]*/g);
  if (matches) {
    for (const match of matches) {
      console.log(file, match);
    }
  }
}
