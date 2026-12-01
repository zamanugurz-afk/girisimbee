'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  X,
  Sparkles,
  Building2,
  User,
  Phone,
  Tag,
  Gift,
  CheckCircle2,
  ShieldCheck,
  Lock,
  Unlock,
  AlertCircle,
  ArrowRight,
  Users2,
  ChevronDown,
  ChevronUp,
  Check,
  Search,
  Mail,
  Globe,
  Briefcase,
} from 'lucide-react';
import {
  CreateCardInput,
  MerchantCard,
  MerchantSectorCategory,
} from '@/features/merchant-referral/types/merchant-referral.types';
import {
  MERCHANT_SECTOR_TABS,
  SECTOR_RECOMMENDATIONS,
  ALL_PROFESSIONS_CATALOG,
  ALL_NEIGHBOR_PARTNERS,
  TURKEY_ALL_PROFESSIONS,
  sortProfessionsByPopularityThenAlphabetical,
} from '@/features/merchant-referral/data/merchant-referral-catalog';
import { ClassicBusinessCard } from '@/features/merchant-referral/components/ClassicBusinessCard';
import { useAuth } from '@/features/authentication/hooks/use-auth';
import { TURKISH_CITIES } from '@/features/shared/constants/turkish-cities';
import { getDistrictsForCity } from '@/features/shared/constants/turkish-districts';
import { cn } from '@/lib/utils';

interface LeaveCardModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (cardData: CreateCardInput) => void;
  initialCard?: MerchantCard | null;
  isEditMode?: boolean;
}

const CARD_THEMES: Array<{
  id: 'amber' | 'slate' | 'emerald' | 'indigo' | 'sky';
  title: string;
  bgClass: string;
}> = [
  { id: 'amber', title: 'Kehribar', bgClass: 'from-amber-500 to-amber-600' },
  { id: 'sky', title: 'Okyanus', bgClass: 'from-sky-500 to-teal-600' },
  { id: 'emerald', title: 'Zümrüt', bgClass: 'from-emerald-500 to-emerald-700' },
  { id: 'indigo', title: 'Lacivert', bgClass: 'from-indigo-600 to-indigo-800' },
  { id: 'slate', title: 'Grafit', bgClass: 'from-slate-700 to-slate-900' },
];

/**
 * Akıllı Uzmanlık ve Meslek Alanı Combobox Bileşeni
 * - Sektöre özel en uygun meslekleri en başta listeler.
 * - Tüm meslek havuzunu içerir.
 * - Kullanıcı serbestçe manuel yazabilir.
 * - Yazarken anında filtreleme ve özel ekleme seçeneği sunar.
 */
