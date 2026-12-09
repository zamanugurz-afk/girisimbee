'use client';

import { useMemo } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { SingleComboboxField } from '@/features/listings/form/fields/single-combobox-field';
import {
  CAREER_LANGUAGE_LEVEL_OPTIONS,
  CAREER_LANGUAGE_OPTIONS,
  createEmptyLanguageEntry,
  MANUAL_OPTION_SHORT,
  type CareerLanguageEntry,
} from '@/features/candidates/taxonomy/career-taxonomy';
import { formatLiveTitleCaseTr } from '@/features/listings/lib/listing-content-quality';

export function CareerLanguagesEditor({
  value,
  onChange,
  disabled,
  error,
  themeColor,
  audience = 'seeker',
}: {
  value: CareerLanguageEntry[];
  onChange: (next: CareerLanguageEntry[]) => void;
  disabled?: boolean;
  error?: string | null;
  themeColor?: string;
  audience?: 'seeker' | 'hire';
}) {
  const activeTheme = themeColor ?? (audience === 'hire' ? 'emerald' : 'sky');
  const rows =
    value.length > 0
      ? value
      : [{ id: 'default-lang-1', language: '', languageOther: '', level: '' }];

  const languageOptions = useMemo(() => {
    const priority = ['İngilizce', 'Almanca', 'Fransızca', 'İspanyolca', 'Rusça', 'Arapça'];
    const base = [...CAREER_LANGUAGE_OPTIONS];
    const top = priority.filter((p) => base.includes(p));
    const rest = base.filter((b) => !top.includes(b));
    return [...top, ...rest];
  }, []);

  const levelOptions = useMemo(() => [...CAREER_LANGUAGE_LEVEL_OPTIONS], []);

  function updateRow(id: string, patch: Partial<CareerLanguageEntry>) {
    onChange(rows.map((row) => (row.id === id ? { ...row, ...patch } : row)));
  }

  return (
    <div className="space-y-3">
      <div>
        <Label className="text-sm font-semibold text-foreground">Yabancı dil</Label>
        <p className="mt-0.5 text-xs text-muted-foreground">
          Dil ve seviye ayrı seçilir. Birden fazla dil ekleyebilirsiniz.
        </p>
      </div>

      {rows.map((row, index) => {
        const isManual = row.language === MANUAL_OPTION_SHORT || row.language === 'Diğer';
        return (
          <div
            key={row.id}
            className="grid gap-3 rounded-xl border border-border/70 bg-muted/15 p-3 sm:grid-cols-[1fr_1fr_auto] items-end"
          >
            <div className="space-y-1.5 min-w-0">
              <Label htmlFor={`lang-${row.id}`} className="text-sm font-semibold text-foreground">
                Dil {index + 1}
              </Label>
              <SingleComboboxField
                id={`lang-${row.id}`}
                value={row.language || ''}
                options={languageOptions}
                onChange={(val) =>
                  updateRow(row.id, {
                    language: val,
                    ...(val === MANUAL_OPTION_SHORT || val === 'Diğer' ? {} : { languageOther: '' }),
                  })
                }
                disabled={disabled}
                placeholder="Dil seçin"
                searchPlaceholder="Dil ara…"
                themeColor={activeTheme}
              />
              {isManual && (
                <Input
                  lang="tr"
                  spellCheck
                  className="mt-1.5"
                  value={row.languageOther ?? ''}
                  onChange={(e) =>
                    updateRow(row.id, { languageOther: formatLiveTitleCaseTr(e.target.value) })
                  }
                  disabled={disabled}
                  placeholder="Dil adını yazın…"
                />
              )}
            </div>

            <div className="space-y-1.5 min-w-0">
              <Label htmlFor={`level-${row.id}`} className="text-sm font-semibold text-foreground">
                Dil seviyesi
              </Label>
              <SingleComboboxField
                id={`level-${row.id}`}
                value={row.level || ''}
                options={levelOptions}
                onChange={(val) => updateRow(row.id, { level: val })}
                disabled={disabled}
                placeholder="Seviye seçin"
                searchPlaceholder="Seviye ara…"
                themeColor={activeTheme}
              />
            </div>

            <div className="flex items-end pb-0.5">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-9 w-9 p-0 text-destructive hover:bg-destructive/10"
                disabled={disabled}
                onClick={() => {
                  if (rows.length <= 1) onChange([createEmptyLanguageEntry()]);
                  else onChange(rows.filter((r) => r.id !== row.id));
                }}
                title="Dili kaldır"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        );
      })}

      {error ? <p className="text-sm text-destructive">{error}</p> : null}

      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={disabled}
        onClick={() => onChange([...rows, createEmptyLanguageEntry()])}
      >
        <Plus className="mr-1.5 h-3.5 w-3.5" />
        Dil ekle
      </Button>
    </div>
  );
}
