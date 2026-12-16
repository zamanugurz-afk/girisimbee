const fs = require('fs');
const path = require('path');

// 1. Update HomeRequestProposalSection.tsx
const proposalPath = path.join(__dirname, '..', 'components', 'girisimco', 'proposals', 'HomeRequestProposalSection.tsx');
let proposalCode = fs.readFileSync(proposalPath, 'utf8');

// Add props to HomeRequestProposalSectionProps
if (!proposalCode.includes('onCityChange?: (city: string) => void;')) {
  proposalCode = proposalCode.replace(
    '  onNavigateToTariffs?: (professionId?: string) => void;\n  className?: string;',
    '  onNavigateToTariffs?: (professionId?: string) => void;\n  onCityChange?: (city: string) => void;\n  onDistrictChange?: (district: string) => void;\n  onProfessionChange?: (professionId: string) => void;\n  className?: string;'
  );
}

// Add props destructuring to function
if (!proposalCode.includes('  onCityChange,\n  onDistrictChange,\n  onProfessionChange,')) {
  proposalCode = proposalCode.replace(
    '  onNavigateToRadar,\n  onNavigateToTariffs,\n  className,',
    '  onNavigateToRadar,\n  onNavigateToTariffs,\n  onCityChange,\n  onDistrictChange,\n  onProfessionChange,\n  className,'
  );
}

// Update handleCityChange and add handleDistrictChange & handleSelectProfession
const oldHandleCityChange = `  const handleCityChange = (city: string) => {
    setSelectedCity(city);
    const districts = TURKEY_CITY_DISTRICTS[city] || ['Merkez'];
    setSelectedDistrict(districts[0] || 'Merkez');
  };`;

const newHandleCityChange = `  const handleCityChange = (city: string) => {
    setSelectedCity(city);
    const districts = TURKEY_CITY_DISTRICTS[city] || ['Merkez'];
    const newDistrict = districts[0] || 'Merkez';
    setSelectedDistrict(newDistrict);
    onCityChange?.(city);
    onDistrictChange?.(newDistrict);
  };

  const handleDistrictChange = (district: string) => {
    setSelectedDistrict(district);
    onDistrictChange?.(district);
  };

  const handleSelectProfession = (profId: string) => {
    setSelectedProfessionId(profId);
    onProfessionChange?.(profId);
  };`;

// normalize line breaks for replacement
if (proposalCode.replace(/\r\n/g, '\n').includes(oldHandleCityChange.replace(/\r\n/g, '\n'))) {
  const normOld = oldHandleCityChange.replace(/\r\n/g, '\n');
  const normNew = newHandleCityChange.replace(/\r\n/g, '\n');
  const isCRLF = proposalCode.includes('\r\n');
  const targetOld = isCRLF ? normOld.replace(/\n/g, '\r\n') : normOld;
  const targetNew = isCRLF ? normNew.replace(/\n/g, '\r\n') : normNew;
  proposalCode = proposalCode.replace(targetOld, targetNew);
}

// Update district select onChange
proposalCode = proposalCode.replace(
  'onChange={(e) => setSelectedDistrict(e.target.value)}',
  'onChange={(e) => handleDistrictChange(e.target.value)}'
);

// Update profession button onClick
proposalCode = proposalCode.replace(
  'onClick={() => setSelectedProfessionId(prof.id)}',
  'onClick={() => handleSelectProfession(prof.id)}'
);

fs.writeFileSync(proposalPath, proposalCode, 'utf8');
console.log('HomeRequestProposalSection.tsx successfully updated.');

// 2. Update HomeGirisimbeeReferansSection.tsx
const referansPath = path.join(__dirname, '..', 'components', 'girisimco', 'home', 'HomeGirisimbeeReferansSection.tsx');
let referansCode = fs.readFileSync(referansPath, 'utf8');

// Ensure import useUnifiedCockpit
if (!referansCode.includes('useUnifiedCockpit')) {
  referansCode = referansCode.replace(
    "import { HomeRequestProposalSection } from '@/components/girisimco/proposals/HomeRequestProposalSection';",
    "import { HomeRequestProposalSection } from '@/components/girisimco/proposals/HomeRequestProposalSection';\nimport { useUnifiedCockpit } from '@/features/common/context/UnifiedCockpitContext';"
  );
}

