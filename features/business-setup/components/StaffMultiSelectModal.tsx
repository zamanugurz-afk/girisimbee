'use client';

import React, { useState, useMemo } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { PoolStaffRole } from '../data/available-staff-pool';
import {
  Users,
  Search,
  Check,
  Plus,
  Briefcase,
  DollarSign,
  Sparkles,
  ShieldCheck,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface StaffMultiSelectModalProps {
  isOpen: boolean;
  onClose: () => void;
  sectorName: string;
  categoryGroup: string;
  availableRoles: PoolStaffRole[];
  onAddRoles: (selectedRoles: PoolStaffRole[]) => void;
}

export const StaffMultiSelectModal: React.FC<StaffMultiSelectModalProps> = ({
  isOpen,
  onClose,
  sectorName,
  categoryGroup,
  availableRoles,
  onAddRoles,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'sector' | 'universal'>('all');
  const [selectedRoleNames, setSelectedRoleNames] = useState<Set<string>>(new Set());

  // Filtered roles based on search and category tab
  const filteredRoles = useMemo(() => {
    let list = availableRoles;

    if (activeTab === 'sector') {
      list = list.filter((r) => r.categoryGroup === categoryGroup);
    } else if (activeTab === 'universal') {
      list = list.filter((r) => r.categoryGroup === 'all');
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (r) =>
          r.role.toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q)
      );
    }

    return list;
  }, [availableRoles, activeTab, categoryGroup, searchQuery]);

  const sectorRolesCount = useMemo(
    () => availableRoles.filter((r) => r.categoryGroup === categoryGroup).length,
    [availableRoles, categoryGroup]
  );

  const universalRolesCount = useMemo(
    () => availableRoles.filter((r) => r.categoryGroup === 'all').length,
    [availableRoles]
  );

  // Toggle single role selection
  const handleToggleRole = (roleName: string) => {
    setSelectedRoleNames((prev) => {
      const next = new Set(prev);
      if (next.has(roleName)) {
        next.delete(roleName);
      } else {
        next.add(roleName);
      }
      return next;
    });
  };

  // Select all in current view
  const handleSelectAllInView = () => {
    setSelectedRoleNames((prev) => {
      const next = new Set(prev);
      filteredRoles.forEach((r) => next.add(r.role));
      return next;
    });
  };

  // Clear selections
  const handleClearSelection = () => {
    setSelectedRoleNames(new Set());
  };

  // Submit and add selected roles
  const handleConfirm = () => {
    const rolesToAdd = availableRoles.filter((r) => selectedRoleNames.has(r.role));
    if (rolesToAdd.length > 0) {
      onAddRoles(rolesToAdd);
      setSelectedRoleNames(new Set());
      setSearchQuery('');
      onClose();
    }
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY',
      maximumFractionDigits: 0,
    }).format(val);
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-2xl p-0 gap-0 overflow-hidden rounded-3xl border-2 border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xl">
        {/* 1. Header */}
        <div className="p-5 pb-4 border-b border-slate-100 dark:border-zinc-800 bg-gradient-to-br from-amber-500/10 via-amber-50/40 to-white dark:from-amber-950/20 dark:via-zinc-900 dark:to-zinc-900">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 shadow-2xs border border-amber-500/30">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <DialogTitle className="text-base font-bold text-slate-900 dark:text-zinc-100 flex items-center gap-2">
                  <span>Kadroya Personel ve Pozisyon Ekle</span>
                  <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-700">
                    Çoklu Seçim
                  </span>
                </DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                  <span className="font-semibold text-slate-700 dark:text-zinc-300">{sectorName}</span> için uygun rollerden dilediğiniz kadarını işaretleyip tek seferde ekleyebilirsiniz.
                </DialogDescription>
              </div>
            </div>
          </div>

          {/* Arama & Kategori Sekmeleri */}
          <div className="mt-4 space-y-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Pozisyon veya görev ara (Örn: Kasiyer, Temizlik, Garson, Satış)..."
                className="w-full h-9 pl-9 pr-8 rounded-xl bg-white dark:bg-zinc-800/80 border border-slate-200 dark:border-zinc-700 text-xs text-slate-900 dark:text-zinc-100 placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-amber-500/40"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setActiveTab('all')}
                  className={cn(
                    'px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all',
                    activeTab === 'all'
                      ? 'bg-amber-500 text-white shadow-2xs'
                      : 'bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400 hover:bg-slate-200'
                  )}
                >
                  Tümü ({availableRoles.length})
                </button>
                {sectorRolesCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setActiveTab('sector')}
                    className={cn(
                      'px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all',
                      activeTab === 'sector'
                        ? 'bg-amber-500 text-white shadow-2xs'
                        : 'bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400 hover:bg-slate-200'
                    )}
                  >
                    Sektöre Özel ({sectorRolesCount})
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setActiveTab('universal')}
                  className={cn(
                    'px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all',
                    activeTab === 'universal'
                      ? 'bg-amber-500 text-white shadow-2xs'
                      : 'bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400 hover:bg-slate-200'
                  )}
                >
                  Genel İşletme ({universalRolesCount})
                </button>
              </div>

              {filteredRoles.length > 0 && (
                <button
                  type="button"
                  onClick={handleSelectAllInView}
                  className="text-[11px] font-semibold text-amber-600 dark:text-amber-400 hover:underline"
                >
                  Görünenleri Tümünü Seç
                </button>
              )}
            </div>
          </div>
        </div>

        {/* 2. Scrollable Role Cards List */}
        <div className="p-4 max-h-[340px] overflow-y-auto space-y-2 scrollbar-thin">
          {filteredRoles.length === 0 ? (
            <div className="py-10 text-center space-y-1">
              <Briefcase className="w-8 h-8 text-muted-foreground/40 mx-auto" />
              <p className="text-xs font-semibold text-slate-600 dark:text-zinc-400">
                Aradığınız kriterlere uygun pozisyon bulunamadı.
              </p>
              <p className="text-[11px] text-muted-foreground">
                Farklı bir arama terimi deneyebilir veya sekmeleri değiştirebilirsiniz.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {filteredRoles.map((r) => {
                const isSelected = selectedRoleNames.has(r.role);
                const employerCost = Math.round(r.avgSalary * 1.48);
                const isSectorSpecific = r.categoryGroup !== 'all';

                return (
                  <div
                    key={r.role}
                    onClick={() => handleToggleRole(r.role)}
                    className={cn(
                      'p-2.5 rounded-2xl border text-left cursor-pointer transition-all flex flex-col justify-between gap-2 shadow-2xs select-none',
                      isSelected
                        ? 'bg-amber-50/80 dark:bg-amber-950/30 border-amber-500 ring-2 ring-amber-500/30'
                        : 'bg-white dark:bg-zinc-800/60 border-slate-200 dark:border-zinc-700 hover:border-amber-300 dark:hover:border-amber-700'
                    )}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-1.5">
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                          <div
                            className={cn(
                              'w-4 h-4 rounded-md border flex items-center justify-center shrink-0 transition-colors',
                              isSelected
                                ? 'bg-amber-500 border-amber-500 text-white'
                                : 'border-slate-300 dark:border-zinc-600 bg-white dark:bg-zinc-800'
                            )}
                          >
                            {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                          </div>
                          <h4 className="text-xs font-bold text-slate-900 dark:text-zinc-100 leading-tight truncate">
                            {r.role}
                          </h4>
                        </div>

                        {isSectorSpecific ? (
                          <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-purple-100 dark:bg-purple-900/60 text-purple-700 dark:text-purple-300 shrink-0">
                            Sektörel
                          </span>
                        ) : (
                          <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-slate-100 dark:bg-zinc-700 text-slate-600 dark:text-zinc-300 shrink-0">
                            Genel
                          </span>
                        )}
                      </div>

                      <p className="text-[10px] text-muted-foreground mt-1 line-clamp-2 leading-relaxed">
                        {r.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-1 border-t border-slate-100 dark:border-zinc-700/60 text-[10px]">
                      <span className="text-slate-600 dark:text-zinc-400 font-medium">
                        Net: <strong className="text-slate-900 dark:text-zinc-100 font-bold">{formatCurrency(r.avgSalary)}</strong>
                      </span>
                      <span className="text-amber-700 dark:text-amber-300 font-bold">
                        İşveren: {formatCurrency(employerCost)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* 3. Footer */}
        <div className="p-4 border-t border-slate-100 dark:border-zinc-800 bg-slate-50/60 dark:bg-zinc-800/40 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {selectedRoleNames.size > 0 ? (
              <>
                <span className="text-xs font-bold text-amber-700 dark:text-amber-300 px-2.5 py-1 rounded-lg bg-amber-100 dark:bg-amber-950/80 border border-amber-300 dark:border-amber-700">
                  {selectedRoleNames.size} Pozisyon Seçildi
                </span>
                <button
                  type="button"
                  onClick={handleClearSelection}
                  className="text-[11px] text-muted-foreground hover:text-rose-600 underline"
                >
                  Temizle
                </button>
              </>
            ) : (
              <span className="text-xs text-muted-foreground">
                Eklemek istediğiniz pozisyonları işaretleyin
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
              className="h-8.5 px-3 rounded-xl text-xs font-semibold"
            >
              Vazgeç
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={selectedRoleNames.size === 0}
              onClick={handleConfirm}
              className="h-8.5 px-4 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-600 text-white shadow-xs gap-1.5 disabled:opacity-50"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>
                {selectedRoleNames.size > 0
                  ? `Kadroya Ekle (${selectedRoleNames.size})`
                  : 'Kadroya Ekle'}
              </span>
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
