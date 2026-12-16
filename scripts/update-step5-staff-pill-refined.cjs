const fs = require('fs');
const path = require('path');

const targetPath = path.resolve('components/girisimco/home/HomeBusinessSetupAssistantSection.tsx');
let content = fs.readFileSync(targetPath, 'utf8');

// Replace the Personel column in Step 5 with clean header + list + pill button
const oldPersonelRegex = /\{\/\* Personel \*\/\}\s*<div className="space-y-2">[\s\S]*?\{\/\* Harçlar \*\/\}/;

const newPersonelBlock = `{/* Personel */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground block">
                          Önerilen Personel Kadrosu
                        </span>
                        <span className="text-[10px] text-muted-foreground">
                          {staffList.filter((s) => s.count > 0).length} Aktif Pozisyon
                        </span>
                      </div>

                      {/* Kaydırılabilir Personel Listesi */}
                      <div className="space-y-1.5 max-h-[85px] overflow-y-auto pr-1 scrollbar-thin">
                        {staffList.length === 0 && (
                          <div className="p-3 rounded-xl border border-dashed border-slate-200 dark:border-zinc-700 text-center text-xs text-muted-foreground">
                            Henüz kadro eklenmedi. Aşağıdaki <strong>Sektörel Kadro Ekle</strong> butonundan dilediğiniz pozisyonları ekleyebilirsiniz.
                          </div>
                        )}
                      {staffList.map((st, idx) => {
                        const isSelfOwner = st.count === 0 && st.allowOwnerFulfillment;
                        return (
                          <div
                            key={\`\${st.role}-\${idx}\`}
                            className={cn(
                              'p-2 rounded-xl border space-y-1 shadow-xs transition-all',
                              isSelfOwner
                                ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-300'
                                : st.isCustom
                                ? 'bg-amber-50/30 dark:bg-amber-950/20 border-amber-300 dark:border-amber-800'
                                : 'bg-white dark:bg-zinc-800/60 border-slate-200 dark:border-zinc-700'
                            )}
                          >
                            <div className="flex items-start justify-between gap-1.5">
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <h4 className="text-xs font-bold text-slate-900 dark:text-zinc-100 leading-tight">
                                    {st.role}
                                  </h4>
                                  {st.isCustom && (
                                    <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-700">
                                      İlave Kadro
                                    </span>
                                  )}
                                </div>
                                <span className="text-[10px] text-muted-foreground block mt-0.5">
                                  Net: {formatCurrency(st.avgSalary)} (İşveren: {formatCurrency(Math.round(st.avgSalary * 1.48))})
                                </span>
                              </div>

                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => handleUpdateStaffCount(idx, -1)}
                                  className="w-5 h-5 rounded-md bg-slate-100 dark:bg-zinc-700 hover:bg-slate-200 dark:hover:bg-zinc-600 flex items-center justify-center text-xs transition-colors"
                                  title="Azalt"
                                >
                                  <Minus className="w-2.5 h-2.5" />
                                </button>
                                <span className="w-4 text-center text-xs font-bold">{st.count}</span>
                                <button
                                  type="button"
                                  onClick={() => handleUpdateStaffCount(idx, 1)}
                                  className="w-5 h-5 rounded-md bg-slate-100 dark:bg-zinc-700 hover:bg-slate-200 dark:hover:bg-zinc-600 flex items-center justify-center text-xs transition-colors"
                                  title="Artır"
                                >
                                  <Plus className="w-2.5 h-2.5" />
                                </button>

                                {st.isCustom && (
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveStaffRole(idx)}
                                    className="w-5 h-5 ml-1 rounded-md bg-rose-50 dark:bg-rose-950/40 text-rose-600 hover:bg-rose-100 dark:hover:bg-rose-900/60 flex items-center justify-center text-xs transition-colors"
                                    title="Kadrodan Kaldır"
                                  >
                                    <Trash2 className="w-2.5 h-2.5" />
                                  </button>
                                )}
                              </div>
                            </div>

                            {st.allowOwnerFulfillment && (
                              <button
                                type="button"
                                onClick={() => handleToggleStaffOwner(idx)}
                                className={cn(
                                  'w-full p-1 rounded-md text-[10px] font-bold text-left flex items-center gap-1 transition-colors',
                                  isSelfOwner
                                    ? 'bg-emerald-500/20 text-emerald-800 dark:text-emerald-300'
                                    : 'bg-slate-100 dark:bg-zinc-700 text-slate-700 dark:text-zinc-300'
                                )}
                              >
                                <CheckCircle2 className="w-3 h-3 shrink-0" />
                                <span>{isSelfOwner ? '✓ Belge Sahibi Sizsiniz (₺0)' : 'Bu görevi kendim yürüteceğim'}</span>
                              </button>
                            )}
                          </div>
                        );
                      })}
                      </div>

                      {/* Sektörel Kadro Ekle Hap Butonu (Adım 3 İle Birebir Uyumlu Format) */}
                      <div className="pt-1">
                        <button
                          type="button"
                          onClick={() => setIsStaffModalOpen(true)}
                          className="w-full h-8 rounded-full text-xs font-bold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-xs flex items-center justify-center gap-1.5 cursor-pointer ring-1 ring-blue-500/40 transition-all hover:scale-[1.01]"
                        >
                          <UserPlus className="w-3.5 h-3.5" />
                          <span>Sektörel Kadro Ekle</span>
                          <span className="text-[10px] font-extrabold px-1.5 py-0.2 rounded-full bg-white/20 text-white ml-0.5">
                            +{selectableStaffPool.length}
                          </span>
                        </button>
                      </div>
                    </div>

                    {/* Harçlar */}`;

if (!oldPersonelRegex.test(content)) {
  console.error('ERROR: oldPersonelRegex not matched!');
  process.exit(1);
}

content = content.replace(oldPersonelRegex, newPersonelBlock);
fs.writeFileSync(targetPath, content, 'utf8');
console.log('SUCCESS: Personel column updated with full title and pill button below the list!');
