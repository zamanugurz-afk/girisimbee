const fs = require('fs');
const path = require('path');

const targetFile = path.join(process.cwd(), 'components', 'girisimco', 'home', 'HomeBusinessSetupAssistantSection.tsx');
let content = fs.readFileSync(targetFile, 'utf8');

// 4. Update handleUpdateStaffCount and add handleAddStaffFromPool / handleRemoveStaffRole
const handlerTarget = `  // Staff Count Handler
  const handleUpdateStaffCount = (index: number, delta: number) => {
    setStaffList((prev) =>
      prev.map((item, idx) => {
        if (idx !== index) return item;
        const newCount = Math.max(0, item.count + delta);
        return { ...item, count: newCount };
      })
    );
  };`;

const handlerReplacement = `  // Staff Count Handler
  const handleUpdateStaffCount = (index: number, delta: number) => {
    setStaffList((prev) => {
      const target = prev[index];
      if (!target) return prev;
      const newCount = target.count + delta;
      // Eğer kullanıcı tarafından eklenen ek bir personelse ve 0'a düşürülürse kadrodan kaldır
      if (target.isCustom && newCount <= 0) {
        return prev.filter((_, idx) => idx !== index);
      }
      return prev.map((item, idx) => {
        if (idx !== index) return item;
        return { ...item, count: Math.max(0, newCount) };
      });
    });
  };

  // Staff Pool Combobox Add Handler
  const handleAddStaffFromPool = (roleName: string) => {
    if (!roleName) return;
    const poolItem = AVAILABLE_STAFF_ROLES_POOL.find((r) => r.role === roleName);
    if (!poolItem) return;

    const newStaff: SetupStaffRole = {
      role: poolItem.role,
      count: 1,
      avgSalary: poolItem.avgSalary,
      isMandatory: false,
      allowOwnerFulfillment: false,
      description: poolItem.description,
      isCustom: true,
    };

    setStaffList((prev) => [...prev, newStaff]);
    setSelectedStaffPoolRole(''); // Combobox'ı başlangıçtaki boş duruma getir
  };

  // Staff Remove Handler
  const handleRemoveStaffRole = (index: number) => {
    setStaffList((prev) => prev.filter((_, idx) => idx !== index));
  };`;

if (!content.includes('handleAddStaffFromPool')) {
  // Normalize line endings for replacement
  const normContent = content.replace(/\r\n/g, '\n');
  const normTarget = handlerTarget.replace(/\r\n/g, '\n');
  if (normContent.includes(normTarget)) {
    const updatedNorm = normContent.replace(normTarget, handlerReplacement);
    content = updatedNorm.replace(/\n/g, '\r\n');
    console.log('4. Added handleAddStaffFromPool and updated handleUpdateStaffCount');
  } else {
    console.log('4. handlerTarget not matched');
  }
}

// 5. Update Staff rendering block
const renderTarget = `                      <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground block">
                        Önerilen Personel Kadrosu
                      </span>

                      {staffList.map((st, idx) => {
                        const isSelfOwner = st.count === 0 && st.allowOwnerFulfillment;
                        return (
                          <div
                            key={st.role}
                            className={cn(
                              'p-2.5 rounded-xl border space-y-1.5 shadow-xs',
                              isSelfOwner
                                ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-300'
                                : 'bg-white dark:bg-zinc-800/60 border-slate-200 dark:border-zinc-700'
                            )}
                          >
                            <div className="flex items-start justify-between gap-1.5">
                              <div>
                                <h4 className="text-xs font-bold text-slate-900 dark:text-zinc-100 leading-tight">
                                  {st.role}
                                </h4>
                                <span className="text-[10px] text-muted-foreground">
                                  Net: {formatCurrency(st.avgSalary)} (İşveren: {formatCurrency(Math.round(st.avgSalary * 1.48))})
                                </span>
                              </div>

                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => handleUpdateStaffCount(idx, -1)}
                                  className="w-5 h-5 rounded-md bg-slate-100 dark:bg-zinc-700 flex items-center justify-center text-xs"
                                >
                                  <Minus className="w-2.5 h-2.5" />
                                </button>
                                <span className="w-4 text-center text-xs font-bold">{st.count}</span>
                                <button
                                  type="button"
                                  onClick={() => handleUpdateStaffCount(idx, 1)}
                                  className="w-5 h-5 rounded-md bg-slate-100 dark:bg-zinc-700 flex items-center justify-center text-xs"
                                >
                                  <Plus className="w-2.5 h-2.5" />
                                </button>
                              </div>
                            </div>

                            {st.allowOwnerFulfillment && (
                              <button
                                type="button"
                                onClick={() => handleToggleStaffOwner(idx)}
                                className={cn(
                                  'w-full p-1 rounded-md text-[10px] font-bold text-left flex items-center gap-1',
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
                      })}`;

