const fs = require('fs');
const path = require('path');

const targetPath = path.resolve('components/girisimco/home/HomeBusinessSetupAssistantSection.tsx');
let content = fs.readFileSync(targetPath, 'utf8');

const importSnippet = `import {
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
} from '@/features/business-setup/components/EquipmentMultiSelectModal';
`;

if (!content.includes("from '@/features/business-setup/components/StaffMultiSelectModal'")) {
  content = content.replace("import { useUnifiedCockpit }", importSnippet + "import { useUnifiedCockpit }");
  console.log('Added pool and modal imports successfully!');
}

fs.writeFileSync(targetPath, content, 'utf8');
