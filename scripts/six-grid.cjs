const fs = require('fs');
const files = [
  'components/girisimco/home/HomeBusinessSetupAssistantSection.tsx',
  'components/girisimco/legal-assistant/HomeLegalAssistantSection.tsx',
  'components/girisimco/grants-incentives/HomeGrantsIncentivesSection.tsx',
];
for (const f of files) {
  let s = fs.readFileSync(f, 'utf8');
  const before = s;
  s = s.replace('const itemsPerPage = 9;', 'const itemsPerPage = 6;');
  // step wrapper: fill column height so grid can be vertically centered
  s = s.replace(/(<div className=")space-y-3\.5(">\r?\n\s*\{\/\* Kategori Filtre Hapları \*\/\})/, '$1flex-1 flex flex-col gap-3.5$2');
  // grid: center vertically in remaining space
  s = s.replace(
    /(\{\/\* 3x3 Meslek Kartları Grid'i \*\/\}\r?\n\s*)<div className="grid grid-cols-2 sm:grid-cols-3 gap-2\.5">/,
    '{/* 2x3 Meslek Kartları Grid\'i (dikeyde ortalı) */}\n                <div className="my-auto grid grid-cols-2 sm:grid-cols-3 gap-3">'
  );
  console.log(f, before === s ? 'UNCHANGED' : 'updated');
  fs.writeFileSync(f, s);
}
