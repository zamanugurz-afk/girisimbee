const fs = require('fs');
const path = require('path');

const targetPath = path.resolve('components/girisimco/home/HomeBusinessSetupAssistantSection.tsx');
let content = fs.readFileSync(targetPath, 'utf8');

// Fine-tune Left Panel Header and Card padding
const oldLeftPanelHeader = `<div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-zinc-700/60 gap-1.5">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <Users className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                          <span className="text-xs font-bold text-slate-900 dark:text-zinc-100 truncate">
                            Personel Kadrosu
                          </span>
                          <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-slate-100 dark:bg-zinc-700 text-slate-600 dark:text-zinc-300 shrink-0">
                            {staffList.filter((s) => s.count > 0).length} Aktif
                          </span>
                        </div>

                        <Button
                          type="button"
                          size="sm"
                          onClick={() => setIsStaffModalOpen(true)}
                          className="h-6.5 px-2.5 rounded-full text-[10.5px] font-bold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-2xs gap-1 cursor-pointer ring-1 ring-blue-500/40 transition-all hover:scale-105 shrink-0"
                        >
                          <UserPlus className="w-3 h-3" />
                          <span>Sektörel Kadro Ekle</span>
                          <span className="text-[9px] font-extrabold px-1.5 py-0.2 rounded-full bg-white/20 text-white ml-0.5">
                            +{selectableStaffPool.length}
                          </span>
                        </Button>
                      </div>`;

const newLeftPanelHeader = `<div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-zinc-700/60 gap-1.5">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <Users className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                          <span className="text-xs font-bold text-slate-900 dark:text-zinc-100">
                            Kadro & Personel
                          </span>
                          <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-slate-100 dark:bg-zinc-700 text-slate-600 dark:text-zinc-300 shrink-0">
                            {staffList.filter((s) => s.count > 0).length}
                          </span>
                        </div>

                        <Button
                          type="button"
                          size="sm"
                          onClick={() => setIsStaffModalOpen(true)}
                          className="h-6.5 px-2.5 rounded-full text-[10.5px] font-bold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-2xs gap-1 cursor-pointer ring-1 ring-blue-500/40 transition-all hover:scale-105 shrink-0"
                        >
                          <UserPlus className="w-3 h-3" />
                          <span>Kadro Ekle</span>
                          <span className="text-[9px] font-extrabold px-1.5 py-0.2 rounded-full bg-white/20 text-white ml-0.5">
                            +{selectableStaffPool.length}
                          </span>
                        </Button>
                      </div>`;

// Fine-tune Right Panel Header
const oldRightPanelHeader = `<div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-zinc-700/60 gap-1.5">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <Scale className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                          <span className="text-xs font-bold text-slate-900 dark:text-zinc-100 truncate">
                            Resmi Ruhsat & İzin Harçları
                          </span>
                        </div>
                        <span className="text-[10px] font-bold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 px-2 py-0.5 rounded-full border border-amber-200/80 dark:border-amber-800/60 shrink-0">
                          Toplam: {formatCurrency(legalFeesList.filter((f) => f.selected).reduce((sum, f) => sum + f.cost, 0))}
                        </span>
                      </div>`;

const newRightPanelHeader = `<div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-zinc-700/60 gap-1.5">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <Scale className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                          <span className="text-xs font-bold text-slate-900 dark:text-zinc-100">
                            Ruhsat & Harçlar
                          </span>
                        </div>
                        <span className="text-[10.5px] font-bold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 px-2 py-0.5 rounded-full border border-amber-200/80 dark:border-amber-800/60 shrink-0">
                          Toplam: {formatCurrency(legalFeesList.filter((f) => f.selected).reduce((sum, f) => sum + f.cost, 0))}
                        </span>
                      </div>`;

// Increase list max-h and card comfort
const oldListCls = 'min-h-[90px] max-h-[145px] overflow-y-auto pr-1 scrollbar-thin';
const newListCls = 'min-h-[110px] max-h-[160px] overflow-y-auto pr-1 scrollbar-thin';

content = content.replace(oldLeftPanelHeader, newLeftPanelHeader);
content = content.replace(oldRightPanelHeader, newRightPanelHeader);
content = content.replaceAll(oldListCls, newListCls);

fs.writeFileSync(targetPath, content, 'utf8');
console.log('Successfully fine-tuned headers and list heights!');
