const fs = require('fs');
const path = require('path');

function walk(dir, fileList = []) {
  if (!fs.existsSync(dir)) return fileList;
  const files = fs.readdirSync(dir);
  for (const file of files) {
    if (file === 'node_modules' || file === '.next' || file === '.git') continue;
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    if (stat.isDirectory()) {
      walk(filePath, fileList);
    } else if (/\.(tsx|ts|jsx|js|json)$/.test(file)) {
      fileList.push(filePath);
    }
  }
  return fileList;
}

const files = [
  ...walk(path.join(__dirname, '..', 'components')),
  ...walk(path.join(__dirname, '..', 'app')),
  ...walk(path.join(__dirname, '..', 'features')),
  ...walk(path.join(__dirname, '..', 'lib')),
  ...walk(path.join(__dirname, '..', 'data')),
  ...walk(path.join(__dirname, '..', 'config'))
];

console.log('Searching in', files.length, 'files...');
const matches = [];
for (const file of files) {
  const content = fs.readFileSync(file, 'utf8');
  if (content.includes('Mimarlık')) {
    const lines = content.split('\n');
    lines.forEach((l, idx) => {
      if (l.includes('Mimarlık')) {
        matches.push({ file: path.relative(path.join(__dirname, '..'), file), line: idx + 1, text: l.trim() });
      }
    });
  }
}

console.log('Found matches:', matches.length);
matches.forEach(m => console.log(`${m.file}:${m.line} -> ${m.text}`));
