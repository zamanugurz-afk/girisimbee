'use client';

import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import type { Company } from '@/features/companies/types/company.types';
import { useAuth } from '@/features/authentication/hooks/use-auth';
import type { UserId } from '@/lib/domain/ids';
import { toast } from 'sonner';

interface ActiveCompanyContextValue {
  userCompanies: Company[];
  activeCompanyId: string | null;
  activeCompany: Company | null;
  isCompanyMode: boolean;
  isLoading: boolean;
  switchToCompany: (companyId: string) => void;
  switchToPersonal: () => void;
  registerCreatedCompany: (company: Company) => void;
  refreshCompanies: () => Promise<void>;
}

const ActiveCompanyContext = createContext<ActiveCompanyContextValue | null>(null);

const STORAGE_KEY = 'girisimbee_active_company_id';
const COMPANIES_CACHE_PREFIX = 'girisimbee_user_companies_';

function readCachedCompanies(userId: string): Company[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(`${COMPANIES_CACHE_PREFIX}${userId}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Company[]) : [];
  } catch {
    return [];
  }
}

function writeCachedCompanies(userId: string, list: Company[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(`${COMPANIES_CACHE_PREFIX}${userId}`, JSON.stringify(list));
  } catch {
    // ignore quota errors
  }
}

export function ActiveCompanyProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [userCompanies, setUserCompanies] = useState<Company[]>([]);
  const [activeCompanyId, setActiveCompanyId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const userId = user?.id ?? null;

  // Load companies for the authenticated user
  const loadUserCompanies = useCallback(async () => {
    if (!userId) {
      setUserCompanies([]);
      setActiveCompanyId(null);
      setIsLoading(false);
      return;
    }

    try {
      let list: Company[] = [];

      // Önbellekte şirket listesi varsa önce onu göster — ekran asla boş beklemez;
      // ağ cevabı gelince liste sessizce tazelenir.
      const cachedCompanies = readCachedCompanies(userId);
      if (cachedCompanies.length > 0) {
        setUserCompanies(cachedCompanies);
        setIsLoading(false);
      } else {
        setIsLoading(true);
      }

      // 1. Fetch from authoritative /api/companies/mine (unwraps both { data: { companies } } and { companies })
      try {
        const res = await fetch('/api/companies/mine', {
          cache: 'no-store',
          signal: AbortSignal.timeout(8000),
        });
        if (res.ok) {
          const json = (await res.json()) as {
            data?: { companies?: Company[] };
            companies?: Company[];
          };
          const apiList = json.data?.companies ?? json.companies ?? [];
          if (Array.isArray(apiList) && apiList.length > 0) {
            list = apiList;
          }
        }
      } catch (err) {
        console.warn('Failed to fetch from /api/companies/mine, falling back to local service:', err);
      }

      // 2. Fallback to client service if needed
      if (list.length === 0) {
        try {
          const { getCompanyService } = await import('@/lib/persistence/container');
          const service = getCompanyService();
          list = await service.listForUser(userId as UserId);
        } catch {
          // ignore
        }
      }

      // 3. Fallback to persistent per-user localStorage cache (survives F5 & dev restarts in memory mode)
      if (list.length === 0) {
        list = readCachedCompanies(userId);
      } else {
        writeCachedCompanies(userId, list);
      }

      setUserCompanies(list);

      // Check stored preference (supports explicit personal mode: 'personal')
      const storedId = typeof window !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null;
      if (storedId === 'personal') {
        setActiveCompanyId(null);
      } else if (storedId && list.some((c) => c.id === storedId)) {
        setActiveCompanyId(storedId);
      } else if (!storedId) {
        // İlk defa giren ve şirket listesi olan kullanıcı için varsayılan kişisel kalır (kullanıcı şirketi seçmedikçe zorlanmaz)
        setActiveCompanyId(null);
      } else {
        setActiveCompanyId(null);
      }
    } catch (err) {
      console.warn('Failed to load user companies:', err);
      setUserCompanies([]);
      setActiveCompanyId(null);
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    loadUserCompanies();
  }, [loadUserCompanies]);

  const switchToCompany = useCallback(
    (companyId: string) => {
      const target = userCompanies.find((c) => c.id === companyId);
      if (target) {
        setActiveCompanyId(companyId);
        if (typeof window !== 'undefined') {
          localStorage.setItem(STORAGE_KEY, companyId);
        }
        toast.success(`🏢 ${target.name} (İş Yeri Profili Moduna Geçildi)`);
      }
    },
    [userCompanies]
  );

  const switchToPersonal = useCallback(() => {
    setActiveCompanyId(null);
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, 'personal');
    }
    toast.info('👤 Kişisel Profil Moduna Geçildi');
  }, []);

  const registerCreatedCompany = useCallback(
    (company: Company) => {
      setUserCompanies((prev) => {
        const next = [company, ...prev.filter((c) => c.id !== company.id)];
        if (user?.id) writeCachedCompanies(user.id, next);
        return next;
      });
      setActiveCompanyId(company.id);
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_KEY, company.id);
      }
    },
    [user?.id],
  );

  const activeCompany = useMemo(() => {
    if (!activeCompanyId) return null;
    return userCompanies.find((c) => c.id === activeCompanyId) || null;
  }, [activeCompanyId, userCompanies]);

  const value = useMemo(
    () => ({
      userCompanies,
      activeCompanyId,
      activeCompany,
      isCompanyMode: !!activeCompany,
      isLoading,
      switchToCompany,
      switchToPersonal,
      registerCreatedCompany,
      refreshCompanies: loadUserCompanies,
    }),
    [userCompanies, activeCompanyId, activeCompany, isLoading, switchToCompany, switchToPersonal, registerCreatedCompany, loadUserCompanies]
  );

  return <ActiveCompanyContext.Provider value={value}>{children}</ActiveCompanyContext.Provider>;
}

export function useActiveCompany(): ActiveCompanyContextValue {
  const context = useContext(ActiveCompanyContext);
  if (!context) {
    throw new Error('useActiveCompany must be used within an ActiveCompanyProvider');
  }
  return context;
}
