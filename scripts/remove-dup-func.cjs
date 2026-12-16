const fs = require('fs');
const path = require('path');

const targetPath = path.resolve('components/girisimco/home/HomeBusinessSetupAssistantSection.tsx');
let content = fs.readFileSync(targetPath, 'utf8');

const dupRegex = /function downloadTextFile[\s\S]*?URL\.revokeObjectURL\(url\);\s*\}\s*function downloadTextFile[\s\S]*?URL\.revokeObjectURL\(url\);\s*\}/;

const singleFunc = `function downloadTextFile(filename: string, text: string) {
  if (typeof window === 'undefined') return;
  const blob = new Blob([text], { type: 'application/msword;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}`;

content = content.replace(dupRegex, singleFunc);
fs.writeFileSync(targetPath, content, 'utf8');
console.log('Removed duplicate downloadTextFile');
