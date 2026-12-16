const fs = require('fs');
const path = require('path');

const RISKY_PATTERNS = [
  'ücretsiz',
  'ucretsiz',
  'hediye',
  'bedava',
  'şartsız',
  'sartsiz',
  'kesintisiz iade',
  '%100 iade',
  'milyonluk kalkan',
  'milyonluk',
  'reklam',
  'garantili iade',
  'sıfır ek ücret',
  'sifir ek ucret',
  'kesin kazanç',
];

function scanDir(dir, fileList = []) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      if (file !== 'node_modules' && file !== '.git' && file !== '.next') {
        scanDir(fullPath, fileList);
      }
    } else if (/\.(tsx|ts|js|jsx)$/.test(file)) {
      fileList.push(fullPath);
    }
  }
  return fileList;
}

const targetDirs = ['zamansigorta', 'app/zamansigorta'];
let allFiles = [];
for (const d of targetDirs) {
  if (fs.existsSync(d)) {
    scanDir(d, allFiles);
  }
}

const byFile = {};

for (const filePath of allFiles) {
  if (filePath.includes('components_vector_backup')) continue;

  const content = fs.readFileSync(filePath, 'utf8');
  const lines = content.split('\n');

  lines.forEach((line, idx) => {
    for (const pat of RISKY_PATTERNS) {
      const re = new RegExp(pat, 'i');
      if (re.test(line)) {
        if (!byFile[filePath]) byFile[filePath] = [];
        byFile[filePath].push({
          lineNum: idx + 1,
          matched: pat,
          text: line.trim(),
        });
      }
    }
  });
}

for (const file in byFile) {
  console.log(`\n========================================`);
  console.log(`FILE: ${file} (${byFile[file].length} occurrences)`);
  console.log(`========================================`);
  byFile[file].forEach((r) => {
    console.log(`  Line ${r.lineNum} [${r.matched}]: ${r.text}`);
  });
}
