'use client';

import { useMemo } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { MultiComboboxField } from '@/features/listings/form/fields/multi-combobox-field';
import { FormFieldFooter } from '@/features/listings/form/form-field-footer';
import { CareerManualAssist } from '@/features/candidates/components/CareerManualAssist';
import { useOccupationalSuggestionCatalog } from '@/features/candidates/hooks/use-occupational-suggestions';
import {
  isManualCareerOption,
  joinSelectedList,
  MANUAL_OPTION,
  parseSelectedList,
} from '@/features/candidates/taxonomy/career-taxonomy';
import { resolveOccupationalSuggestions } from '@/features/candidates/taxonomy/occupational-suggestions';
import { estimateTotalExperienceYears } from '@/features/candidates/lib/career-experience-dates';
import {
  formatLiveTitleCaseTr,
  getMeaninglessTextError,
} from '@/features/listings/lib/listing-content-quality';
import type { CareerExperience } from '@/features/candidates/config/career-profile-fields';

type SkillsValue = {
  professionalSkills: string;
  professionalSkillsOther?: string;
  technicalSkills: string;
  technicalSkillsOther?: string;
  leadershipExperience: string;
  tools: string;
  toolsOther?: string;
};

function uniqKeepOrder(values: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const value of values) {
    if (!value || seen.has(value)) continue;
    seen.add(value);
    out.push(value);
  }
  return out;
}

