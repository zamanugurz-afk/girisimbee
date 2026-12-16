const fs = require('fs');
const path = require('path');

const targetPath = path.join(__dirname, '..', 'components', 'girisimco', 'home', 'HomeBusinessSetupAssistantSection.tsx');
let content = fs.readFileSync(targetPath, 'utf8');

// Regex to match from Step 3 header until the start of {/* İlan Kartı Formatında Demirbaşlar Izgarası */}
const targetRegex = /<div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">[\s\S]+?\{\/\* İlan Kartı Formatında Demirbaşlar Izgarası \*\/\}/;

const replacement = `<div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900 dark:text-zinc-100 block">
                      Demirbaş & Ekipman Parkuru
                    </span>

                    <Button
                      type="button"
                      size="sm"
                      onClick={() => setIsEquipmentModalOpen(true)}
                      className="h-7.5 px-3 rounded-xl text-xs font-bold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-xs gap-1.5 cursor-pointer ring-1 ring-blue-500/40 transition-all hover:scale-[1.02]"
                    >
                      <PackagePlus className="w-3.5 h-3.5" />
                      <span>Sektörel Ekipman Ekle</span>
                      <span className="text-[10px] font-extrabold px-1.5 py-0.2 rounded-full bg-white/20 text-white ml-0.5">
                        +{selectableEquipmentPool.length}
                      </span>
                    </Button>
                  </div>

                  {/* İlan Kartı Formatında Demirbaşlar Izgarası */}`;

if (targetRegex.test(content)) {
  content = content.replace(targetRegex, replacement);
  fs.writeFileSync(targetPath, content, 'utf8');
  console.log('Successfully removed "+ Manuel Yaz" button, subtitle, and custom eq input block');
} else {
  console.error('Target regex did not match');
  process.exit(1);
}
