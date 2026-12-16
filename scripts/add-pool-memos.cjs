const fs = require('fs');
const path = require('path');

const targetPath = path.resolve('components/girisimco/home/HomeBusinessSetupAssistantSection.tsx');
let content = fs.readFileSync(targetPath, 'utf8');

const targetAnchor = 'const [isPdfModalOpen, setIsPdfModalOpen] = useState<boolean>(false);';

const newMemos = `const [isPdfModalOpen, setIsPdfModalOpen] = useState<boolean>(false);
  const [isStaffModalOpen, setIsStaffModalOpen] = useState<boolean>(false);
  const [isEquipmentModalOpen, setIsEquipmentModalOpen] = useState<boolean>(false);

  // Sektöre uygun ek personel havuzu
  const selectableStaffPool = useMemo(() => {
    return getSelectableStaffRolesForSector(activeTemplate.categoryGroup, staffList);
  }, [activeTemplate.categoryGroup, staffList]);

  // Sektöre uygun ek demirbaş havuzu
  const selectableEquipmentPool = useMemo(() => {
    return getSelectableEquipmentForSector(activeTemplate.categoryGroup, equipmentList);
  }, [activeTemplate.categoryGroup, equipmentList]);`;

if (!content.includes('const selectableStaffPool')) {
  content = content.replace(targetAnchor, newMemos);
  fs.writeFileSync(targetPath, content, 'utf8');
  console.log('Added modal states and pool memos successfully!');
} else {
  console.log('Already declared');
}