export function CareerSkillsEditor({
  value,
  onChange,
  disabled,
  sector,
  role,
  roleOther,
  experienceLevel,
  errors,
  audience = 'seeker',
  experienceRoles,
  experiences,
  section = 'all',
}: {
  value: SkillsValue;
  onChange: (patch: Partial<SkillsValue>) => void;
  disabled?: boolean;
  sector?: string | null;
  role?: string | null;
  roleOther?: string | null;
  experienceLevel?: string | null;
  errors?: Partial<Record<keyof SkillsValue, string>>;
  audience?: 'seeker' | 'hire';
  experienceRoles?: string[];
  experiences?: CareerExperience[];
  section?: 'all' | 'skills' | 'tools';
}) {
  const isHire = audience === 'hire';
  const suggestions = useMemo(
    () =>
      resolveOccupationalSuggestions({
        audience: isHire ? 'hire' : 'seeker',
        sector,
        role,
        roleOther,
        experienceLevel,
        totalExperienceYears: estimateTotalExperienceYears(experiences ?? []),
        experiences: experiences?.length
          ? experiences
          : (experienceRoles ?? []).map((item) => ({ role: item })),
        professionalSkills: value.professionalSkills,
        technicalSkills: value.technicalSkills,
        tools: value.tools,
      }),
    [
      isHire,
      sector,
      role,
      roleOther,
      experienceLevel,
      experiences,
      experienceRoles,
      value.professionalSkills,
      value.technicalSkills,
      value.tools,
    ],
  );
  const catalog = useOccupationalSuggestionCatalog(suggestions, {
    audience: isHire ? 'hire' : 'seeker',
    sector,
    role,
    roleOther,
    experienceLevel,
    experiences,
    totalExperienceYears: estimateTotalExperienceYears(experiences ?? []),
  });

  const professionalOptions = useMemo(
    () => uniqKeepOrder([...catalog.professionalSkills, MANUAL_OPTION]),
    [catalog.professionalSkills],
  );
  const technicalOptions = useMemo(
    () => uniqKeepOrder([...catalog.technicalSkills, MANUAL_OPTION]),
    [catalog.technicalSkills],
  );
  const toolOptions = useMemo(() => {
    const raw = uniqKeepOrder([...catalog.tools, MANUAL_OPTION]);
    const isTechSector = /bilişim|yazılım|teknoloji|software|it\b|veri|yapay zeka/i.test(
      `${sector ?? ''} ${role ?? ''} ${roleOther ?? ''}`,
    );
    if (isTechSector) return raw;

    // For non-tech sectors (banking, finance, sales, ops, hospitality), prioritize universal business tools
    // and push developer-only IDEs/DevOps tools to the bottom
    const universalFirst = [
      'Excel',
      'Outlook',
      'Word',
      'PowerPoint',
      'Microsoft Office',
      'Power BI',
      'SAP',
      'Logo',
      'CRM',
      'ERP',
      'Canva',
      'Google Workspace',
    ];
    const devOnlyRe =
      /(android studio|apache airflow|docker|kubernetes|terraform|jenkins|ansible|pytorch|tensorflow|xcode|intellij|vscode|git\b|github|gitlab|graphql|redis|kafka)/i;

    const top: string[] = [];
    const mid: string[] = [];
    const bottom: string[] = [];
    for (const item of raw) {
      if (item === MANUAL_OPTION) continue;
      if (devOnlyRe.test(item)) bottom.push(item);
      else if (universalFirst.some((u) => item.toLowerCase().includes(u.toLowerCase()))) top.push(item);
      else mid.push(item);
    }
    return uniqKeepOrder([...top, ...mid, ...bottom, MANUAL_OPTION]);
  }, [catalog.tools, sector, role, roleOther]);

  const selectedProfessional = parseSelectedList(value.professionalSkills);
  const selectedTechnical = parseSelectedList(value.technicalSkills);
  const selectedTools = parseSelectedList(value.tools);

  const wantsManualProfessional = selectedProfessional.some((item) => isManualCareerOption(item));
  const wantsManualTechnical = selectedTechnical.some((item) => isManualCareerOption(item));
  const wantsManualTools = selectedTools.some((item) => isManualCareerOption(item));

  const experienceManualText = (experiences ?? [])
    .flatMap((exp) => [exp.responsibilitiesOther, exp.achievementsOther, exp.roleOther])
    .map((part) => (part ?? '').trim())
    .filter(Boolean)
    .join('\n');

  const themeColor = isHire ? 'emerald' : 'sky';
  const showSkills = section === 'all' || section === 'skills';
  const showTools = section === 'all' || section === 'tools';

  return (
    <div className="space-y-4">
      {showSkills && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-start">
          <div className="space-y-1.5 min-w-0">
            <Label htmlFor="career-professional-skills" className="text-sm font-semibold text-foreground">
              {isHire ? 'Aranan mesleki yetkinlikler' : 'Mesleki yetkinlikler'} <span className="text-destructive">*</span>
            </Label>
            <MultiComboboxField
              id="career-professional-skills"
              label={isHire ? 'Aranan mesleki yetkinlikler' : 'Mesleki yetkinlikler'}
              value={selectedProfessional}
              onChange={(next) => onChange({ professionalSkills: joinSelectedList(next) })}
              options={professionalOptions}
              disabled={disabled}
              error={errors?.professionalSkills}
              placeholder="Mesleki yetkinlik seçin"
              searchPlaceholder="Yetkinlik ara veya yazın…"
              themeColor={themeColor}
            />
            {errors?.professionalSkills ? (
              <FormFieldFooter error={errors.professionalSkills} />
            ) : null}
            {wantsManualProfessional && (
              <div className="pt-1.5">
                <Input
                  lang="tr"
                  spellCheck
                  value={value.professionalSkillsOther ?? ''}
                  onChange={(e) =>
                    onChange({ professionalSkillsOther: formatLiveTitleCaseTr(e.target.value) })
                  }
                  disabled={disabled}
                  placeholder="Listede olmayan yetkinliği yazın…"
                />
                {getMeaninglessTextError(value.professionalSkillsOther ?? '') ? (
                  <FormFieldFooter error={getMeaninglessTextError(value.professionalSkillsOther ?? '') ?? undefined} />
                ) : null}
              </div>
            )}
          </div>

          <div className="space-y-1.5 min-w-0">
            <Label htmlFor="career-technical-skills" className="text-sm font-semibold text-foreground">
              {isHire ? 'Aranan teknik yetkinlikler' : 'Teknik yetkinlikler'}
            </Label>
            <MultiComboboxField
              id="career-technical-skills"
              label={isHire ? 'Aranan teknik yetkinlikler' : 'Teknik yetkinlikler'}
              value={selectedTechnical}
              onChange={(next) => onChange({ technicalSkills: joinSelectedList(next) })}
              options={technicalOptions}
              disabled={disabled}
              error={errors?.technicalSkills}
              placeholder="Teknik yetkinlik seçin"
              searchPlaceholder="Teknik yetkinlik ara…"
              themeColor={themeColor}
            />
            {errors?.technicalSkills ? (
              <FormFieldFooter error={errors.technicalSkills} />
            ) : null}
            {wantsManualTechnical && (
              <div className="pt-1.5">
                <Input
                  lang="tr"
                  spellCheck
                  value={value.technicalSkillsOther ?? ''}
                  onChange={(e) =>
                    onChange({ technicalSkillsOther: formatLiveTitleCaseTr(e.target.value) })
                  }
                  disabled={disabled}
                  placeholder="Listede olmayan teknik yetkinliği yazın…"
                />
                {getMeaninglessTextError(value.technicalSkillsOther ?? '') ? (
                  <FormFieldFooter error={getMeaninglessTextError(value.technicalSkillsOther ?? '') ?? undefined} />
                ) : null}
              </div>
            )}
          </div>
        </div>
      )}

      {showSkills && !isHire && (wantsManualProfessional || experienceManualText.length >= 8) ? (
        <CareerManualAssist
          kind="skill"
          text={value.professionalSkillsOther || experienceManualText}
          catalog={catalog.professionalSkills}
          sector={sector ?? undefined}
          role={role ?? undefined}
          experienceLevel={experienceLevel ?? undefined}
          disabled={disabled}
          onAcceptCatalog={(items) => {
            const current = parseSelectedList(value.professionalSkills);
            const merged = uniqKeepOrder([...current, ...items]);
            if (wantsManualProfessional && !merged.some((item) => isManualCareerOption(item))) {
              merged.push(MANUAL_OPTION);
            }
            onChange({ professionalSkills: joinSelectedList(merged) });
          }}
        />
      ) : null}

      {showTools && (
        <div className="space-y-1.5 min-w-0">
          <Label htmlFor="career-tools" className="text-sm font-semibold text-foreground">
            {isHire ? 'Aranan araçlar / programlar' : 'Kullanılan araçlar / programlar'}
          </Label>
          <MultiComboboxField
            id="career-tools"
            label={isHire ? 'Aranan araçlar / programlar' : 'Kullanılan araçlar / programlar'}
            value={selectedTools}
            onChange={(next) => onChange({ tools: joinSelectedList(next) })}
            options={toolOptions}
            disabled={disabled}
            error={errors?.tools}
            placeholder="Araç veya program seçin"
            searchPlaceholder="Araç veya program ara…"
            themeColor={themeColor}
          />
          {errors?.tools ? <FormFieldFooter error={errors.tools} /> : null}
          {wantsManualTools && (
            <div className="pt-1.5">
              <Input
                lang="tr"
                spellCheck
                value={value.toolsOther ?? ''}
                onChange={(e) => onChange({ toolsOther: formatLiveTitleCaseTr(e.target.value) })}
                disabled={disabled}
                placeholder="Listede olmayan aracı yazın (örn: Jira, SAP, Figma)…"
              />
              {getMeaninglessTextError(value.toolsOther ?? '') ? (
                <FormFieldFooter error={getMeaninglessTextError(value.toolsOther ?? '') ?? undefined} />
              ) : null}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
