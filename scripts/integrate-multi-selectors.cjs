const fs = require('fs');
const path = require('path');

const targetPath = path.join(__dirname, '..', 'components', 'girisimco', 'home', 'HomeBusinessSetupAssistantSection.tsx');
let content = fs.readFileSync(targetPath, 'utf8');

// 1. Add PackagePlus to lucide-react imports if missing
if (!content.includes('PackagePlus,')) {
  content = content.replace(
    'UserPlus,',
    'UserPlus,\n  PackagePlus,'
  );
}

// 2. Add imports for equipment pool and modals
const oldImportAnchor = "import {\n  AVAILABLE_STAFF_ROLES_POOL,\n  getSelectableStaffRolesForSector,\n  type PoolStaffRole,\n} from '@/features/business-setup/data/available-staff-pool';";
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
  content = content.replace(oldImportAnchor, newImports);
}

// 3. Add modal state & selectableEquipmentPool memo
const oldStateAnchor = "const [selectedStaffPoolRole, setSelectedStaffPoolRole] = useState<string>('');";
const newStateBlock = `const [selectedStaffPoolRole, setSelectedStaffPoolRole] = useState<string>('');
  const [isStaffModalOpen, setIsStaffModalOpen] = useState<boolean>(false);
  const [isEquipmentModalOpen, setIsEquipmentModalOpen] = useState<boolean>(false);

  // Sektöre uygun ek demirbaş havuzu
  const selectableEquipmentPool = useMemo(() => {
    return getSelectableEquipmentForSector(activeTemplate.categoryGroup, equipmentList);
  }, [activeTemplate.categoryGroup, equipmentList]);`;

if (!content.includes('isStaffModalOpen')) {
  content = content.replace(oldStateAnchor, newStateBlock);
}

// 4. Add handlers for multi-add staff and equipment
const oldHandlerAnchor = '// Staff Pool Combobox Add Handler';
const newHandlers = `// Çoklu Personel Ekleme Handler (Multi-Select Modal)
  const handleAddMultipleStaffFromPool = (roles: PoolStaffRole[]) => {
    if (!roles || roles.length === 0) return;
    setStaffList((prev) => {
      const existingRoles = new Set(prev.map((s) => s.role.trim().toLowerCase()));
      const newStaffRoles: SetupStaffRole[] = roles
        .filter((r) => !existingRoles.has(r.role.trim().toLowerCase()))
        .map((poolItem) => ({
          role: poolItem.role,
          count: 1,
          avgSalary: poolItem.avgSalary,
          isMandatory: false,
          allowOwnerFulfillment: false,
          description: poolItem.description,
          isCustom: true,
        }));
      return [...prev, ...newStaffRoles];
    });
  };

  // Çoklu Demirbaş & Ekipman Ekleme Handler (Multi-Select Modal)
  const handleAddMultipleEquipmentsFromPool = (selected: SelectedEquipmentWithQty[]) => {
    if (!selected || selected.length === 0) return;
    setEquipmentList((prev) => {
      const existingNames = new Set(prev.map((e) => e.name.trim().toLowerCase()));
      const newEquipments: (SetupEquipment & { selected: boolean; qty: number })[] = selected
        .filter(({ item }) => !existingNames.has(item.name.trim().toLowerCase()))
        .map(({ item, qty }) => ({
          id: \`pool-eq-\${item.id}-\${Date.now()}-\${Math.random().toString(36).substr(2, 4)}\`,
          name: item.name,
          category: item.category,
          unitCost: item.unitCost,
          defaultQty: qty,
          minQty: 0,
          isLocked: false,
          unitLabel: item.unitLabel,
          description: item.description,
          isCustom: true,
          selected: true,
          qty: qty,
        }));
      return [...newEquipments, ...prev];
    });
  };

  // Staff Pool Combobox Add Handler`;

if (!content.includes('handleAddMultipleStaffFromPool')) {
  content = content.replace(oldHandlerAnchor, newHandlers);
}

// 5. Update Step 3 Header with Sektörel Ekipman Ekle button
const oldStep3HeaderRegex = /<div className="flex items-center justify-between">\s+<div>\s+<span className="text-xs font-bold text-slate-900 dark:text-zinc-100 block">\s+Demirbaş & Ekipman Parkuru\s+<\/span>\s+<span className="text-\[10\.5px\] text-muted-foreground">\s+\{m2\} m² alana göre yangın tüpü ve klima adetleri mevzuata uygun hesaplanmıştır\.\s+<\/span>\s+<\/div>\s+<Button[\s\S]+?<\/Button>\s+<\/div>/;

const newStep3Header = `<div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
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
                  </div>`;

if (oldStep3HeaderRegex.test(content)) {
  content = content.replace(oldStep3HeaderRegex, newStep3Header);
} else {
  console.log('Step 3 header regex did not match, checking why...');
}

// 6. Replace old Step 5 select combobox with sleek multi-select button
const oldComboboxRegex = /\{\/\* Sektöre Uygun Kadro Ekleme Combobox'ı \*\/\}[\s\S]+?<\/span>\s+<\/div>/;

const newStaffButton = `{/* Şık Çoklu Personel Ekleme Butonu */}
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
                            <span className="font-bold text-[11px]">Kadroya Personel & Pozisyon Ekle</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-amber-700 dark:text-amber-300">
                            <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-md bg-amber-100 dark:bg-amber-950/80 border border-amber-300 dark:border-amber-700">
                              +{selectableStaffPool.length} Pozisyon
                            </span>
                            <span className="text-[10px] font-semibold text-amber-600 dark:text-amber-400">Çoklu Seç →</span>
                          </div>
                        </button>
                      </div>`;

if (oldComboboxRegex.test(content)) {
  content = content.replace(oldComboboxRegex, newStaffButton);
} else {
  console.log('Old combobox regex did not match, checking why...');
}

// 7. Render modals before closing </section>
const modalMarkup = `
      {/* ========================================================================= */}
      {/* ÇOKLU SEÇİM MODALLARI (PERSONEL & DEMİRBAŞ)                              */}
      {/* ========================================================================= */}
      <StaffMultiSelectModal
        isOpen={isStaffModalOpen}
        onClose={() => setIsStaffModalOpen(false)}
        sectorName={activeTemplate.name}
        categoryGroup={activeTemplate.categoryGroup}
        availableRoles={selectableStaffPool}
        onAddRoles={handleAddMultipleStaffFromPool}
      />

      <EquipmentMultiSelectModal
        isOpen={isEquipmentModalOpen}
        onClose={() => setIsEquipmentModalOpen(false)}
        sectorName={activeTemplate.name}
        categoryGroup={activeTemplate.categoryGroup}
        availableEquipments={selectableEquipmentPool}
        onAddEquipments={handleAddMultipleEquipmentsFromPool}
      />
    </section>`;

if (!content.includes('<StaffMultiSelectModal')) {
  content = content.replace('    </section>', modalMarkup);
}

fs.writeFileSync(targetPath, content, 'utf8');
console.log('Finished updating HomeBusinessSetupAssistantSection.tsx');
