const fs = require('fs');
const path = require('path');

function walk(dir, fileList = []) {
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

const targetDirs = [
  path.join(__dirname, '..', 'components'),
  path.join(__dirname, '..', 'app'),
  path.join(__dirname, '..', 'features')
];

const results = [];
for (const dir of targetDirs) {
  if (!fs.existsSync(dir)) continue;
  const files = walk(dir);
  for (const file of files) {
    const content = fs.readFileSync(file, 'utf8');
    const lines = content.split('\n');
    lines.forEach((line, idx) => {
      // Check for user-facing ampersands like " & " or "Mimarlık &" or "&nbsp;"
      if (/Mimarlık\s*&\s*İç\s*Mimarlık/i.test(line)) {
        results.push({ file, line: idx + 1, text: line.trim(), match: 'Mimarlık & İç Mimarlık' });
      }
      if (/Hibe\s*&\s*Teşvik/i.test(line)) {
        results.push({ file, line: idx + 1, text: line.trim(), match: 'Hibe & Teşvik' });
      }
      // General check for " & " in strings or JSX text (not &&)
      const sanitized = line.replace(/&&/g, '').replace(/&amp;/g, '').replace(/&nbsp;/g, '').replace(/&bull;/g, '');
      if (/\s&\s/.test(sanitized)) {
        // filter out comments or code if obvious
        if (!line.trim().startsWith('//') && !line.trim().startsWith('*')) {
          results.push({ file, line: idx + 1, text: line.trim(), match: ' & ' });
        }
      }
    });
  }
}

console.log(`Found ${results.length} occurrences:`);
results.forEach(r => console.log(`${r.file}:${r.line} [${r.match}] -> ${r.text}`));
