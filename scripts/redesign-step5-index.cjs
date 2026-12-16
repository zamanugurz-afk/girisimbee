const fs = require('fs');
const path = require('path');

const targetPath = path.resolve('components/girisimco/home/HomeBusinessSetupAssistantSection.tsx');
let content = fs.readFileSync(targetPath, 'utf8');

// 1. Add Building2, Users, Check to lucide-react imports if not present
if (!content.includes('Building2,')) {
  content = content.replace("  Printer,", "  Building2,\n  Users,\n  Check,\n  Printer,");
  console.log('Added icon imports');
}

// 2. Find markers
const startMarker = '{/* ADIM 5: ŞİRKET TÜRÜ';
const endMarker = '{/* ADIM 6: FİZİBİLİTE';

const startIdx = content.indexOf(startMarker);
const endIdx = content.indexOf(endMarker);

console.log('startIdx:', startIdx, 'endIdx:', endIdx);

if (startIdx === -1 || endIdx === -1) {
  console.error('Markers not found!');
  process.exit(1);
}

// Find previous separator before startMarker
const prevSep = content.lastIndexOf('{/* -----', startIdx);
console.log('prevSep:', prevSep);

const newStep5Content = `{/* --------------------------------------------------------------- */}
              {/* ADIM 5: ŞİRKET TÜRÜ, ERP, PERSONEL & RUHSAT (YENİLENMİŞ YÖNETİCİ ARAYÜZÜ) */}
              {/* --------------------------------------------------------------- */}
              {activeStep === 5 && (
                <div className="space-y-3">
                  {/* 1. Şirket Türü & Yasal Kuruluş Modeli */}
                  <div className="p-3 sm:p-3.5 rounded-2xl bg-white dark:bg-zinc-800/90 border border-slate-200/90 dark:border-zinc-700/80 shadow-xs space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-lg bg-blue-50 dark:bg-blue-950/60 border border-blue-200/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                          <Building2 className="w-3.5 h-3.5" />
                        </div>
                        <span className="text-xs font-bold text-slate-900 dark:text-zinc-100">
                          Yasal Şirket Türü & Resmi Kuruluş
                        </span>
                      </div>
                      <span className="text-xs font-black text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 px-2.5 py-0.5 rounded-full border border-blue-200/80 dark:border-blue-800/60">
                        Kuruluş Masrafı: {formatCurrency(calculationResult.companyFormationTotal)}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {(['sahis', 'limited', 'anonim'] as CompanyType[]).map((t) => {
                        const preset = COMPANY_FORMATION_PRESETS[t];
                        const isSelected = companyType === t;
                        return (
                          <button
                            key={t}
                            type="button"
                            onClick={() => setCompanyType(t)}
                            className={cn(
                              'p-2.5 rounded-xl border text-left transition-all space-y-1 cursor-pointer',
                              isSelected
                                ? 'bg-blue-50/40 dark:bg-blue-950/20 border-blue-600 dark:border-blue-500 shadow-xs ring-1.5 ring-blue-500/30'
                                : 'bg-slate-50/50 dark:bg-zinc-900/40 border-slate-200/80 dark:border-zinc-700/60 hover:border-slate-300 hover:bg-white'
                            )}
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-xs font-bold text-slate-900 dark:text-zinc-100">
                                {preset.label.split('(')[0].trim()}
                              </span>
                              {isSelected ? (
                                <span className="w-4 h-4 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0">
                                  <Check className="w-2.5 h-2.5 stroke-[3]" />
                                </span>
                              ) : (
                                <span className="w-4 h-4 rounded-full border border-slate-300 dark:border-zinc-600 shrink-0" />
                              )}
                            </div>
                            <p className="text-[10px] text-muted-foreground leading-tight">{preset.badge}</p>
                            <p className="text-xs font-black text-blue-700 dark:text-blue-300 mt-1">
                              {formatCurrency(preset.totalInitialCost)}
                            </p>
                          </button>
                        );
                      })}
                    </div>

                    {/* Seçilen Şirket Türü Masraf Dökümü */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-slate-100 dark:border-zinc-700/50 text-[10px]">
                      <div className="flex items-center justify-between text-slate-600 dark:text-zinc-400 bg-slate-50 dark:bg-zinc-900/30 px-2 py-1 rounded-lg">
                        <span>Sicil & MERSİS:</span>
                        <span className="font-bold text-slate-900 dark:text-zinc-200">{formatCurrency(calculationResult.companyRegistrationCost)}</span>
                      </div>
                      <div className="flex items-center justify-between text-slate-600 dark:text-zinc-400 bg-slate-50 dark:bg-zinc-900/30 px-2 py-1 rounded-lg">
                        <span>Noter & Evraklar:</span>
                        <span className="font-bold text-slate-900 dark:text-zinc-200">{formatCurrency(calculationResult.notaryAndOfficialDocsCost)}</span>
                      </div>
                      <div className="flex items-center justify-between text-slate-600 dark:text-zinc-400 bg-slate-50 dark:bg-zinc-900/30 px-2 py-1 rounded-lg">
                        <span>SMMM Açılış Bedeli:</span>
                        <span className="font-bold text-slate-900 dark:text-zinc-200">{formatCurrency(calculationResult.accountantSetupFee)}</span>
                      </div>
                    </div>
                  </div>

                  {/* 2. Sektörel ERP & Bulut Yazılım Lisansı */}
                  {activeTemplate.softwareLicenseCost && (
                    <div className="p-2.5 sm:p-3 rounded-2xl bg-white dark:bg-zinc-800/90 border border-slate-200/90 dark:border-zinc-700/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 transition-all">
                      <div className="flex items-start sm:items-center gap-2.5 min-w-0 flex-1">
                        <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200/70 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                          <Laptop className="w-4 h-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4
                              className="text-xs font-bold text-slate-900 dark:text-zinc-100 leading-tight"
                              title={activeTemplate.softwareLicenseCost.name}
                            >
                              {activeTemplate.softwareLicenseCost.name}
                            </h4>
                            <span className="text-[9.5px] font-bold px-1.5 py-0.2 rounded-md bg-indigo-100 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 shrink-0">
                              Yıllık Lisans
                            </span>
                          </div>
                          <p className="text-[10.5px] text-muted-foreground mt-0.5 leading-snug">
                            Yıllık Lisans: <strong className="text-indigo-700 dark:text-indigo-300 font-bold">{formatCurrency(activeTemplate.softwareLicenseCost.annual)}</strong> • Aylık Bulut Bakımı: <strong className="text-slate-700 dark:text-zinc-300 font-bold">{formatCurrency(activeTemplate.softwareLicenseCost.monthlyMaintenance)}</strong>
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setIncludeSoftwareLicense(!includeSoftwareLicense)}
                        className={cn(
                          'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer transition-all shadow-2xs shrink-0 self-start sm:self-auto',
                          includeSoftwareLicense
                            ? 'bg-indigo-600 text-white border-indigo-600 hover:bg-indigo-700'
                            : 'bg-slate-50 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 border-slate-200 dark:border-zinc-700 hover:border-slate-300'
                        )}
                      >
                        <CheckCircle2 className={cn('w-3.5 h-3.5', includeSoftwareLicense ? 'text-white' : 'text-slate-400')} />
                        <span>{includeSoftwareLicense ? 'Lisans Dahil' : 'Lisansı Dahil Et'}</span>
                      </button>
                    </div>
                  )}

                  {/* 3. Operasyonel Kadro & Resmi Ruhsat Harçları (2 Eşit, Düzenli Panel) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {/* Sol Panel: Operasyonel Personel Kadrosu */}
                    <div className="p-3 rounded-2xl bg-white dark:bg-zinc-800/90 border border-slate-200/90 dark:border-zinc-700/80 shadow-xs flex flex-col justify-between space-y-2">
                      <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-zinc-700/60 gap-1.5">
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
                          <span>Kadro Ekle</span>
                          <span className="text-[9px] font-extrabold px-1.5 py-0.2 rounded-full bg-white/20 text-white ml-0.5">
                            +{selectableStaffPool.length}
                          </span>
                        </Button>
                      </div>

                      {/* Personel Listesi */}
                      <div className="space-y-2 min-h-[90px] max-h-[145px] overflow-y-auto pr-1 scrollbar-thin">
                        {staffList.length === 0 && (
                          <div className="p-3 rounded-xl border border-dashed border-slate-200 dark:border-zinc-700 text-center text-xs text-muted-foreground">
                            Henüz kadro eklenmedi. Yukarıdaki <strong>Kadro Ekle</strong> butonundan pozisyon seçebilirsiniz.
                          </div>
                        )}
                        {staffList.map((st, idx) => {
                          const isSelfOwner = st.count === 0 && st.allowOwnerFulfillment;
                          return (
                            <div
                              key={\`\${st.role}-\${idx}\`}
                              className={cn(
                                'p-2.5 rounded-xl border space-y-1.5 shadow-2xs transition-all',
                                isSelfOwner
                                  ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-700'
                                  : st.isCustom
                                  ? 'bg-blue-50/30 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800'
                                  : 'bg-slate-50/50 dark:bg-zinc-900/40 border-slate-200/80 dark:border-zinc-700/60'
                              )}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <h4 className="text-xs font-bold text-slate-900 dark:text-zinc-100 leading-tight truncate">
                                      {st.role}
                                    </h4>
                                    {st.isCustom && (
                                      <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-blue-100 dark:bg-blue-900/60 text-blue-800 dark:text-blue-300">
                                        İlave
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-[10px] text-muted-foreground mt-0.5">
                                    Net: <strong className="text-slate-800 dark:text-zinc-200 font-semibold">{formatCurrency(st.avgSalary)}</strong>
                                    <span className="text-slate-400 dark:text-zinc-500 ml-1">(İşveren: {formatCurrency(Math.round(st.avgSalary * 1.48))})</span>
                                  </p>
                                </div>

                                <div className="flex items-center gap-1 shrink-0 bg-white dark:bg-zinc-800 p-0.5 rounded-lg border border-slate-200 dark:border-zinc-700 shadow-2xs">
                                  <button
                                    type="button"
                                    onClick={() => handleUpdateStaffCount(idx, -1)}
                                    className="w-5 h-5 rounded-md hover:bg-slate-100 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-200 flex items-center justify-center text-xs transition-colors"
                                    title="Azalt"
                                  >
                                    <Minus className="w-2.5 h-2.5" />
                                  </button>
                                  <span className="w-4 text-center text-xs font-black tabular-nums">{st.count}</span>
                                  <button
                                    type="button"
                                    onClick={() => handleUpdateStaffCount(idx, 1)}
                                    className="w-5 h-5 rounded-md hover:bg-slate-100 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-200 flex items-center justify-center text-xs transition-colors"
                                    title="Artır"
                                  >
                                    <Plus className="w-2.5 h-2.5" />
                                  </button>

                                  {st.isCustom && (
                                    <button
                                      type="button"
                                      onClick={() => handleRemoveStaffRole(idx)}
                                      className="w-5 h-5 ml-0.5 rounded-md text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center justify-center text-xs transition-colors"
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
                                    'w-full py-1 px-2 rounded-lg text-[10px] font-bold text-left flex items-center justify-between transition-all border cursor-pointer',
                                    isSelfOwner
                                      ? 'bg-emerald-100/70 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200 border-emerald-300 dark:border-emerald-700'
                                      : 'bg-white dark:bg-zinc-800 text-slate-600 dark:text-zinc-400 border-slate-200/80 dark:border-zinc-700 hover:bg-slate-50'
                                  )}
                                >
                                  <span className="flex items-center gap-1.5">
                                    <CheckCircle2 className={cn('w-3 h-3 shrink-0', isSelfOwner ? 'text-emerald-600' : 'text-slate-400')} />
                                    <span>{isSelfOwner ? 'Belge Sahibi Sizsiniz (₺0 Maaş)' : 'Bu görevi kendim yürüteceğim'}</span>
                                  </span>
                                  <span className="text-[9.5px] font-extrabold underline underline-offset-2">
                                    {isSelfOwner ? 'Maaş Düşürüldü' : 'Seç'}
                                  </span>
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Sağ Panel: Resmi Ruhsat & İzin Harçları */}
                    <div className="p-3 rounded-2xl bg-white dark:bg-zinc-800/90 border border-slate-200/90 dark:border-zinc-700/80 shadow-xs flex flex-col justify-between space-y-2">
                      <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-zinc-700/60 gap-1.5">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <Scale className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                          <span className="text-xs font-bold text-slate-900 dark:text-zinc-100 truncate">
                            Resmi Ruhsat & İzin Harçları
                          </span>
                        </div>
                        <span className="text-[10px] font-bold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 px-2 py-0.5 rounded-full border border-amber-200/80 dark:border-amber-800/60 shrink-0">
                          Toplam: {formatCurrency(legalFeesList.filter((f) => f.selected).reduce((sum, f) => sum + f.cost, 0))}
                        </span>
                      </div>

                      {/* Harçlar Listesi */}
                      <div className="space-y-1.5 min-h-[90px] max-h-[145px] overflow-y-auto pr-1 scrollbar-thin">
                        {legalFeesList.map((fee, idx) => (
                          <label
                            key={fee.name}
                            className={cn(
                              'p-2.5 rounded-xl border flex items-center justify-between gap-2.5 cursor-pointer transition-all shadow-2xs',
                              fee.selected
                                ? 'bg-amber-50/30 dark:bg-amber-950/20 border-amber-300/80 dark:border-amber-700/60'
                                : 'bg-slate-50/40 dark:bg-zinc-900/30 border-slate-200/70 dark:border-zinc-800 opacity-60 hover:opacity-100'
                            )}
                          >
                            <div className="flex items-center gap-2 min-w-0 flex-1">
                              <input
                                type="checkbox"
                                checked={fee.selected}
                                onChange={() => handleToggleLegalFee(idx)}
                                className="rounded text-amber-500 focus:ring-amber-500 w-3.5 h-3.5 accent-amber-500 shrink-0 cursor-pointer"
                              />
                              <span className="text-xs font-bold text-slate-900 dark:text-zinc-100 leading-snug line-clamp-1" title={fee.name}>
                                {fee.name}
                              </span>
                            </div>

                            <span className="text-xs font-black text-slate-900 dark:text-zinc-100 shrink-0 tabular-nums">
                              {formatCurrency(fee.cost)}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              `;

// Replace from prevSep up to endMarker
content = content.substring(0, prevSep) + newStep5Content + content.substring(endMarker);
fs.writeFileSync(targetPath, content, 'utf8');
console.log('SUCCESS: Step 5 cleanly replaced using slice/substring!');
