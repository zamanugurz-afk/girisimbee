'use client';

import { useMemo } from 'react';
import { Input } from '@/components/ui/input';
import { MultiComboboxField } from '@/features/listings/form/fields/multi-combobox-field';
import { FormFieldFooter } from '@/features/listings/form/form-field-footer';
import { CareerManualAssist } from '@/features/candidates/components/CareerManualAssist';
import { rankCareerOptionsByLevel } from '@/features/candidates/ai/rank-options-by-level';
import {
  joinSelectedList,
  MANUAL_OPTION,
  parseSelectedList,
  suggestAchievements,
  suggestResponsibilities,
} from '@/features/candidates/taxonomy/career-taxonomy';
import {
  formatLiveSentenceCaseTr,
  getMeaninglessTextError,
} from '@/features/listings/lib/listing-content-quality';

export type HireRoleNeedsValue = {
  requiredResponsibilities: string;
  requiredResponsibilitiesOther?: string;
  requiredAchievements: string;
  requiredAchievementsOther?: string;
};

export function HireRoleNeedsEditor({
  value,
  onChange,
  disabled,
  sector,
  role,
  experienceLevel,
  errors,
  themeColor = 'teal',
}: {
  value: HireRoleNeedsValue;
  onChange: (patch: Partial<HireRoleNeedsValue>) => void;
  disabled?: boolean;
  sector?: string | null;
  role?: string | null;
  experienceLevel?: string | null;
  errors?: Partial<Record<keyof HireRoleNeedsValue, string>>;
  themeColor?: 'teal' | 'emerald' | 'sky';
}) {
  const respOptions = useMemo(() => {
    const base = rankCareerOptionsByLevel(
      suggestResponsibilities({ sector, role, experienceLevel }),
      experienceLevel,
    );
    return base.includes(MANUAL_OPTION) ? base : [...base, MANUAL_OPTION];
  }, [sector, role, experienceLevel]);

  const achOptions = useMemo(() => {
    const base = rankCareerOptionsByLevel(
      suggestAchievements({ sector, role, experienceLevel }),
      experienceLevel,
    );
    return base.includes(MANUAL_OPTION) ? base : [...base, MANUAL_OPTION];
  }, [sector, role, experienceLevel]);

  const selectedResp = parseSelectedList(value.requiredResponsibilities);
  const selectedAch = parseSelectedList(value.requiredAchievements);
  const wantsManualResp = selectedResp.includes(MANUAL_OPTION);
  const wantsManualAch = selectedAch.includes(MANUAL_OPTION);

  const liveRespOtherError =
    value.requiredResponsibilitiesOther?.trim()
      ? getMeaninglessTextError(value.requiredResponsibilitiesOther) ?? undefined
      : undefined;
  const liveAchOtherError =
    value.requiredAchievementsOther?.trim()
      ? getMeaninglessTextError(value.requiredAchievementsOther) ?? undefined
      : undefined;

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <MultiComboboxField
          id="hire-required-responsibilities"
          label="Aranan temel sorumluluklar *"
          value={selectedResp}
          onChange={(next) =>
            onChange({
              requiredResponsibilities: joinSelectedList(next),
              ...(next.includes(MANUAL_OPTION) ? {} : { requiredResponsibilitiesOther: '' }),
            })
          }
          options={respOptions}
          disabled={disabled || !role}
          error={errors?.requiredResponsibilities}
          placeholder="Pozisyona uygun sorumlulukları seçin"
          searchPlaceholder="Sorumluluk ara…"
          themeColor={themeColor}
        />
        {errors?.requiredResponsibilities ? (
          <FormFieldFooter error={errors.requiredResponsibilities} />
        ) : null}
        {wantsManualResp ? (
          <div className="pt-1.5 space-y-1.5">
            <Input
              value={value.requiredResponsibilitiesOther ?? ''}
              onChange={(e) =>
                onChange({ requiredResponsibilitiesOther: formatLiveSentenceCaseTr(e.target.value) })
              }
              disabled={disabled}
              placeholder="Listede olmayan sorumluluğu yazın (örn: Ekip yönetimi ve haftalık KPI takibi)…"
            />
            {liveRespOtherError ? <FormFieldFooter error={liveRespOtherError} /> : null}
            {value.requiredResponsibilitiesOther?.trim() ? (
              <CareerManualAssist
                kind="responsibility"
                text={value.requiredResponsibilitiesOther}
                catalog={respOptions}
                sector={sector ?? undefined}
                experienceLevel={experienceLevel ?? undefined}
                disabled={disabled}
                onAcceptCatalog={(items) => {
                  const next = [...selectedResp.filter((x) => x !== MANUAL_OPTION)];
                  for (const item of items) {
                    if (!next.includes(item)) next.push(item);
                  }
                  onChange({
                    requiredResponsibilities: joinSelectedList(next),
                    requiredResponsibilitiesOther: '',
                  });
                }}
              />
            ) : null}
          </div>
        ) : null}
      </div>

      <div className="space-y-1.5">
        <MultiComboboxField
          id="hire-required-achievements"
          label="Öne çıkan başarı beklentisi (opsiyonel)"
          value={selectedAch}
          onChange={(next) =>
            onChange({
              requiredAchievements: joinSelectedList(next),
              ...(next.includes(MANUAL_OPTION) ? {} : { requiredAchievementsOther: '' }),
            })
          }
          options={achOptions}
          disabled={disabled || !role}
          error={errors?.requiredAchievements}
          placeholder="Beklenen başarı ve hedefleri seçin (opsiyonel)"
          searchPlaceholder="Başarı beklentisi ara…"
          themeColor={themeColor}
        />
        {errors?.requiredAchievements ? (
          <FormFieldFooter error={errors.requiredAchievements} />
        ) : null}
        {wantsManualAch ? (
          <div className="pt-1.5 space-y-1.5">
            <Input
              value={value.requiredAchievementsOther ?? ''}
              onChange={(e) =>
                onChange({ requiredAchievementsOther: formatLiveSentenceCaseTr(e.target.value) })
              }
              disabled={disabled}
              placeholder="Listede olmayan başarı beklentisini yazın (örn: SLA karşılama oranının %95 üzerine çıkarılması)…"
            />
            {liveAchOtherError ? <FormFieldFooter error={liveAchOtherError} /> : null}
            {value.requiredAchievementsOther?.trim() ? (
              <CareerManualAssist
                kind="achievement"
                text={value.requiredAchievementsOther}
                catalog={achOptions}
                sector={sector ?? undefined}
                experienceLevel={experienceLevel ?? undefined}
                disabled={disabled}
                onAcceptCatalog={(items) => {
                  const next = [...selectedAch.filter((x) => x !== MANUAL_OPTION)];
                  for (const item of items) {
                    if (!next.includes(item)) next.push(item);
                  }
                  onChange({
                    requiredAchievements: joinSelectedList(next),
                    requiredAchievementsOther: '',
                  });
                }}
              />
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