function SmartProfessionCombobox({
  value,
  onChange,
  recommended = [],
}: {
  value: string;
  onChange: (val: string) => void;
  recommended?: string[];
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState(value);
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Dışarıdan value değiştiğinde senkronize et
  useEffect(() => {
    setSearchTerm(value);
  }, [value]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredRecommended = useMemo(() => {
    const term = (searchTerm || '').trim().toLowerCase();
    const list = !term ? recommended : recommended.filter((p) => p.toLowerCase().includes(term));
    // En çok seçilen mesleklerden en aza devam sonra A-Z
    return sortProfessionsByPopularityThenAlphabetical(list);
  }, [recommended, searchTerm]);

  const filteredAll = useMemo(() => {
    const term = (searchTerm || '').trim().toLowerCase();
    const list = ALL_PROFESSIONS_CATALOG.filter(
      (p) => (!term || p.toLowerCase().includes(term)) && !recommended.includes(p)
    );
    // En çok seçilen mesleklerden en aza devam sonra A-Z
    return sortProfessionsByPopularityThenAlphabetical(list);
  }, [searchTerm, recommended]);

  const isExactMatch = useMemo(() => {
    const term = (searchTerm || '').trim().toLowerCase();
    if (!term) return true;
    return (
      recommended.some((p) => p.toLowerCase() === term) ||
      ALL_PROFESSIONS_CATALOG.some((p) => p.toLowerCase() === term)
    );
  }, [searchTerm, recommended]);

  const handleSelect = (profession: string) => {
    onChange(profession);
    setSearchTerm(profession);
    setIsOpen(false);
  };

  return (
    <div ref={wrapperRef} className="relative w-full">
      <div className="relative">
        <Tag className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          required
          placeholder="Örn: Kasko ve Sigorta Poliçesi"
          value={searchTerm}
          onFocus={() => setIsOpen(true)}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            onChange(e.target.value);
            if (!isOpen) setIsOpen(true);
          }}
          className="w-full pl-9 pr-8 py-1.5 h-9 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-900 dark:text-white text-xs font-semibold focus:outline-none focus:ring-1.5 focus:ring-amber-500/40"
        />
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 transition-transform cursor-pointer"
        >
          <ChevronDown
            className={cn('w-3.5 h-3.5 transition-transform duration-200', isOpen && 'rotate-180')}
          />
        </button>
      </div>

      {isOpen && (
        <div className="absolute left-0 top-full mt-1.5 w-full z-50 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 shadow-2xl p-2 animate-fade-in space-y-1 text-xs">
          {/* Özel / Manuel Giriş Opsiyonu */}
          {searchTerm.trim() && !isExactMatch && (
            <button
              type="button"
              onClick={() => handleSelect(searchTerm.trim())}
              className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-amber-500/10 text-amber-900 dark:text-amber-200 text-xs font-bold hover:bg-amber-500/20 transition-colors text-left cursor-pointer mb-1 border border-amber-500/20"
            >
              <span className="truncate">➕ &ldquo;{searchTerm.trim()}&rdquo; olarak kullan</span>
              <span className="text-[10px] text-amber-600 font-semibold uppercase">Özel Giriş</span>
            </button>
          )}

          <div className="max-h-48 overflow-y-auto space-y-1 pr-1">
            {/* Sektöre Özel Önerilenler */}
            {filteredRecommended.length > 0 && (
              <div>
                <div className="text-[10px] font-black uppercase tracking-wider text-amber-600 dark:text-amber-400 px-2 py-1">
                  ⭐ Sektörünüze Özel Önerilenler
                </div>
                {filteredRecommended.map((prof) => (
                  <button
                    key={prof}
                    type="button"
                    onClick={() => handleSelect(prof)}
                    className={cn(
                      'w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-colors text-left cursor-pointer',
                      value === prof
                        ? 'bg-amber-500/15 text-amber-900 dark:text-amber-200 font-bold'
                        : 'hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-700 dark:text-zinc-300'
                    )}
                  >
                    <span className="truncate">{prof}</span>
                    {value === prof && <Check className="w-3.5 h-3.5 text-amber-600 shrink-0" />}
                  </button>
                ))}
              </div>
            )}

            {/* Tüm Diğer Meslek Grupları */}
            {filteredAll.length > 0 && (
              <div>
                <div className="text-[10px] font-black uppercase tracking-wider text-slate-400 dark:text-zinc-500 px-2 py-1">
                  Tüm Uzmanlık ve Meslek Dalları
                </div>
                {filteredAll.map((prof) => (
                  <button
                    key={prof}
                    type="button"
                    onClick={() => handleSelect(prof)}
                    className={cn(
                      'w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-colors text-left cursor-pointer',
                      value === prof
                        ? 'bg-amber-500/15 text-amber-900 dark:text-amber-200 font-bold'
                        : 'hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-700 dark:text-zinc-300'
                    )}
                  >
                    <span className="truncate">{prof}</span>
                    {value === prof && <Check className="w-3.5 h-3.5 text-amber-600 shrink-0" />}
                  </button>
                ))}
              </div>
            )}

            {filteredRecommended.length === 0 && filteredAll.length === 0 && !searchTerm.trim() && (
              <div className="py-4 text-center text-xs text-slate-400">
                Lütfen meslek veya uzmanlık alanı yazın.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Çoktan Seçmeli Komşu Esnaf Combobox Bileşeni
 */
function MultiSelectPartnerCombobox({
  value,
  onChange,
  recommended = [],
}: {
  value: string;
  onChange: (val: string) => void;
  recommended?: string[];
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const wrapperRef = useRef<HTMLDivElement>(null);

  const selectedList = useMemo(() => {
    if (!value) return [];
    return value
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }, [value]);

  // Dışarı tıklandığında menüyü kapat
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const togglePartner = (partner: string) => {
    const isSelected = selectedList.some((s) => s.toLowerCase() === partner.toLowerCase());
    let next: string[];
    if (isSelected) {
      next = selectedList.filter((s) => s.toLowerCase() !== partner.toLowerCase());
    } else {
      next = [...selectedList, partner];
    }
    onChange(next.join(', '));
  };

  const filteredRecommended = useMemo(() => {
    if (!searchTerm) return recommended;
    return recommended.filter((p) => p.toLowerCase().includes(searchTerm.toLowerCase()));
  }, [recommended, searchTerm]);

  const filteredAll = useMemo(() => {
    const term = searchTerm.toLowerCase();
    return ALL_NEIGHBOR_PARTNERS.filter(
      (p) => (!searchTerm || p.toLowerCase().includes(term)) && !recommended.includes(p)
    );
  }, [searchTerm, recommended]);

  // Özet başlık metni
  const summaryText = useMemo(() => {
    if (selectedList.length === 0) return 'Örn: Emlakçılar, Oto Galeriler...';
    if (selectedList.length === 1) return selectedList[0];
    if (selectedList.length === 2) return `${selectedList[0]}, ${selectedList[1]}`;
    return `${selectedList[0]}, ${selectedList[1]} (+${selectedList.length - 2})`;
  }, [selectedList]);

  return (
    <div ref={wrapperRef} className="relative w-full">
      {/* Combobox Tetikleyici Kutusu */}
      <div
        role="combobox"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between w-full h-9 pl-9 pr-3 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-900 dark:text-white text-xs cursor-pointer select-none focus:outline-none focus:ring-1.5 focus:ring-amber-500/40 transition-colors"
      >
        <Users2 className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <span
          className={cn(
            'truncate',
            selectedList.length === 0
              ? 'text-slate-400 font-normal'
              : 'font-semibold text-slate-800 dark:text-zinc-200'
          )}
        >
          {summaryText}
        </span>
        <div className="flex items-center gap-1.5 shrink-0 ml-1.5">
          {selectedList.length > 0 && (
            <span className="px-1.5 py-0.2 rounded-md bg-amber-500/20 text-amber-800 dark:text-amber-300 text-[10px] font-black">
              {selectedList.length}
            </span>
          )}
          <ChevronDown
            className={cn(
              'w-3.5 h-3.5 text-slate-400 transition-transform duration-200',
              isOpen && 'rotate-180'
            )}
          />
        </div>
      </div>

      {/* Açılır Çoktan Seçmeli Menü */}
      {isOpen && (
        <div className="absolute left-0 top-full mt-1.5 w-full z-50 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 shadow-2xl p-2 animate-fade-in space-y-2">
          {/* Hızlı Arama Alanı */}
          <div className="relative">
            <input
              type="text"
              placeholder="Örn: Emlakçılar, Oto Galeriler..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onClick={(e) => e.stopPropagation()}
              className="w-full pl-7 pr-2.5 py-1.5 h-8 rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 text-xs focus:outline-none focus:ring-1 focus:ring-amber-500 text-slate-900 dark:text-white"
              autoFocus
            />
            <Search className="w-3 h-3 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Özel / Manuel Komşu Ekleme Seçeneği */}
          {searchTerm.trim() && !selectedList.some((s) => s.toLowerCase() === searchTerm.trim().toLowerCase()) && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                togglePartner(searchTerm.trim());
                setSearchTerm('');
              }}
              className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-amber-500/10 text-amber-900 dark:text-amber-200 text-xs font-bold hover:bg-amber-500/20 transition-colors text-left cursor-pointer border border-amber-500/20"
            >
              <span className="truncate">➕ &ldquo;{searchTerm.trim()}&rdquo; komşusunu ekle</span>
              <span className="text-[10px] text-amber-600 font-semibold uppercase">Özel Ekle</span>
            </button>
          )}

          {/* Kaydırılabilir Seçenekler Listesi */}
          <div className="max-h-48 overflow-y-auto space-y-1 pr-1 text-xs">
            {/* Sektöre Özel Önerilenler Grubu */}
            {filteredRecommended.length > 0 && (
              <div>
                <div className="text-[10px] font-black uppercase tracking-wider text-amber-600 dark:text-amber-400 px-2 py-1">
                  ⭐ Sektörünüze Özel Önerilenler
                </div>
                {filteredRecommended.map((partner) => {
                  const isChecked = selectedList.some(
                    (s) => s.toLowerCase() === partner.toLowerCase()
                  );
                  return (
                    <button
                      key={partner}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        togglePartner(partner);
                      }}
                      className={cn(
                        'w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-colors text-left cursor-pointer',
                        isChecked
                          ? 'bg-amber-500/15 text-amber-900 dark:text-amber-200 font-bold'
                          : 'hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-700 dark:text-zinc-300'
                      )}
                    >
                      <span className="truncate">{partner}</span>
                      {isChecked ? (
                        <Check className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      ) : (
                        <span className="w-3.5 h-3.5 rounded border border-slate-300 dark:border-zinc-600 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Tüm Komşu Meslekler Grubu */}
            {filteredAll.length > 0 && (
              <div>
                <div className="text-[10px] font-black uppercase tracking-wider text-slate-400 dark:text-zinc-500 px-2 py-1">
                  Tüm Komşu Meslekler
                </div>
                {filteredAll.map((partner) => {
                  const isChecked = selectedList.some(
                    (s) => s.toLowerCase() === partner.toLowerCase()
                  );
                  return (
                    <button
                      key={partner}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        togglePartner(partner);
                      }}
                      className={cn(
                        'w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-colors text-left cursor-pointer',
                        isChecked
                          ? 'bg-amber-500/15 text-amber-900 dark:text-amber-200 font-bold'
                          : 'hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-700 dark:text-zinc-300'
                      )}
                    >
                      <span className="truncate">{partner}</span>
                      {isChecked ? (
                        <Check className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      ) : (
                        <span className="w-3.5 h-3.5 rounded border border-slate-300 dark:border-zinc-600 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {filteredRecommended.length === 0 && filteredAll.length === 0 && (
              <div className="py-4 text-center text-xs text-slate-400">
                Eşleşen komşu bulunamadı.
              </div>
            )}
          </div>

          {/* Alt Kısım: Seçim Sayacı ve Kapat Butonu */}
          <div className="pt-2 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between text-[11px]">
            <span className="text-slate-500 font-medium">
              {selectedList.length > 0 ? `${selectedList.length} komşu seçildi` : 'Çoklu seçim yapabilirsiniz'}
            </span>
            <div className="flex items-center gap-2">
              {selectedList.length > 0 && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onChange('');
                  }}
                  className="text-slate-400 hover:text-slate-700 dark:hover:text-zinc-300 text-[11px] font-semibold cursor-pointer"
                >
                  Temizle
                </button>
              )}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsOpen(false);
                }}
                className="px-2.5 py-1 rounded-md bg-amber-500 text-slate-950 font-bold text-[11px] cursor-pointer"
              >
                Tamam
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function LeaveCardModal({
  isOpen,
  onClose,
  onSubmit,
  initialCard,
  isEditMode = false,
}: LeaveCardModalProps) {
  const { isAuthenticated } = useAuth();

  // Temel Form Verileri
  const [formData, setFormData] = useState<CreateCardInput>(() => {
    if (initialCard) {
      return {
        businessName: initialCard.businessName || '',
        ownerName: initialCard.ownerName || '',
        ownerTitle: initialCard.ownerTitle || 'İşletme Sahibi',
        sectorCategory: initialCard.sectorCategory || 'automotive',
        profession: initialCard.profession || '',
        city: initialCard.city || 'İstanbul',
        district: initialCard.district || 'Kadıköy',
        addressFull: initialCard.addressFull || `${initialCard.district}, ${initialCard.city}`,
        servicesSummary: initialCard.servicesSummary || '',
        targetReferrals: initialCard.targetReferrals || '',
        specialNeighborOffer: initialCard.specialNeighborOffer || '',
        phone: initialCard.phoneUnmasked || initialCard.phoneMasked || '',
        email: initialCard.emailUnmasked || '',
        website: initialCard.website || '',
        cardTheme: initialCard.cardTheme || 'amber',
      };
    }
    return {
      businessName: '',
      ownerName: '',
      ownerTitle: 'İşletme Sahibi',
      sectorCategory: 'automotive',
      profession: '',
      city: 'İstanbul',
      district: 'Kadıköy',
      addressFull: 'Kadıköy, İstanbul',
      servicesSummary: '',
      targetReferrals: '',
      specialNeighborOffer: '',
      phone: '',
      email: '',
      website: '',
      cardTheme: 'amber',
    };
  });

  // initialCard değiştiğinde senkronize et (Düzenleme modu için)
  useEffect(() => {
    if (initialCard) {
      setFormData({
        businessName: initialCard.businessName || '',
        ownerName: initialCard.ownerName || '',
        ownerTitle: initialCard.ownerTitle || 'İşletme Sahibi',
        sectorCategory: initialCard.sectorCategory || 'automotive',
        profession: initialCard.profession || '',
        city: initialCard.city || 'İstanbul',
        district: initialCard.district || 'Kadıköy',
        addressFull: initialCard.addressFull || `${initialCard.district}, ${initialCard.city}`,
        servicesSummary: initialCard.servicesSummary || '',
        targetReferrals: initialCard.targetReferrals || '',
        specialNeighborOffer: initialCard.specialNeighborOffer || '',
        phone: initialCard.phoneUnmasked || initialCard.phoneMasked || '',
        email: initialCard.emailUnmasked || '',
        website: initialCard.website || '',
        cardTheme: initialCard.cardTheme || 'amber',
      });
      setKvkkConsent(true);
      setPrivacyMaskingConsent(true);
      setMerchantTruthDeclaration(true);
    }
  }, [initialCard]);

  // Yasal İzin Durumları
  const [kvkkConsent, setKvkkConsent] = useState(Boolean(initialCard));
  const [privacyMaskingConsent, setPrivacyMaskingConsent] = useState(Boolean(initialCard));
  const [commercialMessageConsent, setCommercialMessageConsent] = useState(true);
  const [merchantTruthDeclaration, setMerchantTruthDeclaration] = useState(Boolean(initialCard));

  // Doğrulama hatası
  const [validationError, setValidationError] = useState<string | null>(null);

  // Önizleme Modu: Açık Doğrudan İletişim
  const [previewMode, setPreviewMode] = useState<'masked' | 'unmasked'>('unmasked');

  // Yasal Bilgilendirme Modalı
  const [activeLegalModal, setActiveLegalModal] = useState<'kvkk' | 'privacy' | 'iys' | null>(null);

  // Başarılı Gönderim Durumu
  const [submitted, setSubmitted] = useState(false);

  // Sektör önerileri
  const currentRecommendations = useMemo(() => {
    return SECTOR_RECOMMENDATIONS[formData.sectorCategory] || SECTOR_RECOMMENDATIONS.automotive;
  }, [formData.sectorCategory]);

  // Şehir ilçeleri
  const availableDistricts = useMemo(() => {
    return getDistrictsForCity(formData.city);
  }, [formData.city]);

  if (!isOpen) return null;

  // Şehir değişimi
  const handleCityChange = (newCity: string) => {
    const districts = getDistrictsForCity(newCity);
    const defaultDistrict = newCity === 'İstanbul' && districts.includes('Kadıköy')
      ? 'Kadıköy'
      : (districts[0] || 'Merkez');

    setFormData((prev) => ({
      ...prev,
      city: newCity,
      district: defaultDistrict,
      addressFull: `${defaultDistrict}, ${newCity}`,
    }));
  };

  // Telefon formatlama
  const handlePhoneChange = (val: string) => {
    const digits = val.replace(/\D/g, '');
    let formatted = digits;
    if (digits.startsWith('90')) formatted = digits.slice(2);
    if (digits.startsWith('0')) formatted = digits.slice(1);

    if (formatted.length <= 3) {
      setFormData((prev) => ({ ...prev, phone: formatted ? `0${formatted}` : '' }));
    } else if (formatted.length <= 6) {
      setFormData((prev) => ({ ...prev, phone: `0${formatted.slice(0, 3)} ${formatted.slice(3)}` }));
    } else if (formatted.length <= 8) {
      setFormData((prev) => ({ ...prev, phone: `0${formatted.slice(0, 3)} ${formatted.slice(3, 6)} ${formatted.slice(6)}` }));
    } else {
      setFormData((prev) => ({
        ...prev,
        phone: `0${formatted.slice(0, 3)} ${formatted.slice(3, 6)} ${formatted.slice(6, 8)} ${formatted.slice(8, 10)}`,
      }));
    }
  };

  // Canlı kartvizit nesnesi
  const livePreviewCard: MerchantCard = {
    id: 'preview-card',
    businessName: formData.businessName.trim() || 'Örnek İşletme Adı',
    ownerName: formData.ownerName.trim() || 'Yetkili Ad Soyad',
    ownerTitle: formData.ownerTitle?.trim() || 'İşletme Sahibi',
    sectorCategory: formData.sectorCategory,
    sectorTitle: MERCHANT_SECTOR_TABS.find((t) => t.id === formData.sectorCategory)?.title || 'Yerel Esnaf',
    profession: formData.profession.trim() || 'Uzmanlık / Meslek Alanı',
    city: formData.city.trim() || 'İstanbul',
    district: formData.district.trim() || 'Kadıköy',
    addressSummary: `${formData.district.trim() || 'Kadıköy'}, ${formData.city.trim() || 'İstanbul'}`,
    addressFull: formData.addressFull?.replace(/\s+Merkez,/g, ',') || `${formData.district.trim() || 'Kadıköy'}, ${formData.city.trim() || 'İstanbul'}`,
    phoneMasked: formData.phone.length > 5
      ? `${formData.phone.slice(0, 4)} ••• •• ${formData.phone.slice(-2)}`
      : '0532 ••• •• 10',
    phoneUnmasked: formData.phone || '0532 123 45 67',
    emailMasked: formData.ownerName.trim()
      ? `${formData.ownerName.charAt(0).toLowerCase()}••••••@${(formData.businessName.split(' ')[0] || 'isletme').toLowerCase()}.com`
      : 'y••••••@isletme.com',
    emailUnmasked: formData.email?.trim() || `iletisim@${(formData.businessName.split(' ')[0] || 'isletme').toLowerCase()}.com`,
    website: formData.website?.trim() || '',
    whatsappAvailable: true,
    isVerified: true,
    verifiedYear: new Date().getFullYear(),
    referralCount: 1,
    rating: 5.0,
    cardTheme: (formData.cardTheme as any) || 'amber',
    servicesSummary: formData.servicesSummary?.trim() || `${formData.profession || 'Esnaf'} alanında kaliteli ve güvenilir hizmet.`,
    targetReferrals: formData.targetReferrals?.trim() || 'Bölge Esnafları ve Komşular',
    symbioticPartners: formData.targetReferrals?.trim()
      ? formData.targetReferrals.split(',').map((s) => s.trim())
      : ['Komşu Esnaflar'],
    specialNeighborOffer: formData.specialNeighborOffer?.trim() || 'Komşu esnafa özel indirim',
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (!isAuthenticated) {
      setValidationError('Kartvizit yayınlayabilmek için lütfen sisteme üye olunuz veya giriş yapınız.');
      return;
    }

    if (!formData.businessName.trim()) {
      setValidationError('Lütfen işletme veya dükkan adınızı yazınız.');
      return;
    }
    if (!formData.ownerName.trim()) {
      setValidationError('Lütfen yetkili adınızı yazınız.');
      return;
    }
    if (!formData.phone.trim() || formData.phone.length < 10) {
      setValidationError('Lütfen geçerli bir cep telefonu numarası giriniz.');
      return;
    }

    // Yasal onay kontrolleri
    if (!kvkkConsent) {
      setValidationError('Devam etmek için lütfen KVKK Aydınlatma Metni onayını veriniz.');
      return;
    }
    if (!privacyMaskingConsent) {
      setValidationError('Devam etmek için lütfen Açık İletişim ve Paylaşım İzni onayını veriniz.');
      return;
    }
    if (!merchantTruthDeclaration) {
      setValidationError('Devam etmek için lütfen İşletme Temsil ve Doğruluk Beyanı onayını veriniz.');
      return;
    }

    const payload: CreateCardInput = {
      ...formData,
      servicesSummary: formData.servicesSummary?.trim() || `${formData.profession || 'Esnaf'} alanında profesyonel hizmet ve doğrudan iletişim.`,
      consents: {
        kvkkConsent,
        privacyMaskingProtocol: privacyMaskingConsent,
        commercialElectronicMessageConsent: commercialMessageConsent,
        merchantTruthDeclaration,
        consentTimestamp: new Date().toISOString(),
      },
    };

    onSubmit(payload);
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      onClose();
    }, 2200);
  };

  return (
    <>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-5 bg-slate-950/45 dark:bg-black/70 backdrop-blur-md animate-fade-in">
        <div className="relative w-full max-w-5xl max-h-[92vh] flex flex-col rounded-3xl bg-white dark:bg-zinc-900 border border-slate-200/90 dark:border-zinc-800 shadow-2xl overflow-hidden">
          
          {/* ========================================================================= */}
          {/* 1. ÜST BAŞLIK (FERAH VE TEMİZ)                                            */}
          {/* ========================================================================= */}
          <div className="shrink-0 px-6 sm:px-8 py-3.5 border-b border-slate-100 dark:border-zinc-800 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4 fill-amber-500" />
              </div>
              <div>
                <h2 className="font-display text-base sm:text-lg font-black text-slate-900 dark:text-white leading-tight">
                  {isEditMode ? 'Esnaf Kartvizitini Düzenle' : 'Esnaf Çemberine Kartvizitini Bırak'}
                </h2>
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  {isEditMode
                    ? 'Bölgedeki komşu esnaflarla paylaştığınız dijital kartvizit bilgilerinizi güncelleyin.'
                    : 'Komşu esnaflarla dijital kartvizit paylaşın, doğrudan iletişime güvenle başlayın.'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              title="Kapat"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* ========================================================================= */}
          {/* 2. BAŞARILI GÖNDERİM EKRANI                                               */}
          {/* ========================================================================= */}
          {submitted ? (
            <div className="py-16 px-6 flex flex-col items-center justify-center text-center space-y-3 animate-fade-in">
              <div className="w-16 h-16 rounded-full bg-emerald-500/15 text-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-500/20">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <h3 className="font-display text-2xl font-black text-slate-900 dark:text-white">
                {isEditMode ? 'Kartvizitiniz Başarıyla Güncellendi! 🤝' : 'Kartvizitiniz Bölge Masasına Bırakıldı! 🤝'}
              </h3>
              <p className="text-xs text-slate-600 dark:text-zinc-400 max-w-md">
                Tebrikler! Belirttiğiniz komşu esnaflar kartvizitinizi inceleyebilir. Karşılıklı kabul edildiğinde telefon numaranız profillerinizde açılacaktır.
              </p>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-zinc-800 text-xs font-semibold text-slate-700 dark:text-zinc-300">
                {formData.businessName || 'İşletmeniz'} • {formData.district}, {formData.city} (🔒 Çift Taraflı Körleme Aktif)
              </div>
            </div>
          ) : (
            /* ========================================================================= */
            /* 3. FORM GÖVDESİ (TAM SİMETRİK 2 SÜTUNLU MİMARİ GRİD)                      */
            /* ========================================================================= */
            <form onSubmit={handleSubmit} className="flex-1 flex flex-col min-h-0 overflow-hidden">
              
              <div className="flex-1 overflow-y-auto px-6 sm:px-8 py-5">
                
                {/* Hata Uyarısı */}
                {validationError && (
                  <div className="mb-4 p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-500/30 text-rose-800 dark:text-rose-300 text-xs font-semibold flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                    <span>{validationError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  
                  {/* ----------------------------------------------------------------- */}
                  {/* SOL SÜTUN (7 COLS): TAM SİMETRİK (50% / 50%) MİMARİ GRİD          */}
                  {/* TÜM COMBOBOXLAR VE GİRİŞ KUTULARI EŞİT GENİŞLİK VE HİZADA         */}
                  {/* ----------------------------------------------------------------- */}
                  <div className="lg:col-span-7 space-y-3 lg:pr-6 lg:border-r border-slate-200/60 dark:border-zinc-800">
                    
                    {/* SATIR 1: İŞLETME ADI (50%) & YETKİLİ ADI (50%) */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10.5px] font-bold text-slate-700 dark:text-zinc-300 block mb-1">
                          İşletme / Dükkan Adı <span className="text-amber-500">*</span>
                        </label>
                        <div className="relative">
                          <Building2 className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            required
                            placeholder="Örn: Kadıköy Güven Sigorta"
                            value={formData.businessName}
                            onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                            className="w-full pl-9 pr-3 py-1.5 h-9 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-900 dark:text-white text-xs font-semibold focus:outline-none focus:ring-1.5 focus:ring-amber-500/40"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="text-[10.5px] font-bold text-slate-700 dark:text-zinc-300 block mb-1">
                          Yetkili Ad Soyad <span className="text-amber-500">*</span>
                        </label>
                        <div className="relative">
                          <User className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            required
                            placeholder="Örn: Ahmet Yılmaz"
                            value={formData.ownerName}
                            onChange={(e) => setFormData({ ...formData, ownerName: e.target.value })}
                            className="w-full pl-9 pr-3 py-1.5 h-9 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-900 dark:text-white text-xs font-semibold focus:outline-none focus:ring-1.5 focus:ring-amber-500/40"
                          />
                        </div>
                      </div>
                    </div>

                    {/* SATIR 2: MESLEK / FAALİYET ALANI (50%) & SEKTÖR GRUBU (50% COMBOBOX) */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10.5px] font-bold text-slate-700 dark:text-zinc-300 block mb-1">
                          Meslek / Faaliyet Alanı <span className="text-amber-500">*</span>
                        </label>
                        <SmartProfessionCombobox
                          value={formData.profession}
                          onChange={(newProf) => {
                            const matchedProf = TURKEY_ALL_PROFESSIONS.find(
                              (p) => p.title.toLowerCase() === newProf.toLowerCase(),
                            );
                            setFormData({
                              ...formData,
                              profession: newProf,
                              ...(matchedProf ? { sectorCategory: matchedProf.category } : {}),
                            });
                          }}
                          recommended={currentRecommendations.professions}
                        />
                      </div>

                      <div>
                        <label className="text-[10.5px] font-bold text-slate-700 dark:text-zinc-300 block mb-1">
                          Sektör Grubu <span className="text-amber-500">*</span>
                        </label>
                        <div className="relative">
                          <select
                            value={formData.sectorCategory}
                            onChange={(e) => {
                              const newCat = e.target.value as MerchantSectorCategory;
                              setFormData({
                                ...formData,
                                sectorCategory: newCat,
                                profession: SECTOR_RECOMMENDATIONS[newCat]?.professions[0] || '',
                              });
                            }}
                            className="w-full appearance-none pl-3 pr-8 py-1.5 h-9 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-900 dark:text-white text-xs font-semibold focus:outline-none focus:ring-1.5 focus:ring-amber-500/40 cursor-pointer"
                          >
                            {MERCHANT_SECTOR_TABS.filter((t) => t.id !== 'all').map((tab) => (
                              <option key={tab.id} value={tab.id}>
                                {tab.title}
                              </option>
                            ))}
                          </select>
                          <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        </div>
                      </div>
                    </div>

                    {/* SATIR 3: ŞEHİR (50% COMBOBOX) & İLÇE (50% COMBOBOX) - TAM EŞİT BOYUT! */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10.5px] font-bold text-slate-700 dark:text-zinc-300 block mb-1">
                          İl (Şehir) <span className="text-amber-500">*</span>
                        </label>
                        <div className="relative">
                          <select
                            value={formData.city}
                            onChange={(e) => handleCityChange(e.target.value)}
                            className="w-full appearance-none pl-3 pr-8 py-1.5 h-9 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-900 dark:text-white text-xs font-semibold focus:outline-none focus:ring-1.5 focus:ring-amber-500/40 cursor-pointer"
                          >
                            {TURKISH_CITIES.map((city) => (
                              <option key={city} value={city}>
                                {city}
                              </option>
                            ))}
                          </select>
                          <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        </div>
                      </div>

                      <div>
                        <label className="text-[10.5px] font-bold text-slate-700 dark:text-zinc-300 block mb-1">
                          İlçe <span className="text-amber-500">*</span>
                        </label>
                        <div className="relative">
                          <select
                            value={formData.district}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                district: e.target.value,
                                addressFull: `${e.target.value}, ${formData.city}`,
                              })
                            }
                            className="w-full appearance-none pl-3 pr-8 py-1.5 h-9 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-900 dark:text-white text-xs font-semibold focus:outline-none focus:ring-1.5 focus:ring-amber-500/40 cursor-pointer"
                          >
                            {availableDistricts.map((d) => (
                              <option key={d} value={d}>
                                {d}
                              </option>
                            ))}
                          </select>
                          <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        </div>
                      </div>
                    </div>

                    {/* SATIR 4: İLETİŞİM TEL (50%) & ÇOKTAN SEÇMELİ İLETİŞİM KOMŞULARI COMBOBOX (50%) */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="text-[10.5px] font-bold text-slate-700 dark:text-zinc-300 block">
                            İletişim Tel <span className="text-amber-500">*</span>
                          </label>
                          <span className="text-[9.5px] text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-0.5">
                            <CheckCircle2 className="w-2.5 h-2.5 text-emerald-500" /> Doğrudan Açık
                          </span>
                        </div>
                        <div className="relative">
                          <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="tel"
                            required
                            placeholder="0532 123 45 67"
                            value={formData.phone}
                            onChange={(e) => handlePhoneChange(e.target.value)}
                            className="w-full pl-9 pr-3 py-1.5 h-9 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-900 dark:text-white text-xs font-mono font-bold focus:outline-none focus:ring-1.5 focus:ring-amber-500/40"
                          />
                        </div>
                      </div>

                      {/* ÇOKTAN SEÇMELİ COMBOBOX (MULTI-SELECT COMBOBOX) */}
                      <div>
                        <label className="text-[10.5px] font-bold text-slate-700 dark:text-zinc-300 block mb-1">
                          İletişime Geçmek İstediğiniz Komşular ve Alanlar
                        </label>
                        <MultiSelectPartnerCombobox
                          value={formData.targetReferrals || ''}
                          onChange={(newVal) => setFormData({ ...formData, targetReferrals: newVal })}
                          recommended={currentRecommendations.partners}
                        />
                      </div>
                    </div>

                    {/* SATIR 5: UNVAN / GÖREV (50%) & KURUMSAL E-POSTA (50%) */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10.5px] font-bold text-slate-700 dark:text-zinc-300 block mb-1">
                          Unvan / Görev
                        </label>
                        <div className="relative">
                          <Briefcase className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input
                            type="text"
                            placeholder="Örn: İşletme Sahibi"
                            value={formData.ownerTitle}
                            onChange={(e) => setFormData({ ...formData, ownerTitle: e.target.value })}
                            className="w-full pl-9 pr-3 py-1.5 h-9 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-900 dark:text-white text-xs font-semibold focus:outline-none focus:ring-1.5 focus:ring-amber-500/40"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="text-[10.5px] font-bold text-slate-700 dark:text-zinc-300 block mb-1">
                          Kurumsal E-posta
                        </label>
                        <div className="relative">
                          <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input
                            type="email"
                            placeholder="Örn: bilgi@isletme.com"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            className="w-full pl-9 pr-3 py-1.5 h-9 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-900 dark:text-white text-xs font-semibold focus:outline-none focus:ring-1.5 focus:ring-amber-500/40"
                          />
                        </div>
                      </div>
                    </div>

                    {/* SATIR 6: KARTVİZİT RENGİ (50%) & KOMŞUYA ÖZEL JEST (50%) (EN ALTTA) */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10.5px] font-bold text-slate-700 dark:text-zinc-300 block mb-1">
                          Kartvizit Rengi
                        </label>
                        <div className="flex items-center justify-between h-9 px-3 rounded-xl bg-slate-50 dark:bg-zinc-800/60 border border-slate-200 dark:border-zinc-700">
                          <div className="flex items-center gap-1.5">
                            {CARD_THEMES.map((th) => {
                              const isSelected = formData.cardTheme === th.id;
                              return (
                                <button
                                  key={th.id}
                                  type="button"
                                  onClick={() => setFormData({ ...formData, cardTheme: th.id })}
                                  className={cn(
                                    'relative w-5 h-5 rounded-full bg-gradient-to-br transition-all cursor-pointer shrink-0',
                                    th.bgClass,
                                    isSelected
                                      ? 'ring-2 ring-offset-1 ring-amber-500 scale-110 shadow-xs'
                                      : 'opacity-65 hover:opacity-100'
                                  )}
                                  title={th.title}
                                >
                                  {isSelected && (
                                    <span className="absolute inset-0 flex items-center justify-center text-white text-[9px] font-black">
                                      ✓
                                    </span>
                                  )}
                                </button>
                              );
                            })}
                          </div>
                          <span className="text-[11px] font-bold text-slate-700 dark:text-zinc-200">
                            {CARD_THEMES.find((t) => t.id === formData.cardTheme)?.title}
                          </span>
                        </div>
                      </div>

                      <div>
                        <label className="text-[10.5px] font-bold text-slate-700 dark:text-zinc-300 block mb-1">
                          🎁 Komşu Esnafa Özel Jest (Opsiyonel)
                        </label>
                        <div className="relative">
                          <Gift className="w-3.5 h-3.5 text-emerald-600 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            placeholder="Örn: %15 İndirim veya Ücretsiz Analiz"
                            value={formData.specialNeighborOffer}
                            onChange={(e) => setFormData({ ...formData, specialNeighborOffer: e.target.value })}
                            className="w-full pl-9 pr-3 py-1.5 h-9 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-900 dark:text-white text-xs font-medium focus:outline-none focus:ring-1.5 focus:ring-amber-500/40"
                          />
                        </div>
                      </div>
                    </div>

                  </div>

                  {/* ----------------------------------------------------------------- */}
                  {/* SAĞ SÜTUN (5 COLS): KARTVİZİT BİRAZ ÜSTE ALINDI & ALTINDA İZİNLER  */}
                  {/* ----------------------------------------------------------------- */}
                  <div className="lg:col-span-5 flex flex-col items-center justify-start space-y-3">
                    
                    {/* Görünüm Başlığı: Doğrudan Açık İletişim */}
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 dark:bg-emerald-500/20 border border-emerald-500/30 text-[11px] font-bold text-emerald-800 dark:text-emerald-300">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span>Doğrudan Açık İletişim Kartviziti</span>
                    </div>

                    {/* Canlı Kartvizit Bileşeni (Üste Alındı) */}
                    <div className="w-full flex justify-center">
                      <ClassicBusinessCard
                        card={livePreviewCard}
                        isAccepted={true}
                        className="shadow-xl hover:scale-[1.01] transition-transform"
                      />
                    </div>

                    {/* KARTVİZİTİN ALTINA YERLEŞTİRİLEN TÜM YASAL İZİN VE ONAYLAR */}
                    <div className="w-full max-w-[340px] p-2.5 rounded-xl bg-amber-50/50 dark:bg-zinc-800/50 border border-amber-200/60 dark:border-zinc-700/60 space-y-1.5 text-xs">
                      <div className="flex items-center justify-between text-[10.5px] font-black text-amber-900 dark:text-amber-200 uppercase tracking-wide">
                        <div className="flex items-center gap-1">
                          <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
                          <span>Yasal İzin ve Onaylar</span>
                        </div>
                        <span className="text-[9px] font-bold text-emerald-700 dark:text-emerald-400">
                          6698 s. KVKK Uyumlu
                        </span>
                      </div>

                      <div className="space-y-1 text-[10px] text-slate-700 dark:text-zinc-300">
                        {/* 1. KVKK */}
                        <div className="flex items-start justify-between gap-1">
                          <label htmlFor="consent-kvkk" className="flex items-start gap-1.5 cursor-pointer leading-tight">
                            <input
                              id="consent-kvkk"
                              type="checkbox"
                              required
                              checked={kvkkConsent}
                              onChange={(e) => setKvkkConsent(e.target.checked)}
                              className="mt-0.5 w-3 h-3 rounded text-amber-500 accent-amber-500 cursor-pointer shrink-0"
                            />
                            <span>
                              <strong className="text-slate-900 dark:text-white">KVKK Açık Rıza:</strong> Kişisel verilerimin esnaf ağında işlenmesini onaylıyorum. <span className="text-rose-500">*</span>
                            </span>
                          </label>
                          <button
                            type="button"
                            onClick={() => setActiveLegalModal('kvkk')}
                            className="text-[9.5px] text-amber-600 dark:text-amber-400 font-bold underline shrink-0 cursor-pointer pt-0.5"
                          >
                            Metin ↗
                          </button>
                        </div>

                        {/* 2. Açık İletişim İzni */}
                        <div className="flex items-start justify-between gap-1">
                          <label htmlFor="consent-privacy" className="flex items-start gap-1.5 cursor-pointer leading-tight">
                            <input
                              id="consent-privacy"
                              type="checkbox"
                              required
                              checked={privacyMaskingConsent}
                              onChange={(e) => setPrivacyMaskingConsent(e.target.checked)}
                              className="mt-0.5 w-3 h-3 rounded text-amber-500 accent-amber-500 cursor-pointer shrink-0"
                            />
                            <span>
                              <strong className="text-slate-900 dark:text-white">Açık İletişim İzni:</strong> İletişim bilgilerimin esnaf ağında ve haritada doğrudan açık olarak yayınlanmasını onaylıyorum. <span className="text-rose-500">*</span>
                            </span>
                          </label>
                          <button
                            type="button"
                            onClick={() => setActiveLegalModal('privacy')}
                            className="text-[9.5px] text-amber-600 dark:text-amber-400 font-bold underline shrink-0 cursor-pointer pt-0.5"
                          >
                            Protokol ↗
                          </button>
                        </div>

                        {/* 3. Temsil Beyanı */}
                        <div className="flex items-start gap-1.5 leading-tight">
                          <input
                            id="consent-truth"
                            type="checkbox"
                            required
                            checked={merchantTruthDeclaration}
                            onChange={(e) => setMerchantTruthDeclaration(e.target.checked)}
                            className="mt-0.5 w-3 h-3 rounded text-amber-500 accent-amber-500 cursor-pointer shrink-0"
                          />
                          <label htmlFor="consent-truth" className="cursor-pointer text-slate-700 dark:text-zinc-300">
                            <strong className="text-slate-900 dark:text-white">Doğruluk Beyanı:</strong> İşletmeyi temsile yetkili olduğumu beyan ederim. <span className="text-rose-500">*</span>
                          </label>
                        </div>

                        {/* 4. İletişim Bildirimleri (İYS) */}
                        <div className="flex items-start justify-between gap-1">
                          <label htmlFor="consent-commercial" className="flex items-start gap-1.5 cursor-pointer leading-tight">
                            <input
                              id="consent-commercial"
                              type="checkbox"
                              checked={commercialMessageConsent}
                              onChange={(e) => setCommercialMessageConsent(e.target.checked)}
                              className="mt-0.5 w-3 h-3 rounded text-amber-500 accent-amber-500 cursor-pointer shrink-0"
                            />
                            <span>
                              <strong className="text-slate-900 dark:text-white">İletişim Bildirimleri (İYS):</strong> Komşulardan ve müşterilerden gelen iletişim taleplerini SMS/e-posta ile almayı kabul ediyorum.
                            </span>
                          </label>
                          <button
                            type="button"
                            onClick={() => setActiveLegalModal('iys')}
                            className="text-[9.5px] text-amber-600 dark:text-amber-400 font-bold underline shrink-0 cursor-pointer pt-0.5"
                          >
                            İYS ↗
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Doğrudan İletişim Bilgi Notu */}
                    <div className="text-[10px] text-emerald-600 dark:text-emerald-400 text-center flex items-center justify-center gap-1 font-semibold">
                      <CheckCircle2 className="w-3 h-3 text-emerald-500 shrink-0" />
                      <span>Kartvizit ve iletişim bilgileriniz haritada doğrudan açık olarak yayınlanır.</span>
                    </div>

                  </div>

                </div>

              </div>

              {/* ========================================================================= */}
              {/* 4. SABİT ALT AKSİYON ÇUBUĞU                                               */}
              {/* ========================================================================= */}
              <div className="shrink-0 px-6 sm:px-8 py-3 border-t border-slate-100 dark:border-zinc-800 bg-slate-50/80 dark:bg-zinc-900/90 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 text-slate-400 text-[11px]">
                  <Lock className="w-3 h-3 text-amber-500" />
                  <span>256-bit SSL · 6698 s. KVKK · Doğrudan İletişim Altyapısı</span>
                </div>

                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={onClose}
                    className="w-1/2 sm:w-auto px-4 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 text-slate-700 dark:text-zinc-300 font-bold text-xs hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                  >
                    Vazgeç
                  </button>

                  <button
                    type="submit"
                    className="w-1/2 sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-xs sm:text-sm shadow-md shadow-amber-500/20 hover:scale-[1.01] active:scale-[0.99] transition-all cursor-pointer whitespace-nowrap"
                  >
                    <span>{isEditMode ? 'Değişiklikleri Kaydet' : 'Kartvizitimi Bölge Esnafına Bırak'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

            </form>
          )}

        </div>
      </div>

      {/* ========================================================================= */}
      {/* 5. YASAL BİLGİLENDİRME MODALI                                             */}
      {/* ========================================================================= */}
      {activeLegalModal && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-950/45 dark:bg-black/70 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-2xl max-h-[85vh] flex flex-col rounded-[2rem] bg-white/95 dark:bg-zinc-900/95 border border-slate-200/90 dark:border-zinc-800 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.18)] dark:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.7)] backdrop-blur-xl ring-1 ring-black/5 dark:ring-white/10 p-6 overflow-hidden">
            <button
              type="button"
              onClick={() => setActiveLegalModal(null)}
              className="absolute top-4 right-4 h-8 w-8 rounded-full bg-slate-100/80 hover:bg-slate-200/90 dark:bg-zinc-800/80 dark:hover:bg-zinc-700 text-slate-400 hover:text-slate-800 dark:text-zinc-400 dark:hover:text-zinc-100 flex items-center justify-center transition-all cursor-pointer z-20"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="mb-3 pb-2 border-b border-slate-100 dark:border-zinc-800">
              <span className="text-[10px] font-black uppercase tracking-wider text-amber-500">
                Girişimbee Hukuk ve Regülasyon
              </span>
              <h3 className="font-display text-lg font-black text-slate-900 dark:text-white mt-0.5">
                Yasal Bilgilendirme ve Güvenlik Protokolleri
              </h3>
            </div>

            <div className="flex-1 overflow-y-auto pr-2 space-y-4 text-xs text-slate-600 dark:text-zinc-300 leading-relaxed">
              <div>
                <h4 className="font-bold text-slate-900 dark:text-white mb-1">
                  1. 6698 Sayılı KVKK Aydınlatma ve Açık Rıza Metni
                </h4>
                <p>
                  Girişimbee Teknoloji A.Ş. veri sorumlusu sıfatıyla; işletme adı, yetkili ad-soyadı, GSM iletişim bilgileri ve konum verilerini Girişimbee Referans platformunda güvenli esnaf eşleştirmesi sağlamak amacıyla işlemektedir. Verileriniz üçüncü şahıslara veya reklam ajanslarına devredilmez.
                </p>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 dark:text-white mb-1">
                  2. Doğrudan Açık İletişim ve Kartvizit Paylaşım Protokolü
                </h4>
                <p>
                  Kartvizitinizi bölge esnafına bıraktığınızda; telefon numaranız, adresiniz ve diğer mesleki iletişim bilgileriniz haritada ve esnaf rehberinde doğrudan açık olarak yayınlanır. Komşu esnaflar ve müşteriler herhangi bir aracı veya bekleme olmadan sizinle doğrudan iletişime geçebilir.
                </p>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 dark:text-white mb-1">
                  3. İşletme Yetki ve Doğruluk Beyanı
                </h4>
                <p>
                  Belirttiğiniz işletmeyi temsile yetkili olduğunuzu ve sunduğunuz mesleki bilgilerin doğruluğunu taahhüt etmektesiniz.
                </p>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 dark:text-white mb-1">
                  4. İletişim Talepleri Bildirimi (İYS)
                </h4>
                <p>
                  Esnaf komşularınızdan ve müşterilerden gelen doğrudan iletişim ve iş birliği talepleri hakkında SMS veya e-posta ile bildirim almayı onaylarsınız. Bu izni dilediğiniz zaman profil ayarlarınızdan yönetebilirsiniz.
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-zinc-800 flex justify-end">
              <button
                type="button"
                onClick={() => setActiveLegalModal(null)}
                className="px-4 py-2 rounded-xl bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950 font-bold text-xs cursor-pointer"
              >
                Anladım ve Kapat
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default LeaveCardModal;
