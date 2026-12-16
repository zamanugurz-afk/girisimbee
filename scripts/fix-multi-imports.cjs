const fs = require('fs');
const path = require('path');

const targetPath = path.join(__dirname, '..', 'components', 'girisimco', 'home', 'HomeBusinessSetupAssistantSection.tsx');
let content = fs.readFileSync(targetPath, 'utf8');

// 1. Add PackagePlus if not present
if (!content.includes('PackagePlus,')) {
  content = content.replace(
    /UserPlus,/,
    'UserPlus,\n  PackagePlus,'
  );
}

// 2. Add imports for equipment pool and modals
const importRegex = /import\s+\{\s+AVAILABLE_STAFF_ROLES_POOL,\s+getSelectableStaffRolesForSector,\s+type PoolStaffRole,?\s+\}\s+from\s+'@\/features\/business-setup\/data\/available-staff-pool';/;

const newImports = `import {
  AVAILABLE_STAFF_ROLES_POOL,
  getSelectableStaffRolesForSector,
  type PoolStaffRole,
} from '@/features/business-setup/data/available-staff-pool';
import {
  AVAILABLE_EQUIPMENT_POOL,
  getSelectableEquipmentForSector,
  type PoolEquipmentItem,
} from '@/features/business-setup/data/available-equipment-pool';
import { StaffMultiSelectModal } from '@/features/business-setup/components/StaffMultiSelectModal';
import {
  EquipmentMultiSelectModal,
  type SelectedEquipmentWithQty,
} from '@/features/business-setup/components/EquipmentMultiSelectModal';`;

if (!content.includes('AVAILABLE_EQUIPMENT_POOL')) {
  if (importRegex.test(content)) {
    content = content.replace(importRegex, newImports);
    console.log('Successfully replaced available-staff-pool import with both pools and modals');
  } else {
    console.error('Could not match importRegex');
  }
}

// 3. Check if Step 3 header was replaced
const step3BtnCheck = 'onClick={() => setIsEquipmentModalOpen(true)}';
if (!content.includes(step3BtnCheck)) {
  console.log('Replacing Step 3 header...');
  // Find step 3 header
  content = content.replace(
    /<div className="flex items-center justify-between">\s*<div>\s*<span className="text-xs font-bold text-slate-900 dark:text-zinc-100 block">\s*Demirbaş & Ekipman Parkuru\s*<\/span>[\s\S]+?<\/Button>\s*<\/div>/,
    `<div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold text-slate-900 dark:text-zinc-100 block">
                        Demirbaş & Ekipman Parkuru
                      </span>
                      <span className="text-[10.5px] text-muted-foreground">
                        {m2} m² alana göre yangın tüpü ve klima adetleri mevzuata uygun hesaplanmıştır.
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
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

                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setIsAddingCustomEq(!isAddingCustomEq)}
                        className="h-7.5 px-2.5 rounded-xl text-xs font-semibold border-slate-200 dark:border-zinc-700 gap-1 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5 text-muted-foreground" />
                        <span>Manuel Yaz</span>
                      </Button>
                    </div>
                  </div>`
  );
}

// 4. Check if Step 5 button was replaced
if (!content.includes('Kadroya Pozisyon / Personel Ekle')) {
  console.log('Replacing Step 5 combobox with multi-select button...');
  // Find combobox block
  content = content.replace(
    /\{\/\* Sektöre Uygun Kadro Ekleme Combobox'ı \*\/\}[\s\S]+?<\/span>\s*<\/div>/,
    `{/* Şık Çoklu Personel Ekleme Butonu */}
                      <div className="pt-1">
                        <button
                          type="button"
                          onClick={() => setIsStaffModalOpen(true)}
                          className="w-full h-8.5 rounded-xl bg-gradient-to-r from-amber-500/10 via-amber-50/70 to-amber-500/10 hover:from-amber-500/20 hover:to-amber-500/25 border border-amber-300 dark:border-amber-700/60 text-amber-950 dark:text-amber-200 font-bold text-xs flex items-center justify-between px-3 shadow-xs transition-all duration-200 group hover:border-amber-500 cursor-pointer"
                        >
                          <div className="flex items-center gap-2">
                            <div className="w-5 h-5 rounded-lg bg-amber-500 text-white flex items-center justify-center shadow-2xs group-hover:scale-105 transition-transform">
                              <UserPlus className="w-3 h-3" />
                            </div>
                            <span className="font-bold text-[11px]">Kadroya Pozisyon / Personel Ekle</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-amber-700 dark:text-amber-300">
                            <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-md bg-amber-100 dark:bg-amber-950/80 border border-amber-300 dark:border-amber-700">
                              +{selectableStaffPool.length} Pozisyon
                            </span>
                            <span className="text-[10px] font-semibold text-amber-600 dark:text-amber-400">Çoklu Seç →</span>
                          </div>
                        </button>
                      </div>`
  );
}

fs.writeFileSync(targetPath, content, 'utf8');
console.log('Updated HomeBusinessSetupAssistantSection.tsx successfully');
