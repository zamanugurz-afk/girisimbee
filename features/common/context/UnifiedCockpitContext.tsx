'use client';

import React, { createContext, useContext, useState, useCallback, useMemo, type ReactNode } from 'react';
import { mapBusinessSectorToTariffProfession } from '@/features/common/cockpit-sector-sync';
import { getAllDistrictsForCity } from '@/features/shared/constants/turkey-geo-centers';
import {
  resolveSectorCompanyRules,
  type CompanyEntityType,
} from '@/features/common/company-entity-type';

export interface UnifiedCockpitContextValue {
  selectedCity: string;
  setSelectedCity: (city: string) => void;
  selectedDistrict: string;
  setSelectedDistrict: (district: string) => void;
  selectedSectorId: string;
  setSelectedSectorId: (sectorId: string) => void;
  sectorSelectionVersion: number;
  locationSelectionVersion: number;
  selectedCategoryGroup: string;
  setSelectedCategoryGroup: (category: string) => void;
  selectedProfessionId?: string;
  setSelectedProfessionId?: (professionId: string) => void;
  selectedCompanyType: CompanyEntityType;
  setSelectedCompanyType: (companyType: CompanyEntityType) => void;
  isInsideProvider: boolean;
  setSynchronizedSelection: (selection: {
    city?: string;
    district?: string;
    sectorId?: string;
    professionId?: string;
    categoryGroup?: string;
  }) => void;
}

const UnifiedCockpitContext = createContext<UnifiedCockpitContextValue | undefined>(undefined);

const DEFAULT_SECTOR_ID = 'kafe-kahve';
const DEFAULT_COMPANY_TYPE: CompanyEntityType = resolveSectorCompanyRules(DEFAULT_SECTOR_ID).recommended;

export function UnifiedCockpitProvider({ children }: { children: ReactNode }) {
  const [selectedCity, setSelectedCityState] = useState<string>('İstanbul');
  const [selectedDistrict, setSelectedDistrictState] = useState<string>('Kadıköy');
  const [selectedSectorId, setSelectedSectorIdState] = useState<string>(DEFAULT_SECTOR_ID);
  const [sectorSelectionVersion, setSectorSelectionVersion] = useState<number>(0);
  const [locationSelectionVersion, setLocationSelectionVersion] = useState<number>(0);
  const [selectedCategoryGroup, setSelectedCategoryGroup] = useState<string>('Tümü');
  const [selectedProfessionId, setSelectedProfessionId] = useState<string>('tesisatci');
  const [selectedCompanyType, setSelectedCompanyType] = useState<CompanyEntityType>(DEFAULT_COMPANY_TYPE);

  const setSelectedCity = useCallback((city: string) => {
    setSelectedCityState(city);
    const validDistricts = getAllDistrictsForCity(city);
    setSelectedDistrictState((prev) =>
      validDistricts.includes(prev) ? prev : (validDistricts[0] || 'Merkez'),
    );
    setLocationSelectionVersion((v) => v + 1);
  }, []);

  const setSelectedDistrict = useCallback((district: string) => {
    setSelectedDistrictState(district);
    setLocationSelectionVersion((v) => v + 1);
  }, []);

  const setSelectedSectorId = useCallback((sectorId: string) => {
    setSelectedSectorIdState(sectorId);
    setSectorSelectionVersion((v) => v + 1);
    const rules = resolveSectorCompanyRules(sectorId);
    setSelectedCompanyType(rules.recommended);
    const mappedProfession = mapBusinessSectorToTariffProfession(sectorId);
    if (mappedProfession) {
      setSelectedProfessionId(mappedProfession);
    }
  }, []);

  const setSynchronizedSelection = useCallback(
    (selection: {
      city?: string;
      district?: string;
      sectorId?: string;
      professionId?: string;
      categoryGroup?: string;
    }) => {
      if (selection.city) {
        setSelectedCityState(selection.city);
        setLocationSelectionVersion((v) => v + 1);
      }
      if (selection.district) {
        setSelectedDistrictState(selection.district);
        setLocationSelectionVersion((v) => v + 1);
      }
      if (selection.sectorId) {
        setSelectedSectorIdState(selection.sectorId);
        setSectorSelectionVersion((v) => v + 1);
        const rules = resolveSectorCompanyRules(selection.sectorId);
        setSelectedCompanyType(rules.recommended);
        const mappedProfession = mapBusinessSectorToTariffProfession(selection.sectorId);
        if (mappedProfession && !selection.professionId) {
          setSelectedProfessionId(mappedProfession);
        }
      }
      if (selection.categoryGroup) setSelectedCategoryGroup(selection.categoryGroup);
      if (selection.professionId) setSelectedProfessionId(selection.professionId);
    },
    [],
  );

  const value = useMemo(
    () => ({
      selectedCity,
      setSelectedCity,
      selectedDistrict,
      setSelectedDistrict,
      selectedSectorId,
      setSelectedSectorId,
      sectorSelectionVersion,
      locationSelectionVersion,
      selectedCategoryGroup,
      setSelectedCategoryGroup,
      selectedProfessionId,
      setSelectedProfessionId,
      selectedCompanyType,
      setSelectedCompanyType,
      isInsideProvider: true,
      setSynchronizedSelection,
    }),
    [
      selectedCity,
      setSelectedCity,
      selectedDistrict,
      setSelectedDistrict,
      selectedSectorId,
      setSelectedSectorId,
      sectorSelectionVersion,
      locationSelectionVersion,
      selectedCategoryGroup,
      selectedProfessionId,
      selectedCompanyType,
      setSynchronizedSelection,
    ],
  );

  return (
    <UnifiedCockpitContext.Provider value={value}>
      {children}
    </UnifiedCockpitContext.Provider>
  );
}

export function useUnifiedCockpit(): UnifiedCockpitContextValue {
  const context = useContext(UnifiedCockpitContext);
  if (!context) {
    // Graceful fallback if used outside Provider
    return {
      selectedCity: 'İstanbul',
      setSelectedCity: () => {},
      selectedDistrict: 'Kadıköy',
      setSelectedDistrict: () => {},
      selectedSectorId: DEFAULT_SECTOR_ID,
      setSelectedSectorId: () => {},
      sectorSelectionVersion: 0,
      locationSelectionVersion: 0,
      selectedCategoryGroup: 'Tümü',
      setSelectedCategoryGroup: () => {},
      selectedProfessionId: 'tesisatci',
      setSelectedProfessionId: () => {},
      selectedCompanyType: DEFAULT_COMPANY_TYPE,
      setSelectedCompanyType: () => {},
      isInsideProvider: false,
      setSynchronizedSelection: () => {},
    };
  }
  return context;
}
