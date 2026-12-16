const fs = require('fs');
const path = require('path');

const targetFile = path.join(process.cwd(), 'components', 'girisimco', 'home', 'HomeBusinessSetupAssistantSection.tsx');
let content = fs.readFileSync(targetFile, 'utf8');

// Target the staff list rendering to add scroll container
const targetStr = `                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground block">
                          Önerilen Personel Kadrosu
                        </span>
                        <span className="text-[10px] text-muted-foreground">
                          {staffList.filter((s) => s.count > 0).length} Aktif Pozisyon
                        </span>
                      </div>

                      {staffList.map((st, idx) => {`;

const replaceStr = `                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground block">
                          Önerilen Personel Kadrosu
                        </span>
                        <span className="text-[10px] text-muted-foreground">
                          {staffList.filter((s) => s.count > 0).length} Aktif Pozisyon
                        </span>
                      </div>

                      {/* Kaydırılabilir Personel Listesi */}
                      <div className="space-y-1.5 max-h-[148px] overflow-y-auto pr-1 scrollbar-thin">
                      {staffList.map((st, idx) => {`;

const endTarget = `                          </div>
                        );
                      })}

                      {/* Sektöre Uygun Kadro Ekleme Combobox'ı */}`;

const endReplace = `                          </div>
                        );
                      })}
                      </div>

                      {/* Sektöre Uygun Kadro Ekleme Combobox'ı */}`;

const normContent = content.replace(/\r\n/g, '\n');
const normTarget = targetStr.replace(/\r\n/g, '\n');
const normEndTarget = endTarget.replace(/\r\n/g, '\n');

if (normContent.includes(normTarget) && normContent.includes(normEndTarget)) {
  let updated = normContent.replace(normTarget, replaceStr);
  updated = updated.replace(normEndTarget, endReplace);
  content = updated.replace(/\n/g, '\r\n');
  fs.writeFileSync(targetFile, content, 'utf8');
  console.log('Successfully added scroll wrapper around staffList');
} else {
  console.log('Failed to match targets for scroll wrapper');
}
