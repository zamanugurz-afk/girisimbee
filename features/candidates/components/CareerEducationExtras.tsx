'use client';

import { useEffect, useMemo } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { SingleComboboxField } from '@/features/listings/form/fields/single-combobox-field';
import { MultiComboboxField } from '@/features/listings/form/fields/multi-combobox-field';
import { FormFieldFooter } from '@/features/listings/form/form-field-footer';
import {
  EDUCATION_FIELD_OPTIONS,
  getAllTaxonomyCertificates,
  inferEducationLevel,
  joinSelectedList,
  MANUAL_OPTION,
  needsEducationField,
  parseSelectedList,
  sortEducationLevelsByRelevance,
  suggestCertificates,
} from '@/features/candidates/taxonomy/career-taxonomy';
import { CareerManualAssist } from '@/features/candidates/components/CareerManualAssist';
import {
  formatLiveTitleCaseTr,
  getMeaninglessTextError,
} from '@/features/listings/lib/listing-content-quality';

export function CareerEducationExtras({
  educationLevel,
  educationField,
  educationFieldOther,
  certificates,
  certificatesOther,
  onChange,
  disabled,
  errors,
  audience = 'seeker',
  sector,
  role,
  roleOther,
  experienceLevel,
}: {
  educationLevel: string;
  educationField: string;
  educationFieldOther?: string;
  certificates: string;
  certificatesOther?: string;
  onChange: (patch: {
    educationLevel?: string;
    educationField?: string;
    educationFieldOther?: string;
    certificates?: string;
    certificatesOther?: string;
  }) => void;
  disabled?: boolean;
  errors?: {
    educationLevel?: string;
    educationField?: string;
    certificates?: string;
  };
  audience?: 'seeker' | 'hire';
  sector?: string | null;
  role?: string | null;
  roleOther?: string | null;
  experienceLevel?: string | null;
}) {
  const isHire = audience === 'hire';
  const themeColor = isHire ? 'emerald' : 'sky';
  const showEducationField = needsEducationField(educationLevel);
  const fieldIsManual =
    educationField === MANUAL_OPTION || educationField === 'Diğer / Kendim gireceğim';

  const suggestedEducationLevel = useMemo(
    () => inferEducationLevel(sector, role || roleOther),
    [sector, role, roleOther],
  );

  const sortedEducationCatalog = useMemo(
    () => sortEducationLevelsByRelevance(sector, role || roleOther),
    [sector, role, roleOther],
  );

  // Auto-match education level from sector and role if currently empty
  useEffect(() => {
    if (!educationLevel && suggestedEducationLevel) {
      onChange({ educationLevel: suggestedEducationLevel });
    }
  }, [educationLevel, suggestedEducationLevel, onChange]);

  const educationFieldCatalog = useMemo(() => {
    const base = [...EDUCATION_FIELD_OPTIONS];
    const contextText = `${sector ?? ''} ${role ?? ''} ${roleOther ?? ''}`
      .toLocaleLowerCase('tr-TR')
      .replace(/ı/g, 'i')
      .replace(/ğ/g, 'g')
      .replace(/ü/g, 'u')
      .replace(/ş/g, 's')
      .replace(/ö/g, 'o')
      .replace(/ç/g, 'c');

    const rules: Array<{ trigger: RegExp; primary: string[]; related: string[] }> = [
      {
        trigger: /(bilisim|yazilim|developer|backend|frontend|fullstack|devops|veri|yapay zeka|siber|sistem|ag)/,
        primary: ['bilgisayar', 'yazilim', 'yonetim bilisim', 'yapay zeka', 'veri'],
        related: ['elektrik', 'elektronik', 'endustri', 'matematik', 'istatistik', 'mekatronik'],
      },
      {
        trigger: /(finans|banka|muhasebe|mali|denetim|vergi|kredi|sigorta|hazine)/,
        primary: ['bankacilik', 'finans', 'iktisat', 'ekonomi', 'maliye', 'muhasebe', 'isletme'],
        related: ['ekonometri', 'uluslararasi ticaret', 'endustri', 'matematik', 'istatistik', 'hukuk'],
      },
      {
        trigger: /(pazarlama|reklam|medya|satis|sosyal medya|marka|iletisim|halkla|e-ticaret)/,
        primary: ['pazarlama', 'iletisim', 'reklam', 'halkla iliskiler', 'medya', 'isletme'],
        related: ['grafik', 'gorsel', 'iktisat', 'uluslararasi ticaret', 'yonetim bilisim', 'psikoloji'],
      },
      {
        trigger: /(saglik|hemsire|doktor|eczac|klinik|medikal|diyet|fizyoterap|veteriner)/,
        primary: ['tip', 'hemsirelik', 'eczacilik', 'fizyoterapi', 'beslenme', 'diyetetik', 'dis hekim'],
        related: ['biyomedikal', 'biyoloji', 'kimya', 'psikoloji', 'saglik yonetimi'],
      },
      {
        trigger: /(hukuk|avukat|sozlesme|uyum|kvkk)/,
        primary: ['hukuk'],
        related: ['siyaset', 'kamu yonetimi', 'uluslararasi iliskiler', 'iktisat', 'isletme'],
      },
      {
        trigger: /(insaat|mimar|santiye|yapi|emlak|gayrimenkul)/,
        primary: ['insaat', 'mimarlik', 'ic mimar', 'sehir'],
        related: ['harita', 'makine', 'elektrik', 'endustri', 'isletme'],
      },
      {
        trigger: /(turizm|otel|gastronomi|asci|kafe|restoran|yeme|gida)/,
        primary: ['gastronomi', 'turizm', 'otel', 'gida'],
        related: ['isletme', 'halkla iliskiler', 'pazarlama', 'beslenme'],
      },
      {
        trigger: /(lojistik|tedarik|depo|uretim|fabrika|makine|otomotiv|kalite|sanayi)/,
        primary: ['lojistik', 'endustri', 'makine', 'mekatronik', 'otomotiv'],
        related: ['uluslararasi ticaret', 'isletme', 'elektrik', 'kimya', 'malzeme'],
      },
      {
        trigger: /(egitim|ogretmen|akademi|egitmen|ik|insan kaynaklari)/,
        primary: ['egitim', 'ogretmen', 'psikoloji', 'rehberlik', 'insan kaynaklari'],
        related: ['sosyoloji', 'isletme', 'iletisim', 'calisma ekonomisi'],
      },
      {
        trigger: /(tasarim|grafik|ui|ux|moda|tekstil)/,
        primary: ['grafik', 'gorsel', 'endustriyel tasarim', 'moda', 'tekstil', 'ic mimar'],
        related: ['iletisim', 'mimarlik', 'pazarlama', 'yazilim'],
      },
    ];

    const matchedRule = rules.find((r) => r.trigger.test(contextText));
    const norm = (s: string) =>
      s
        .toLocaleLowerCase('tr-TR')
        .replace(/ı/g, 'i')
        .replace(/ğ/g, 'g')
        .replace(/ü/g, 'u')
        .replace(/ş/g, 's')
        .replace(/ö/g, 'o')
        .replace(/ç/g, 'c');

    let sorted = base;
    if (matchedRule) {
      const p: string[] = [];
      const r: string[] = [];
      const rest: string[] = [];
      for (const opt of base) {
        const n = norm(opt);
        if (matchedRule.primary.some((kw) => n.includes(kw))) p.push(opt);
        else if (matchedRule.related.some((kw) => n.includes(kw))) r.push(opt);
        else rest.push(opt);
      }
      sorted = [...p, ...r, ...rest];
    }

    if (!sorted.includes(MANUAL_OPTION)) sorted.push(MANUAL_OPTION);
    return sorted;
  }, [sector, role, roleOther]);

  const certificateOptions = useMemo(() => {
    const suggested = suggestCertificates({
      audience: isHire ? 'hire' : 'seeker',
      sector,
      role,
      roleOther,
      experienceLevel,
      educationLevel: educationLevel || suggestedEducationLevel,
      educationField: fieldIsManual ? educationFieldOther : educationField,
      certificates,
    });
    const all = getAllTaxonomyCertificates();
    const seen = new Set<string>();
    const merged: string[] = [];
    for (const item of [...suggested, ...all, MANUAL_OPTION]) {
      if (!item || seen.has(item)) continue;
      seen.add(item);
      merged.push(item);
    }
    return merged;
  }, [
    isHire,
    sector,
    role,
    roleOther,
    experienceLevel,
    educationLevel,
    suggestedEducationLevel,
    educationField,
    educationFieldOther,
    fieldIsManual,
    certificates,
  ]);

  const selectedCertificates = parseSelectedList(certificates);
  const wantsManualCert = selectedCertificates.some(
    (item) => item === MANUAL_OPTION || item === 'Diğer / Kendim gireceğim',
  );

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-start">
        <div className="space-y-1.5 min-w-0">
          <Label htmlFor="career-education-level" className="text-sm font-semibold text-foreground">
            {isHire ? 'Aranan eğitim seviyesi' : 'Eğitim seviyesi'}
          </Label>
          <SingleComboboxField
            id="career-education-level"
            value={educationLevel || suggestedEducationLevel || ''}
            onChange={(nextLevel) => {
              onChange({
                educationLevel: nextLevel,
                ...(needsEducationField(nextLevel)
                  ? {}
                  : { educationField: '', educationFieldOther: '' }),
              });
            }}
            options={sortedEducationCatalog}
            disabled={disabled}
            error={errors?.educationLevel}
            placeholder="Eğitim seviyesi seçin"
            searchPlaceholder="Eğitim seviyesi ara…"
            themeColor={themeColor}
          />
          {errors?.educationLevel ? <FormFieldFooter error={errors.educationLevel} /> : null}
        </div>

        {showEducationField ? (
          <div className="space-y-1.5 min-w-0">
            <Label htmlFor="career-education-field" className="text-sm font-semibold text-foreground">
              {isHire ? 'Tercih edilen bölüm / alan' : 'Bölüm / alan'}
            </Label>
            <SingleComboboxField
              id="career-education-field"
              value={educationField || ''}
              onChange={(val) =>
                onChange({
                  educationField: val,
                  ...(val === MANUAL_OPTION ? {} : { educationFieldOther: '' }),
                })
              }
              options={educationFieldCatalog}
              disabled={disabled}
              error={errors?.educationField}
              placeholder="Bölüm veya alan seçin"
              searchPlaceholder="Bölüm ara…"
              themeColor={themeColor}
            />
            {errors?.educationField ? <FormFieldFooter error={errors.educationField} /> : null}
            {fieldIsManual && (
              <div className="pt-1.5">
                <Input
                  lang="tr"
                  spellCheck
                  value={educationFieldOther ?? ''}
                  onChange={(e) =>
                    onChange({ educationFieldOther: formatLiveTitleCaseTr(e.target.value) })
                  }
                  disabled={disabled}
                  placeholder="Bölümünüzü yazın (örn: İşletme)…"
                />
                {getMeaninglessTextError(educationFieldOther ?? '') ? (
                  <FormFieldFooter error={getMeaninglessTextError(educationFieldOther ?? '') ?? undefined} />
                ) : null}
              </div>
            )}
          </div>
        ) : null}
      </div>

      <div className="space-y-1.5 min-w-0">
        <Label htmlFor="career-certificates" className="text-sm font-semibold text-foreground">
          {isHire ? 'Aranan sertifikalar' : 'Sertifikalar'}
        </Label>
        <MultiComboboxField
          id="career-certificates"
          label={isHire ? 'Aranan sertifikalar' : 'Sertifikalar'}
          value={selectedCertificates}
          onChange={(next) => onChange({ certificates: joinSelectedList(next) })}
          options={certificateOptions}
          disabled={disabled}
          error={errors?.certificates}
          placeholder="Sertifika seçin (opsiyonel)"
          searchPlaceholder="Sertifika ara…"
          themeColor={themeColor}
        />
        {errors?.certificates ? <FormFieldFooter error={errors.certificates} /> : null}
        {wantsManualCert && (
          <div className="pt-1.5">
            <Input
              lang="tr"
              spellCheck
              value={certificatesOther ?? ''}
              onChange={(e) =>
                onChange({ certificatesOther: formatLiveTitleCaseTr(e.target.value) })
              }
              disabled={disabled}
              placeholder="Listede olmayan sertifikayı yazın (örn: SEGEM, PMP, AWS)…"
            />
            {getMeaninglessTextError(certificatesOther ?? '') ? (
              <FormFieldFooter error={getMeaninglessTextError(certificatesOther ?? '') ?? undefined} />
            ) : null}
          </div>
        )}
      </div>

      {!isHire && wantsManualCert ? (
        <CareerManualAssist
          kind="certificate"
          text={certificatesOther ?? ''}
          catalog={certificateOptions}
          disabled={disabled}
          onAcceptCatalog={(items) => {
            const current = parseSelectedList(certificates);
            const next = [...current];
            for (const item of items) {
              if (!next.includes(item)) next.push(item);
            }
            onChange({ certificates: joinSelectedList(next) });
          }}
        />
      ) : null}
    </div>
  );
}