const renderReplacement = `                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground block">
                          Önerilen Personel Kadrosu
                        </span>
                        <span className="text-[10px] text-muted-foreground">
                          {staffList.filter((s) => s.count > 0).length} Aktif Pozisyon
                        </span>
                      </div>

                      {staffList.map((st, idx) => {
                        const isSelfOwner = st.count === 0 && st.allowOwnerFulfillment;
                        return (
                          <div
                            key={\`\${st.role}-\${idx}\`}
                            className={cn(
                              'p-2.5 rounded-xl border space-y-1.5 shadow-xs transition-all',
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

                      {/* Sektöre Uygun Kadro Ekleme Combobox'ı */}
                      <div className="pt-1.5 space-y-1">
                        <div className="relative">
                          <select
                            value={selectedStaffPoolRole}
                            onChange={(e) => {
                              const val = e.target.value;
                              if (val) {
                                handleAddStaffFromPool(val);
                              }
                            }}
                            className="w-full h-8.5 rounded-xl border border-dashed border-amber-500/60 dark:border-amber-500/40 bg-amber-50/30 dark:bg-amber-950/20 pl-2.5 pr-7 text-[11px] font-semibold text-slate-800 dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-amber-500/40 cursor-pointer transition-all hover:bg-amber-50/60 appearance-none"
                          >
                            <option value="" disabled className="text-muted-foreground font-normal">
                              + Kadroya Personel / Pozisyon Ekle...
                            </option>
                            {sectorSpecificStaffRoles.length > 0 && (
                              <optgroup label={\`\${activeTemplate.categoryGroup} Pozisyonları\`}>
                                {sectorSpecificStaffRoles.map((r) => (
                                  <option key={r.role} value={r.role}>
                                    {r.role} (Net: ₺{r.avgSalary.toLocaleString('tr-TR')})
                                  </option>
                                ))}
                              </optgroup>
                            )}
                            {universalStaffRoles.length > 0 && (
                              <optgroup label="Genel İşletme Pozisyonları (Temizlik, Kasiyer, Satış vb.)">
                                {universalStaffRoles.map((r) => (
                                  <option key={r.role} value={r.role}>
                                    {r.role} (Net: ₺{r.avgSalary.toLocaleString('tr-TR')})
                                  </option>
                                ))}
                              </optgroup>
                            )}
                          </select>
                          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-amber-600 dark:text-amber-400">
                            <UserPlus className="w-3.5 h-3.5" />
                          </div>
                        </div>
                        <span className="text-[9.5px] text-muted-foreground block px-0.5 leading-tight">
                          💡 Sektöre uygun ek personel seçebilir veya genel görevliler (Kasiyer, Temizlik, Satış) ekleyebilirsiniz.
                        </span>
                      </div>`;

if (!content.includes('selectedStaffPoolRole')) {
  console.log('Error: state was not added properly');
}

const normContent2 = content.replace(/\r\n/g, '\n');
const normTarget2 = renderTarget.replace(/\r\n/g, '\n');

if (normContent2.includes(normTarget2)) {
  const updatedNorm2 = normContent2.replace(normTarget2, renderReplacement);
  content = updatedNorm2.replace(/\n/g, '\r\n');
  console.log('5. Successfully updated staff rendering block with combobox');
} else {
  console.log('5. renderTarget not matched');
}

fs.writeFileSync(targetFile, content, 'utf8');
console.log('Wrote file completely.');