// Replace the function body and render part with synchronized state
const oldStateBlock = `  const [activeTab, setActiveTab] = useState<ReferansCockpitTab>(initialTab);
  const [blinkingTab, setBlinkingTab] = useState<ReferansCockpitTab | null>(null);
  const [sharedCity, setSharedCity] = useState<string>('İstanbul');
  const [sharedDistrict, setSharedDistrict] = useState<string>('Kadıköy');
  const [radarProfessionFilter, setRadarProfessionFilter] = useState<string | undefined>(undefined);
  const [proposalProfessionFilter, setProposalProfessionFilter] = useState<string | undefined>(undefined);
  const [proposalJobIds, setProposalJobIds] = useState<string[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const isPausedRef = useRef(false);
  const activeTabRef = useRef(activeTab);
  activeTabRef.current = activeTab;

  // Kullanıcı sekmeyi seçtiğinde aktif yap
  const handleSelectTab = (tabId: ReferansCockpitTab) => {
    setBlinkingTab(null);
    setActiveTab(tabId);
  };

  // Haritadaki Kartvizitleri Gör butonuna tıklandığında
  const handleNavigateToRadar = (professionId?: string) => {
    setRadarProfessionFilter(professionId);
    handleSelectTab('radar');
    containerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Teklif Al & Karşılaştır sekmesine veriyle geçiş köprüsü
  const handleNavigateToProposals = (
    professionId: string,
    jobIds: string[] = [],
    city?: string,
    district?: string,
  ) => {
    if (city) setSharedCity(city);
    if (district) setSharedDistrict(district);
    setProposalProfessionFilter(professionId);
    setProposalJobIds(jobIds);
    handleSelectTab('proposals');
    containerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };`;

const newStateBlock = `  const {
    isInsideProvider,
    selectedCity: cockpitCity,
    selectedDistrict: cockpitDistrict,
    selectedProfessionId: cockpitProfessionId,
    setSynchronizedSelection,
  } = useUnifiedCockpit();

  const [activeTab, setActiveTab] = useState<ReferansCockpitTab>(initialTab);
  const [blinkingTab, setBlinkingTab] = useState<ReferansCockpitTab | null>(null);
  const [sharedCity, setSharedCity] = useState<string>('İstanbul');
  const [sharedDistrict, setSharedDistrict] = useState<string>('Kadıköy');
  const [radarProfessionFilter, setRadarProfessionFilter] = useState<string | undefined>(undefined);
  const [proposalProfessionFilter, setProposalProfessionFilter] = useState<string | undefined>(undefined);
  const [proposalJobIds, setProposalJobIds] = useState<string[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const isPausedRef = useRef(false);
  const activeTabRef = useRef(activeTab);
  activeTabRef.current = activeTab;

  // Aktif efektif değerler (Cockpit provider mevcutsa oradan senkronize)
  const currentCity = isInsideProvider && cockpitCity ? cockpitCity : sharedCity;
  const currentDistrict = isInsideProvider && cockpitDistrict ? cockpitDistrict : sharedDistrict;
  const currentProfessionId =
    (isInsideProvider && cockpitProfessionId ? cockpitProfessionId : undefined) ||
    radarProfessionFilter ||
    proposalProfessionFilter ||
    'tesisatci';

  const handleSharedCityChange = (city: string) => {
    setSharedCity(city);
    if (isInsideProvider) {
      setSynchronizedSelection({ city });
    }
  };

  const handleSharedDistrictChange = (district: string) => {
    setSharedDistrict(district);
    if (isInsideProvider) {
      setSynchronizedSelection({ district });
    }
  };

  const handleSharedProfessionChange = (professionId: string) => {
    setRadarProfessionFilter(professionId);
    setProposalProfessionFilter(professionId);
    if (isInsideProvider) {
      setSynchronizedSelection({ professionId });
    }
  };

  // Kullanıcı sekmeyi seçtiğinde aktif yap
  const handleSelectTab = (tabId: ReferansCockpitTab) => {
    setBlinkingTab(null);
    setActiveTab(tabId);
  };

  // Haritadaki Kartvizitleri Gör butonuna tıklandığında
  const handleNavigateToRadar = (professionId?: string) => {
    if (professionId) {
      handleSharedProfessionChange(professionId);
    }
    handleSelectTab('radar');
    containerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Teklif Al & Karşılaştır sekmesine veriyle geçiş köprüsü
  const handleNavigateToProposals = (
    professionId: string,
    jobIds: string[] = [],
    city?: string,
    district?: string,
  ) => {
    if (city) handleSharedCityChange(city);
    if (district) handleSharedDistrictChange(district);
    handleSharedProfessionChange(professionId);
    setProposalJobIds(jobIds);
    handleSelectTab('proposals');
    containerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };`;

