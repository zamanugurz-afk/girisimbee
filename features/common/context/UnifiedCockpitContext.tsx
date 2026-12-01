'use client';

import React, { createContext, useContext, useState, useEffect, useMemo, type ReactNode } from 'react';

export interface UnifiedCockpitContextValue {
  selectedCity: string;
  setSelectedCity: (city: string) => void;
  selectedDistrict: string;
  setSelectedDistrict: (district: string) => void;
  selectedSectorId: string;
  setSelectedSectorId: (sectorId: string) => void;
  selectedCategoryGroup: string;
  setSelectedCategoryGroup: (category: string) => void;
  selectedProfessionId?: string;
  setSelectedProfessionId?: (professionId: string) => void;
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

export function UnifiedCockpitProvider({ children }: { children: ReactNode }) {
  const [selectedCity, setSelectedCity] = useState<string>('İstanbul');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('Kadıköy');
  const [selectedSectorId, setSelectedSectorId] = useState<string>('yazilim-ajans');
  const [selectedCategoryGroup, setSelectedCategoryGroup] = useState<string>('Tümü');
  const [selectedProfessionId, setSelectedProfessionId] = useState<string>('tesisatci');

  const setSynchronizedSelection = (selection: {
    city?: string;
    district?: string;
    sectorId?: string;
    professionId?: string;
    categoryGroup?: string;
  }) => {
    if (selection.city) setSelectedCity(selection.city);
    if (selection.district) setSelectedDistrict(selection.district);
    if (selection.sectorId) setSelectedSectorId(selection.sectorId);
    if (selection.categoryGroup) setSelectedCategoryGroup(selection.categoryGroup);
    if (selection.professionId) setSelectedProfessionId(selection.professionId);
  };

  const value = useMemo(
    () => ({
      selectedCity,
      setSelectedCity,
      selectedDistrict,
      setSelectedDistrict,
      selectedSectorId,
      setSelectedSectorId,
      selectedCategoryGroup,
      setSelectedCategoryGroup,
      selectedProfessionId,
      setSelectedProfessionId,
      isInsideProvider: true,
      setSynchronizedSelection,
    }),
    [selectedCity, selectedDistrict, selectedSectorId, selectedCategoryGroup, selectedProfessionId],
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
      selectedSectorId: 'yazilim-ajans',
      setSelectedSectorId: () => {},
      selectedCategoryGroup: 'Tümü',
      setSelectedCategoryGroup: () => {},
      selectedProfessionId: 'tesisatci',
      setSelectedProfessionId: () => {},
      isInsideProvider: false,
      setSynchronizedSelection: () => {},
    };
  }
  return context;
}
