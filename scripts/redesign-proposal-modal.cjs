const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '..', 'features', 'merchant-proposals', 'components', 'ProposalCrmCockpitView.tsx');
let code = fs.readFileSync(filePath, 'utf8');

const oldModalStart = '{/* TEKLİF VERME MODALI (MESLEĞE GÖRE DİNAMİK ALANLAR) */}';
const oldModalEnd = '      )}' + '\n' + '    </div>';

const newModalCode = `{/* TEKLİF VERME MODALI — GENİŞLETİLMİŞ NİZAMLI & BASİT GÖSTERİM (2. RESİM KADAR FERAH KOKPİT DÜZENİ) */}
      {submitModal.isOpen && submitModal.job && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/65 p-3 sm:p-5 backdrop-blur-md animate-in fade-in overflow-y-auto">
          <div className="relative my-4 sm:my-6 w-full max-w-4xl xl:max-w-5xl rounded-3xl border border-slate-200/90 dark:border-zinc-800 bg-white/98 dark:bg-zinc-900/98 p-5 sm:p-7 lg:p-8 shadow-2xl backdrop-blur-xl max-h-[92vh] overflow-y-auto ring-1 ring-slate-900/5">
            
            {/* ========================================================================= */}
            {/* 1. ÜST BAŞLIK & TALEP KÜNYESİ (HEADER BAR)                                */}
            {/* ========================================================================= */}
            <div className="flex items-start justify-between border-b border-slate-100 dark:border-zinc-800/80 pb-4">
              <div className="space-y-1.5 min-w-0 pr-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-lg bg-amber-100/80 dark:bg-amber-950/60 px-2.5 py-0.5 text-xs font-mono font-bold text-amber-900 dark:text-amber-200 border border-amber-200/80 dark:border-amber-800/60">
                    {submitModal.job.referenceCode}
                  </span>
                  {currentModalConfig && (
                    <span className="rounded-lg bg-emerald-50 dark:bg-emerald-950/50 px-2.5 py-0.5 text-xs font-bold text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                      {currentModalConfig.badgeTitle}
                    </span>
                  )}
                  <span className="text-xs font-medium text-slate-500 dark:text-zinc-400 flex items-center gap-1">
                    <span>📍 {submitModal.job.city} / {submitModal.job.district}</span>
                    <span>•</span>
                    <span>🕒 Bugün</span>
                  </span>
                </div>
                
                <h3 className="text-lg sm:text-xl lg:text-2xl font-black text-slate-900 dark:text-white tracking-tight leading-snug">
                  {submitModal.job.jobTitle}
                </h3>

                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-zinc-400">
                  <span className="font-semibold text-slate-800 dark:text-zinc-200">Müşteri: {submitModal.job.customerName}</span>
                  <span>•</span>
                  <span>İletişim: {submitModal.job.maskedPhone}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSubmitModal((prev) => ({ ...prev, isOpen: false, job: null }))}
                className="rounded-full p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-zinc-800 hover:text-slate-700 dark:hover:text-zinc-200 transition-colors shrink-0 cursor-pointer"
                aria-label="Kapat"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* ========================================================================= */}
            {/* 2. FORM GÖVDESİ — İKİ SÜTUNLU NİZAMLI & FERAH KOKPİT DÜZENİ               */}
            {/* ========================================================================= */}
            <form onSubmit={handleSubmitQuote} className="mt-5 space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                
                {/* --------------------------------------------------------------------- */}
                {/* SOL SÜTUN (lg:col-span-5): MALİ PARAMETRELER, TUTAR & SÜREÇ           */}
                {/* --------------------------------------------------------------------- */}
                <div className="lg:col-span-5 space-y-4">
                  
                  {/* Yasal Taban Güvencesi Kartı */}
                  <div className="rounded-2xl border border-emerald-200/90 dark:border-emerald-800/80 bg-emerald-50/70 dark:bg-emerald-950/30 p-3.5 text-xs text-emerald-950 dark:text-emerald-200 space-y-2">
                    <div className="flex items-center gap-1.5 font-bold text-emerald-800 dark:text-emerald-300">
                      <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
                      <span>Yasal Asgari Taban Güvencesi (2026 Resmi Tarife)</span>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-2 pt-1 border-t border-emerald-200/60 dark:border-emerald-800/40">
                      <div className="bg-white/80 dark:bg-zinc-900/60 rounded-xl p-2 border border-emerald-100 dark:border-emerald-900/40">
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">Yasal Asgari Taban</span>
                        <span className="font-mono text-sm font-extrabold text-emerald-700 dark:text-emerald-400">
                          {submitModal.job.officialFloorFeeTRY.toLocaleString('tr-TR')} ₺
                        </span>
                      </div>
                      <div className="bg-white/80 dark:bg-zinc-900/60 rounded-xl p-2 border border-emerald-100 dark:border-emerald-900/40">
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">Bölge Piyasa Rayici</span>
                        <span className="font-mono text-sm font-extrabold text-slate-800 dark:text-zinc-200">
                          ~{submitModal.job.avgMarketRateTRY.toLocaleString('tr-TR')} ₺
                        </span>
                      </div>
                    </div>

                    <p className="text-[11px] leading-tight text-slate-600 dark:text-zinc-400 pt-0.5">
                      Yasal mevzuat ve haksız rekabet kuralları gereği bu hizmet için taban tutarın altında teklif verilemez.
                    </p>
                  </div>

                  {/* Teklif Tutarı Girişi */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-800 dark:text-zinc-200">
                      Teklif Tutarınız (TL / ₺) <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        min={submitModal.job.officialFloorFeeTRY}
                        value={submitModal.amount}
                        onChange={(e) => {
                          const val = e.target.value === '' ? '' : Number(e.target.value);
                          setSubmitModal((prev) => ({ ...prev, amount: val, error: undefined }));
                        }}
                        placeholder={'En az ' + submitModal.job.officialFloorFeeTRY + ' ₺'}
                        required
                        className="w-full h-12 rounded-2xl border-2 border-slate-200 dark:border-zinc-700 bg-slate-50/80 dark:bg-zinc-800/60 pl-4 pr-12 text-lg font-mono font-black text-slate-900 dark:text-white focus:border-amber-500 focus:bg-white dark:focus:bg-zinc-900 focus:outline-none focus:ring-2 focus:ring-amber-500/20 transition-all"
                      />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-base font-black text-slate-400">
                        ₺
                      </span>
                    </div>
                    
                    <div className="flex items-center justify-between text-[11px] font-medium text-slate-500 dark:text-zinc-400 px-1 pt-0.5">
                      <span className="flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                        Taban: {submitModal.job.officialFloorFeeTRY.toLocaleString('tr-TR')} ₺
                      </span>
                      <span>Ortalama: ~{submitModal.job.avgMarketRateTRY.toLocaleString('tr-TR')} ₺</span>
                    </div>
                  </div>

                  {/* Müsaitlik & Başlangıç */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-zinc-300">
                      {currentModalConfig?.availabilityLabel || 'Müsaitlik / Başlama Zamanı'}
                    </label>
                    <input
                      type="text"
                      value={submitModal.availabilityText}
                      onChange={(e) =>
                        setSubmitModal((prev) => ({ ...prev, availabilityText: e.target.value }))
                      }
                      placeholder={
                        currentModalConfig?.availabilityPlaceholder ||
                        'Örn: En geç 24 saat içinde veya randevu gününde'
                      }
                      className="w-full h-10 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50/80 dark:bg-zinc-800/60 px-3.5 text-xs sm:text-sm font-medium text-slate-800 dark:text-zinc-200 focus:border-amber-500 focus:bg-white dark:focus:bg-zinc-900 focus:outline-none focus:ring-1 focus:ring-amber-500"
                    />
                  </div>

                  {/* Hizmet Kapsamı & Temsil */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-zinc-300">
                      {currentModalConfig?.scopeLabel || 'Hizmet Kapsamı & Güvence'}
                    </label>
                    <select
                      value={submitModal.scopeOptionId}
                      onChange={(e) => {
                        const selectedOpt = currentModalConfig?.scopeOptions.find(
                          (o) => o.id === e.target.value,
                        );
                        setSubmitModal((prev) => ({
                          ...prev,
                          scopeOptionId: e.target.value,
                          scopeTitle: selectedOpt?.label || '',
                          warrantyMonths: selectedOpt?.warrantyMonths ?? 12,
                        }));
                      }}
                      className="w-full h-10 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50/80 dark:bg-zinc-800/60 px-3 text-xs sm:text-sm font-semibold text-slate-800 dark:text-zinc-200 focus:border-amber-500 focus:bg-white dark:focus:bg-zinc-900 focus:outline-none focus:ring-1 focus:ring-amber-500 cursor-pointer"
                    >
                      {currentModalConfig?.scopeOptions.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* --------------------------------------------------------------------- */}
                {/* SAĞ SÜTUN (lg:col-span-7): DAHİL EDİLEN HİZMETLER & MÜŞTERİ NOTU       */}
                {/* --------------------------------------------------------------------- */}
                <div className="lg:col-span-7 space-y-4 lg:border-l lg:border-slate-100 dark:lg:border-zinc-800/80 lg:pl-6">
                  
                  {/* Dahil Edilen Hizmetler (Dinamik Meslek Kontrol Listesi) */}
                  {currentModalConfig && currentModalConfig.includedServicesPresets.length > 0 && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-800 dark:text-zinc-200">
                          {currentModalConfig.includedServicesLabel}
                        </label>
                        <span className="text-[11px] font-bold text-amber-600 dark:text-amber-400">
                          {submitModal.includedServices.length} / {currentModalConfig.includedServicesPresets.length} Seçili
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {currentModalConfig.includedServicesPresets.map((preset) => {
                          const isChecked = submitModal.includedServices.includes(preset.label);
                          return (
                            <label
                              key={preset.id}
                              className={cn(
                                'flex items-start gap-2.5 rounded-2xl p-3 text-xs border cursor-pointer transition-all duration-200 select-none group',
                                isChecked
                                  ? 'bg-amber-50/90 dark:bg-amber-950/40 border-amber-400/90 dark:border-amber-500/80 text-amber-950 dark:text-amber-100 font-bold shadow-2xs'
                                  : 'bg-slate-50/80 dark:bg-zinc-800/50 border-slate-200/90 dark:border-zinc-700/80 text-slate-700 dark:text-zinc-300 hover:border-slate-300 dark:hover:border-zinc-600 hover:bg-slate-100/70',
                              )}
                            >
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setSubmitModal((prev) => ({
                                      ...prev,
                                      includedServices: [...prev.includedServices, preset.label],
                                    }));
                                  } else {
                                    setSubmitModal((prev) => ({
                                      ...prev,
                                      includedServices: prev.includedServices.filter(
                                        (s) => s !== preset.label,
                                      ),
                                    }));
                                  }
                                }}
                                className="mt-0.5 rounded text-amber-600 focus:ring-amber-500 w-4 h-4 cursor-pointer"
                              />
                              <span className="leading-snug">{preset.label}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Müşteri Notu (Dinamik Meslek Etiketi) */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-800 dark:text-zinc-200">
                      {currentModalConfig?.noteLabel || 'Müşteriye İletilecek Teklif Notu (Opsiyonel)'}
                    </label>
                    <textarea
                      rows={4}
                      value={submitModal.note}
                      onChange={(e) => setSubmitModal((prev) => ({ ...prev, note: e.target.value }))}
                      placeholder={
                        currentModalConfig?.notePlaceholder ||
                        'Kullanılacak malzemeler, dahil olan ek hizmetler veya şartlar...'
                      }
                      className="w-full rounded-2xl border border-slate-200 dark:border-zinc-700 bg-slate-50/80 dark:bg-zinc-800/60 p-3.5 text-xs sm:text-sm text-slate-800 dark:text-zinc-200 focus:border-amber-500 focus:bg-white dark:focus:bg-zinc-900 focus:outline-none focus:ring-1 focus:ring-amber-500 resize-none leading-relaxed transition-all"
                    />
                    <p className="text-[11px] text-muted-foreground">
                      ℹ️ Teklifiniz müşteriye anında SMS ve platform içi bildirim olarak şeffaf biçimde iletilir.
                    </p>
                  </div>
                </div>
              </div>

              {/* Hata Uyarısı */}
              {submitModal.error && (
                <div className="flex items-center gap-2 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 p-3.5 text-xs font-semibold text-rose-700 dark:text-rose-300 animate-in fade-in">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                  <span>{submitModal.error}</span>
                </div>
              )}

              {/* ========================================================================= */}
              {/* 3. ALT AKSİYON VE GÜVENLİK ÇUBUĞU (FOOTER BAR)                            */}
              {/* ========================================================================= */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-5 border-t border-slate-100 dark:border-zinc-800/80">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-zinc-400">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>2026 TBB / Meslek Odası Resmi Asgari Tarife Güvenceli</span>
                </div>

                <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
                  <button
                    type="button"
                    onClick={() => setSubmitModal((prev) => ({ ...prev, isOpen: false, job: null }))}
                    className="flex-1 sm:flex-none rounded-xl border border-slate-200 dark:border-zinc-700 px-5 py-2.5 text-xs font-bold text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800 transition cursor-pointer"
                  >
                    Vazgeç
                  </button>
                  <button
                    type="submit"
                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 dark:bg-amber-500 hover:bg-amber-600 dark:hover:bg-amber-400 px-6 py-2.5 text-xs font-extrabold text-white dark:text-slate-950 shadow-md hover:shadow-lg transition-all cursor-pointer"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>Teklifi İlet</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}`;

const normCode = code.replace(/\r\n/g, '\n');
const isCRLF = code.includes('\r\n');

if (normCode.indexOf(oldModalStart) !== -1) {
  const startIndex = normCode.indexOf(oldModalStart);
  const before = normCode.substring(0, startIndex);
  let updated = before + newModalCode;
  if (isCRLF) {
    updated = updated.replace(/\n/g, '\r\n');
  }
  fs.writeFileSync(filePath, updated, 'utf8');
  console.log('Successfully redesigned ProposalCrmCockpitView.tsx modal!');
} else {
  console.error('Could not find start marker in file.');
  process.exit(1);
}
