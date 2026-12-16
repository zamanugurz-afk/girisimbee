const fs = require('fs');
const path = require('path');

const targetPath = path.resolve('components/girisimco/home/HomeBusinessSetupAssistantSection.tsx');
let content = fs.readFileSync(targetPath, 'utf8');

// Target 1: The header of Önerilen Personel Kadrosu and the scroll container
const oldHeaderRegex = /<div className="flex items-center justify-between">\s*<span className="text-\[11px\] font-bold uppercase tracking-wider text-muted-foreground block">\s*Önerilen Personel Kadrosu\s*<\/span>\s*<span className="text-\[10px\] text-muted-foreground">\s*\{staffList\.filter\(\(s\) => s\.count > 0\)\.length\} Aktif Pozisyon\s*<\/span>\s*<\/div>\s*\{\/\* Kaydırılabilir Personel Listesi \*\/\}\s*<div className="space-y-1\.5 max-h-\[80px\] overflow-y-auto pr-1 scrollbar-thin">/;

const newHeader = `<div className="flex items-center justify-between gap-1.5 flex-wrap sm:flex-nowrap">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground block truncate">
                            Önerilen Personel Kadrosu
                          </span>
                          <span className="text-[10px] text-muted-foreground shrink-0">
                            ({staffList.filter((s) => s.count > 0).length})
                          </span>
                        </div>

                        <Button
                          type="button"
                          size="sm"
                          onClick={() => setIsStaffModalOpen(true)}
                          className="h-7.5 px-3 rounded-full text-xs font-bold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-xs gap-1.5 cursor-pointer ring-1 ring-blue-500/40 transition-all hover:scale-[1.02] shrink-0"
                        >
                          <UserPlus className="w-3.5 h-3.5" />
                          <span>Sektörel Kadro Ekle</span>
                          <span className="text-[10px] font-extrabold px-1.5 py-0.2 rounded-full bg-white/20 text-white ml-0.5">
                            +{selectableStaffPool.length}
                          </span>
                        </Button>
                      </div>

                      {/* Kaydırılabilir Personel Listesi */}
                      <div className="space-y-1.5 max-h-[125px] overflow-y-auto pr-1 scrollbar-thin">
                        {staffList.length === 0 && (
                          <div className="p-3 rounded-xl border border-dashed border-slate-200 dark:border-zinc-700 text-center text-xs text-muted-foreground">
                            Henüz kadro eklenmedi. Yukarıdaki <strong>Sektörel Kadro Ekle</strong> butonundan dilediğiniz pozisyonları ekleyebilirsiniz.
                          </div>
                        )}`;

if (!oldHeaderRegex.test(content)) {
  console.error('ERROR: oldHeaderRegex not matched!');
  process.exit(1);
}

content = content.replace(oldHeaderRegex, newHeader);

// Target 2: Remove the bulky bottom button in Step 5
const oldBottomBtnRegex = /\{\/\* Şık Çoklu Personel Ekleme Butonu \*\/\}\s*<div className="pt-1">\s*<button[\s\S]*?<\/button>\s*<\/div>/;

if (!oldBottomBtnRegex.test(content)) {
  console.error('ERROR: oldBottomBtnRegex not matched!');
  process.exit(1);
}

content = content.replace(oldBottomBtnRegex, '');

fs.writeFileSync(targetPath, content, 'utf8');
console.log('SUCCESS: Step 5 staff button updated to pill format and bottom button removed!');
