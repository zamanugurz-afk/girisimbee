const fs = require('fs');
const path = require('path');

const UNIFIED_CONTAINER_CLASS = 'relative rounded-3xl border-2 border-slate-200/90 dark:border-zinc-800 bg-white/90 dark:bg-zinc-900/80 p-4 sm:p-5 lg:px-6 lg:py-4.5 shadow-xl backdrop-blur-md overflow-hidden ring-1 ring-slate-100 dark:ring-white/5 lg:h-[704px] flex flex-col justify-between';

// 1. HomeInvestmentRadarSection.tsx
const radarFile = path.join(__dirname, '..', 'components', 'girisimco', 'home', 'HomeInvestmentRadarSection.tsx');
let radarContent = fs.readFileSync(radarFile, 'utf8');

radarContent = radarContent.replace(
  /className="relative rounded-3xl border-2 border-slate-200\/90 dark:border-zinc-800 bg-white\/90 dark:bg-zinc-900\/80 p-4 sm:p-5 lg:p-6 shadow-xl backdrop-blur-md overflow-hidden ring-1 ring-slate-100 dark:ring-white\/5 lg:h-\[688px\] flex flex-col justify-between"/,
  `className="${UNIFIED_CONTAINER_CLASS}"`
);
fs.writeFileSync(radarFile, radarContent, 'utf8');
console.log('✓ Equalized HomeInvestmentRadarSection.tsx container to lg:h-[704px]');

// 2. HomeLegalAssistantSection.tsx
const legalFile = path.join(__dirname, '..', 'components', 'girisimco', 'legal-assistant', 'HomeLegalAssistantSection.tsx');
let legalContent = fs.readFileSync(legalFile, 'utf8');

legalContent = legalContent.replace(
  'lg:h-[688px] flex flex-col justify-between',
  'lg:h-[704px] flex flex-col justify-between'
);
fs.writeFileSync(legalFile, legalContent, 'utf8');
console.log('✓ Equalized HomeLegalAssistantSection.tsx container to lg:h-[704px]');

// 3. HomeGrantsIncentivesSection.tsx
const grantsFile = path.join(__dirname, '..', 'components', 'girisimco', 'grants-incentives', 'HomeGrantsIncentivesSection.tsx');
let grantsContent = fs.readFileSync(grantsFile, 'utf8');

grantsContent = grantsContent.replace(
  /className="relative rounded-3xl border-2 border-slate-200\/90 dark:border-zinc-800 bg-white\/90 dark:bg-zinc-900\/80 p-4 sm:p-5 lg:p-6 shadow-xl backdrop-blur-md overflow-hidden ring-1 ring-slate-100 dark:ring-white\/5 lg:h-\[688px\] flex flex-col justify-between"/,
  `className="${UNIFIED_CONTAINER_CLASS}"`
);

// Optimize middle column cards and spacing in Grants
grantsContent = grantsContent.replace(
  '<div className="lg:col-span-6 flex flex-col justify-between space-y-4 lg:h-full">',
  '<div className="lg:col-span-6 flex flex-col justify-between space-y-2 lg:h-full">'
);

grantsContent = grantsContent.replace(
  '{/* ADIM 1: FERAH 2x3 MESLEK IZGARASI VE NACE EŞLEŞTİRİCİ */}\n            {currentStepId === 1 && (\n              <div className="space-y-3.5">',
  '{/* ADIM 1: FERAH 2x3 MESLEK IZGARASI VE NACE EŞLEŞTİRİCİ */}\n            {currentStepId === 1 && (\n              <div className="space-y-2.5">'
);

grantsContent = grantsContent.replace(
  "'p-3.5 sm:p-4 rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between select-none relative min-h-[148px]',",
  "'p-2 sm:p-2.5 rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between select-none relative min-h-[116px]',"
);

grantsContent = grantsContent.replace(
  '<span className="text-2xl sm:text-3xl">{sec.emoji}</span>',
  '<span className="text-xl sm:text-2xl">{sec.emoji}</span>'
);

grantsContent = grantsContent.replace(
  '<h4 className="text-sm font-bold text-slate-900 dark:text-zinc-100 leading-snug line-clamp-1">\n                              {sec.sectorName}\n                            </h4>\n                            <span className="text-[11px] text-muted-foreground block line-clamp-1 mt-0.5">',
  '<h4 className="text-xs sm:text-[13px] font-bold text-slate-900 dark:text-zinc-100 leading-snug line-clamp-1">\n                              {sec.sectorName}\n                            </h4>\n                            <span className="text-[10px] text-muted-foreground block line-clamp-1 mt-0.5">'
);

grantsContent = grantsContent.replace(
  '<div className="pt-2 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between gap-3">',
  '<div className="pt-2 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between gap-3 shrink-0">'
);

fs.writeFileSync(grantsFile, grantsContent, 'utf8');
console.log('✓ Equalized HomeGrantsIncentivesSection.tsx container to lg:h-[704px] and optimized cards');