const normOldReferans = oldStateBlock.replace(/\r\n/g, '\n');
const normNewReferans = newStateBlock.replace(/\r\n/g, '\n');
const isCRLFReferans = referansCode.includes('\r\n');
const targetOldReferans = isCRLFReferans ? normOldReferans.replace(/\n/g, '\r\n') : normOldReferans;
const targetNewReferans = isCRLFReferans ? normNewReferans.replace(/\n/g, '\r\n') : normNewReferans;

referansCode = referansCode.replace(targetOldReferans, targetNewReferans);

// Update activeTab render blocks
const oldRenderBlock = `      {/* ========================================================================= */}
      {/* 2. AKTİF SEKME İÇERİĞİ                                                    */}
      {/* ========================================================================= */}
      <div className="relative w-full">
        {activeTab === 'radar' && (
          <HomeReferansimRadarSection
            fold={true}
            externalProfessionFilter={radarProfessionFilter}
          />
        )}
        {activeTab === 'tariffs' && (
          <HomeProfessionalTariffsSection
            initialCity={sharedCity}
            initialDistrict={sharedDistrict}
            onNavigateToRadar={handleNavigateToRadar}
            onNavigateToProposals={handleNavigateToProposals}
          />
        )}
        {activeTab === 'proposals' && (
          <HomeRequestProposalSection
            initialCity={sharedCity}
            initialDistrict={sharedDistrict}
            initialProfessionId={proposalProfessionFilter || 'tesisatci'}
            initialJobIds={proposalJobIds}
            onNavigateToRadar={handleNavigateToRadar}
            onNavigateToTariffs={handleNavigateToTariffs}
          />
        )}
      </div>`;

const newRenderBlock = `      {/* ========================================================================= */}
      {/* 2. AKTİF SEKME İÇERİĞİ                                                    */}
      {/* ========================================================================= */}
      <div className="relative w-full">
        {activeTab === 'radar' && (
          <HomeReferansimRadarSection
            fold={true}
            externalProfessionFilter={currentProfessionId}
            initialCity={currentCity}
            initialDistrict={currentDistrict}
            initialProfessionId={currentProfessionId}
            onCityChange={handleSharedCityChange}
            onDistrictChange={handleSharedDistrictChange}
            onProfessionChange={handleSharedProfessionChange}
          />
        )}
        {activeTab === 'tariffs' && (
          <HomeProfessionalTariffsSection
            initialCity={currentCity}
            initialDistrict={currentDistrict}
            initialProfessionId={currentProfessionId}
            onCityChange={handleSharedCityChange}
            onDistrictChange={handleSharedDistrictChange}
            onProfessionChange={handleSharedProfessionChange}
            onNavigateToRadar={handleNavigateToRadar}
            onNavigateToProposals={handleNavigateToProposals}
          />
        )}
        {activeTab === 'proposals' && (
          <HomeRequestProposalSection
            initialCity={currentCity}
            initialDistrict={currentDistrict}
            initialProfessionId={currentProfessionId}
            initialJobIds={proposalJobIds}
            onCityChange={handleSharedCityChange}
            onDistrictChange={handleSharedDistrictChange}
            onProfessionChange={handleSharedProfessionChange}
            onNavigateToRadar={handleNavigateToRadar}
            onNavigateToTariffs={handleNavigateToTariffs}
          />
        )}
      </div>`;

const normOldRender = oldRenderBlock.replace(/\r\n/g, '\n');
const normNewRender = newRenderBlock.replace(/\r\n/g, '\n');
const targetOldRender = isCRLFReferans ? normOldRender.replace(/\n/g, '\r\n') : normOldRender;
const targetNewRender = isCRLFReferans ? normNewRender.replace(/\n/g, '\r\n') : normNewRender;

referansCode = referansCode.replace(targetOldRender, targetNewRender);

fs.writeFileSync(referansPath, referansCode, 'utf8');
console.log('HomeGirisimbeeReferansSection.tsx successfully updated.');
