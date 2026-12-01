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
import { PoolEquipmentItem } from '../data/available-equipment-pool';
import {
  PackagePlus,
  Search,
  Check,
  Plus,
  Minus,
  Sparkles,
  Layers,
  Tag,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export interface SelectedEquipmentWithQty {
  item: PoolEquipmentItem;
  qty: number;
}

interface EquipmentMultiSelectModalProps {
  isOpen: boolean;
  onClose: () => void;
  sectorName: string;
  categoryGroup: string;
  availableEquipments: PoolEquipmentItem[];
  onAddEquipments: (selectedItems: SelectedEquipmentWithQty[]) => void;
}

export const EquipmentMultiSelectModal: React.FC<EquipmentMultiSelectModalProps> = ({
  isOpen,
  onClose,
  sectorName,
  categoryGroup,
  availableEquipments,
  onAddEquipments,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'sector' | 'universal'>('all');
  const [selectedItemsMap, setSelectedItemsMap] = useState<Map<string, number>>(new Map());

  // Filtered equipments
  const filteredEquipments = useMemo(() => {
    let list = availableEquipments;

    if (activeTab === 'sector') {
      list = list.filter((e) => e.categoryGroup === categoryGroup);
    } else if (activeTab === 'universal') {
      list = list.filter((e) => e.categoryGroup === 'all');
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (e) =>
          e.name.toLowerCase().includes(q) ||
          e.description.toLowerCase().includes(q) ||
          (e.badge && e.badge.toLowerCase().includes(q))
      );
    }

    return list;
  }, [availableEquipments, activeTab, categoryGroup, searchQuery]);

  const sectorEquipmentsCount = useMemo(
    () => availableEquipments.filter((e) => e.categoryGroup === categoryGroup).length,
    [availableEquipments, categoryGroup]
  );

  const universalEquipmentsCount = useMemo(
    () => availableEquipments.filter((e) => e.categoryGroup === 'all').length,
    [availableEquipments]
  );

  // Toggle selection
  const handleToggleItem = (item: PoolEquipmentItem) => {
    setSelectedItemsMap((prev) => {
      const next = new Map(prev);
      if (next.has(item.id)) {
        next.delete(item.id);
      } else {
        next.set(item.id, 1);
      }
      return next;
    });
  };

  // Update quantity of selected item
  const handleUpdateQty = (itemId: string, delta: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedItemsMap((prev) => {
      const next = new Map(prev);
      const current = next.get(itemId) || 1;
      const updated = current + delta;
      if (updated <= 0) {
        next.delete(itemId);
      } else {
        next.set(itemId, updated);
      }
      return next;
    });
  };

  // Select all in current view
  const handleSelectAllInView = () => {
    setSelectedItemsMap((prev) => {
      const next = new Map(prev);
      filteredEquipments.forEach((e) => {
        if (!next.has(e.id)) {
          next.set(e.id, 1);
        }
      });
      return next;
    });
  };

  // Clear selections
  const handleClearSelection = () => {
    setSelectedItemsMap(new Map());
  };

  // Submit
  const handleConfirm = () => {
    const itemsToAdd: SelectedEquipmentWithQty[] = [];
    selectedItemsMap.forEach((qty, id) => {
      const item = availableEquipments.find((e) => e.id === id);
      if (item && qty > 0) {
        itemsToAdd.push({ item, qty });
      }
    });

    if (itemsToAdd.length > 0) {
      onAddEquipments(itemsToAdd);
      setSelectedItemsMap(new Map());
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
        <div className="p-5 pb-4 border-b border-slate-100 dark:border-zinc-800 bg-gradient-to-br from-blue-500/10 via-indigo-50/40 to-white dark:from-blue-950/20 dark:via-zinc-900 dark:to-zinc-900">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 shadow-2xs border border-blue-500/30">
                <PackagePlus className="w-5 h-5" />
              </div>
              <div>
                <DialogTitle className="text-base font-bold text-slate-900 dark:text-zinc-100 flex items-center gap-2">
                  <span>Demirbaş ve Ekipman Parkuruna Ekle</span>
                  <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/60 text-blue-800 dark:text-blue-300 border border-blue-300 dark:border-blue-700">
                    Çoklu Seçim
                  </span>
                </DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                  <span className="font-semibold text-slate-700 dark:text-zinc-300">{sectorName}</span> için sektörel ve genel ticari demirbaşlardan dilediğinizi seçip tek seferde ekleyebilirsiniz.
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
                placeholder="Demirbaş veya cihaz ara (Örn: POS, Tabela, Klima, Kamera, Espresso, Jeneratör)..."
                className="w-full h-9 pl-9 pr-8 rounded-xl bg-white dark:bg-zinc-800/80 border border-slate-200 dark:border-zinc-700 text-xs text-slate-900 dark:text-zinc-100 placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-blue-500/40"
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
                      ? 'bg-blue-600 text-white shadow-2xs'
                      : 'bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400 hover:bg-slate-200'
                  )}
                >
                  Tümü ({availableEquipments.length})
                </button>
                {sectorEquipmentsCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setActiveTab('sector')}
                    className={cn(
                      'px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all',
                      activeTab === 'sector'
                        ? 'bg-blue-600 text-white shadow-2xs'
                        : 'bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400 hover:bg-slate-200'
                    )}
                  >
                    Sektöre Özel ({sectorEquipmentsCount})
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setActiveTab('universal')}
                  className={cn(
                    'px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all',
                    activeTab === 'universal'
                      ? 'bg-blue-600 text-white shadow-2xs'
                      : 'bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400 hover:bg-slate-200'
                  )}
                >
                  Genel Ticari ({universalEquipmentsCount})
                </button>
              </div>

              {filteredEquipments.length > 0 && (
                <button
                  type="button"
                  onClick={handleSelectAllInView}
                  className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                >
                  Görünenleri Tümünü Seç
                </button>
              )}
            </div>
          </div>
        </div>

        {/* 2. Scrollable Equipment Cards List */}
        <div className="p-4 max-h-[340px] overflow-y-auto space-y-2 scrollbar-thin">
          {filteredEquipments.length === 0 ? (
            <div className="py-10 text-center space-y-1">
              <Layers className="w-8 h-8 text-muted-foreground/40 mx-auto" />
              <p className="text-xs font-semibold text-slate-600 dark:text-zinc-400">
                Aradığınız kriterlere uygun demirbaş bulunamadı.
              </p>
              <p className="text-[11px] text-muted-foreground">
                Farklı bir arama terimi deneyebilir veya sekmeleri değiştirebilirsiniz.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {filteredEquipments.map((item) => {
                const isSelected = selectedItemsMap.has(item.id);
                const qty = selectedItemsMap.get(item.id) || 1;
                const isSectorSpecific = item.categoryGroup !== 'all';

                return (
                  <div
                    key={item.id}
                    onClick={() => handleToggleItem(item)}
                    className={cn(
                      'p-2.5 rounded-2xl border text-left cursor-pointer transition-all flex flex-col justify-between gap-2 shadow-2xs select-none',
                      isSelected
                        ? 'bg-blue-50/80 dark:bg-blue-950/30 border-blue-500 ring-2 ring-blue-500/30'
                        : 'bg-white dark:bg-zinc-800/60 border-slate-200 dark:border-zinc-700 hover:border-blue-300 dark:hover:border-blue-700'
                    )}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-1.5">
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                          <div
                            className={cn(
                              'w-4 h-4 rounded-md border flex items-center justify-center shrink-0 transition-colors',
                              isSelected
                                ? 'bg-blue-600 border-blue-600 text-white'
                                : 'border-slate-300 dark:border-zinc-600 bg-white dark:bg-zinc-800'
                            )}
                          >
                            {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                          </div>
                          <h4 className="text-xs font-bold text-slate-900 dark:text-zinc-100 leading-tight truncate">
                            {item.name}
                          </h4>
                        </div>

                        {item.badge && (
                          <span className={cn(
                            'text-[9px] font-bold px-1.5 py-0.2 rounded shrink-0',
                            isSectorSpecific
                              ? 'bg-purple-100 dark:bg-purple-900/60 text-purple-700 dark:text-purple-300'
                              : 'bg-slate-100 dark:bg-zinc-700 text-slate-600 dark:text-zinc-300'
                          )}>
                            {item.badge}
                          </span>
                        )}
                      </div>

                      <p className="text-[10px] text-muted-foreground mt-1 line-clamp-2 leading-relaxed">
                        {item.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-1 border-t border-slate-100 dark:border-zinc-700/60 text-[10px]">
                      <span className="text-slate-900 dark:text-zinc-100 font-black">
                        {formatCurrency(item.unitCost)} <span className="font-normal text-muted-foreground">/ {item.unitLabel}</span>
                      </span>

                      {isSelected ? (
                        <div className="flex items-center gap-1 bg-white dark:bg-zinc-800 px-1 py-0.5 rounded-lg border border-blue-200 dark:border-blue-800 shrink-0">
                          <button
                            type="button"
                            onClick={(e) => handleUpdateQty(item.id, -1, e)}
                            className="w-4 h-4 rounded bg-slate-100 dark:bg-zinc-700 hover:bg-slate-200 flex items-center justify-center text-[10px]"
                            title="Azalt"
                          >
                            <Minus className="w-2.5 h-2.5" />
                          </button>
                          <span className="w-5 text-center font-bold text-xs">{qty}</span>
                          <button
                            type="button"
                            onClick={(e) => handleUpdateQty(item.id, 1, e)}
                            className="w-4 h-4 rounded bg-slate-100 dark:bg-zinc-700 hover:bg-slate-200 flex items-center justify-center text-[10px]"
                            title="Artır"
                          >
                            <Plus className="w-2.5 h-2.5" />
                          </button>
                        </div>
                      ) : (
                        <span className="text-blue-600 dark:text-blue-400 font-semibold text-[10.5px]">
                          + Seç
                        </span>
                      )}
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
            {selectedItemsMap.size > 0 ? (
              <>
                <span className="text-xs font-bold text-blue-700 dark:text-blue-300 px-2.5 py-1 rounded-lg bg-blue-100 dark:bg-blue-950/80 border border-blue-300 dark:border-blue-700">
                  {selectedItemsMap.size} Ekipman Seçildi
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
                Eklemek istediğiniz demirbaşları işaretleyin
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
              disabled={selectedItemsMap.size === 0}
              onClick={handleConfirm}
              className="h-8.5 px-4 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-xs gap-1.5 disabled:opacity-50"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>
                {selectedItemsMap.size > 0
                  ? `Parkura Ekle (${selectedItemsMap.size})`
                  : 'Parkura Ekle'}
              </span>
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
