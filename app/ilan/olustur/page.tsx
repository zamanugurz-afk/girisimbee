'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Users } from 'lucide-react';
import { toast } from 'sonner';
import {
  CategoryListingForm,
  useListingFormConfig,
  useListingEngine,
  categoryRegistry,
} from '@/features/listings';
import type { CategoryId, ListingTypeId } from '@/lib/domain/ids';
import type { ListingFormValues } from '@/features/listings/form/category-listing-form';
import {
  LISTING_TYPE_CONFIGS,
  CREATE_LISTING_TYPE_CONFIGS,
  CREATE_LISTING_DEFERRED_CATEGORY_IDS,
} from '@/features/listings/config/listing-type-config';
import {
  getModuleListingDetailPath,
  usesModulePublish,
} from '@/features/listings/config/listing-category-module.config';
import { listingFormValuesToModulePayload } from '@/features/listings/lib/listing-form-publish.mapper';
import { publishModuleListing } from '@/features/listings/lib/listing-module-api-client';
import { saveListingImages } from '@/features/listings/lib/save-listing-images';
import { traceListingPublish } from '@/lib/debug/listing-publish-trace';
import { cn } from '@/lib/utils';
import {
  createPendingPackagePayment,
  updatePendingPackagePayment,
} from '@/features/monetization/lib/pending-package-payments';
import { notifyPackageActivated } from '@/features/monetization/lib/package-payment-notifications';
import { isPremiumEnabled } from '@/features/shared/config/features';
import { useAuth } from '@/features/authentication/hooks/use-auth';
import { loginUrl } from '@/features/authentication/constants/routes';
import {
  collectSuspiciousFlags,
  validateListingContentPolicy,
} from '@/features/listings/lib/listing-content-policy';
import { registerListingTextFingerprint } from '@/features/listings/lib/listing-duplicate-registry';
import { enqueueSuspiciousContent } from '@/features/admin/content-policy/mock/suspicious-content.mock';
import { syncHizmetListingToReferansim } from '@/features/merchant-referral/services/hizmet-listing-kartvizit-sync.service';
import { evaluateAndProcessSubmission } from '@/features/trust-safety/services/automated-moderation.service';
import {
  CreateListingCategoryPicker,
  CreateListingSelectedCategoryBar,
} from '@/components/girisimco/listing/create-listing-category-picker';
import { getPartnerFormSchema } from '@/features/founders/partnership-form';
import {
  parsePartnershipIntentParam,
  partnershipCreateHref,
  partnershipCreatePageCopy,
  type PartnershipIntent,
} from '@/features/founders/partnership-intent';
import { CATEGORY_IDS, LISTING_TYPE_IDS } from '@/features/listings/config/listing-type-config';
import { getCompanyService } from '@/lib/persistence/container';
import { suggestCompanySlug } from '@/features/companies/validation/company-editor.schema';
import { useActiveCompany } from '@/features/companies';
import { CreateListingAuthGate } from '@/components/girisimco/listing/create-listing-auth-gate';
import { Building2, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CorporateCompanyProfileForm } from '@/components/girisimco/listing/corporate-company-profile-form';
import type { CreateCompanyInput } from '@/features/companies/types/company.types';

function CreateListingContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isAuthenticated, actorId, createListing, publishListing } = useListingEngine();
  const { user, isLoading: authLoading } = useAuth();
  const {
    userCompanies,
    activeCompany,
    isLoading: companiesLoading,
    registerCreatedCompany,
    refreshCompanies,
    switchToCompany,
  } = useActiveCompany();
  const [sessionReady, setSessionReady] = useState(false);
  const [guestBrowseCategories, setGuestBrowseCategories] = useState(false);


  const urlPartnershipIntent = parsePartnershipIntentParam(searchParams.get('intent'));
  const resolvedInitialCategory = categoryRegistry.resolveCategoryId(
    searchParams.get('category')
    ?? (urlPartnershipIntent ? '' : searchParams.get('intent'))
    ?? '',
  );
  /** Deferred create types (e.g. Yatırım Yapacağım) cannot be opened via ?category= */
  const initialCategory =
    resolvedInitialCategory
    && !CREATE_LISTING_DEFERRED_CATEGORY_IDS.includes(resolvedInitialCategory)
      ? resolvedInitialCategory
      : null;

  const [careerHubOpen, setCareerHubOpen] = useState(false);
  const [overrideCategory, setOverrideCategory] = useState<CategoryId | null>(null);
  const [overrideIntent, setOverrideIntent] = useState<PartnershipIntent | null>(null);

  const categoryId = initialCategory || overrideCategory;
  const partnershipIntent: PartnershipIntent | null =
    categoryId === CATEGORY_IDS.ortakBul
      ? (overrideIntent ?? urlPartnershipIntent ?? 'seeking')
      : null;
  const searchIntent = searchParams.get('intent');
  const listingTypeId: ListingTypeId | null = categoryId
    ? (
      categoryId === CATEGORY_IDS.bayilikAl
        ? LISTING_TYPE_IDS.franchiseGiveDefault
        : categoryId === CATEGORY_IDS.isletmeDevri && (searchIntent === 'buy' || searchIntent === 'devral')
          ? LISTING_TYPE_IDS.businessTransferBuyDefault
          : categoryId === CATEGORY_IDS.isletmeDevri
            ? LISTING_TYPE_IDS.businessTransferSellDefault
            : (CREATE_LISTING_TYPE_CONFIGS.find((c) => c.categoryId === categoryId)?.listingTypeId
              ?? categoryRegistry.getDefaultListingType(categoryId)?.id
              ?? null)
    )
    : null;
  const urlHub = searchParams.get('hub');
  const urlType = searchParams.get('type');
  const isCareerUrl = urlHub === 'career' || urlType === 'job' || urlType === 'career';
  const isVentureUrl = urlHub === 'venture' || urlType === 'venture' || urlType === 'partner';

  const hubStep: 'career' | 'venture' | null = categoryId
    ? null
    : isVentureUrl
      ? 'venture'
      : (isCareerUrl || careerHubOpen)
        ? 'career'
        : null;
  const { listingType, isReady } = useListingFormConfig(categoryId, listingTypeId);

  const isCorporateOnlyCategory =
    categoryId === CATEGORY_IDS.bayilikAl || categoryId === CATEGORY_IDS.iseAl;

  useEffect(() => {
    if (authLoading) return;
    if (searchParams.get('test_session') === '1') {
      setSessionReady(true);
      return;
    }
    if (isAuthenticated && user) {
      setSessionReady(true);
    }
  }, [authLoading, isAuthenticated, user, searchParams]);

  if (authLoading) {
    return (
      <main className="mx-auto max-w-[1280px] px-5 pb-16 pt-20 lg:px-8">
        <div className="mb-8 space-y-2">
          <div className="h-8 w-48 animate-pulse rounded-lg bg-muted" />
          <div className="h-4 w-72 animate-pulse rounded bg-muted" />
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 2 }).map((_, i) => (
            <div
              key={i}
              className="h-40 animate-pulse rounded-2xl border border-border/80 bg-muted/40"
            />
          ))}
        </div>
      </main>
    );
  }

  // =========================================================================
  // İLAN VERME ADIMLARI VE ÜYELİK KONTROLÜ
  // 1. Kategori henüz seçilmemişse ilan adımlarını (Kategori Seçici) göster
  // 2. Kategori seçildiğinde üyelik yoksa ilgili tekil kapıyı aç:
  //    - "İşe Alıyorum" veya Franchise seçilmişse: SADECE Kurumsal Üyelik Ekranı
  //    - "İş Arıyorum" veya Bireysel seçilmişse: SADECE Bireysel Üyelik Ekranı
  // =========================================================================
  if ((!isAuthenticated || !user) && searchParams.get('test_session') !== '1') {
    // Kullanıcı henüz kategori seçmemişse ilan adımlarını doğrudan göster
    if (!categoryId && searchParams.get('auth_gate') !== '1') {
      return (
        <main
          className={cn(
            'relative mx-auto bg-[#FAFBFC] px-4 pb-12 pt-[calc(var(--gc-header-height,3.75rem)+1.25rem)] sm:pt-[calc(var(--gc-header-height,3.75rem)+1.75rem)] dark:bg-background lg:px-8',
            'w-full',
          )}
          style={{ maxWidth: 1640 }}
        >
          <CreateListingCategoryPicker
            onSelect={selectCategory}
            hubStep={hubStep}
            onHubStepChange={handleHubStepChange}
          />
        </main>
      );
    }

    const activeCatName = categoryId ? categoryRegistry.getCategory(categoryId)?.name : null;
    return (
      <main className="min-h-screen pt-[calc(var(--gc-header-height,3.75rem)+1.5rem)] pb-20">
        <CreateListingAuthGate
          categorySlug={categoryId}
          categoryTitle={activeCatName}
          onResetCategory={resetCategorySelection}
        />
      </main>
    );
  }

  async function handleCompanyProfileCreate(payload: Omit<CreateCompanyInput, 'ownerId' | 'slug'>) {
    if (!user) return;
    try {
      const slug = suggestCompanySlug(payload.name);
      let comp: any = null;

      try {
        const res = await fetch('/api/companies/mine', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...payload, slug }),
        });
        if (res.ok) {
          const json = (await res.json()) as { data?: { company?: any }; company?: any };
          comp = json.data?.company ?? json.company ?? null;
        }
      } catch {
        // fall back to local service below
      }

      if (!comp) {
        const compService = getCompanyService();
        comp = await compService.create({
          ...payload,
          ownerId: user.id as any,
          slug,
        });
      }

      registerCreatedCompany(comp);
      void refreshCompanies();
      switchToCompany(comp.id);
      toast.success(`${comp.name} kurumsal profili oluşturuldu!`);
    } catch (err: any) {
      toast.error(err?.message || 'Şirket oluşturulamadı.');
    }
  }

  function selectCategory(
    id: CategoryId,
    options?: { partnershipIntent?: PartnershipIntent; subIntent?: string },
  ) {
    if (CREATE_LISTING_DEFERRED_CATEGORY_IDS.includes(id)) return;
    setOverrideCategory(id);
    if (options?.partnershipIntent) {
      setOverrideIntent(options.partnershipIntent);
    }
    setCareerHubOpen(false);
    if (id === CATEGORY_IDS.ortakBul) {
      router.push('/ilan/olustur?category=ortak-bul&intent=seeking');
      return;
    }
    if (id === CATEGORY_IDS.bayilikAl) {
      router.push('/ilan/olustur?category=franchise');
      return;
    }
    if (id === CATEGORY_IDS.isletmeDevri) {
      router.push('/ilan/olustur?category=isletme-devri&intent=sell');
      return;
    }
    const slug = categoryRegistry.getCategory(id)?.slug;
    router.push(slug ? `/ilan/olustur?category=${slug}` : '/ilan/olustur');
  }

  function resetCategorySelection() {
    setOverrideCategory(null);
    setOverrideIntent(null);
    setCareerHubOpen(false);
    setGuestBrowseCategories(false);
    if (
      categoryId === CATEGORY_IDS.ortakBul ||
      categoryId === CATEGORY_IDS.isletmeDevri
    ) {
      router.push('/ilan/olustur?hub=venture');
      return;
    }
    router.push('/ilan/olustur');
  }

  function handleHubStepChange(step: 'career' | 'venture' | null) {
    if (step === 'venture') {
      setCareerHubOpen(false);
      router.push('/ilan/olustur?hub=venture');
      return;
    }
    if (step === 'career') {
      setCareerHubOpen(true);
      return;
    }
    setCareerHubOpen(false);
    router.push('/ilan/olustur');
  }

  // Üst menüdeki "+ İlan Ver" butonuna basıldığında her zaman İlan Ver ana ekranına dön
  useEffect(() => {
    const handleResetHome = () => {
      setOverrideCategory(null);
      setOverrideIntent(null);
      setCareerHubOpen(false);
      setGuestBrowseCategories(false);
      router.push('/ilan/olustur');
    };
    window.addEventListener('gc:create-listing-home', handleResetHome);
    return () => window.removeEventListener('gc:create-listing-home', handleResetHome);
  }, [router]);

  // URL /ilan/olustur (parametresiz) olduğunda yerel kategori seçimini sıfırla
  const searchKey = searchParams.toString();
  useEffect(() => {
    if (!searchKey) {
      setOverrideCategory(null);
      setOverrideIntent(null);
      setCareerHubOpen(false);
    }
  }, [searchKey]);

  async function handlePublish(values: ListingFormValues) {
    let currentUser = user;
    if (!currentUser) {
      try {
        const supabase = (await import('@/lib/supabase/client')).createClient();
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          currentUser = session.user as any;
        }
      } catch {
        // fallback
      }
    }

    if (!isAuthenticated && !currentUser) {
      throw new Error('Oturum açmanız gerekiyor.');
    }
    if (!categoryId) {
      throw new Error('Kategori seçilmedi.');
    }
    if (!listingTypeId) {
      throw new Error('İlan tipi seçilmedi.');
    }

    // Otomatik Güvenlik ve İçerik Moderasyonu (Müstehcenlik, Yasa Dışı Bahis, Kara Para vb.)
    const moderationResult = evaluateAndProcessSubmission({
      actor: {
        userId: currentUser?.id ?? user?.id ?? String(actorId),
        email:
          (typeof values.customFields?.contactEmail === 'string' && values.customFields.contactEmail) ||
          currentUser?.email ||
          user?.email ||
          null,
        phone:
          values.contactPhone ||
          (typeof values.customFields?.contactPhone === 'string' ? values.customFields.contactPhone : null),
      },
      content: {
        title: values.core.title,
        shortDescription: values.core.shortDescription,
        longDescription: values.core.longDescription,
        tags: values.tags,
        customFields: values.customFields,
        imageNames: values.images?.map((img) => img.url || ''),
      },
      sourceType: 'listing',
    });

    if (!moderationResult.passed) {
      enqueueSuspiciousContent({
        listingId: `blocked-${Date.now()}`,
        title: String(values.core?.title ?? ''),
        snippet: String(values.core?.shortDescription ?? ''),
        flags: moderationResult.matches.map((m) => m.categoryLabel),
        ownerLabel: currentUser?.email ?? user?.email ?? String(actorId),
      });
      toast.error(
        moderationResult.isNowBanned
          ? 'Hesabınız tekrarlanan yasaklı içerik ihlali nedeniyle kalıcı olarak engellendi.'
          : 'İlanınız güvenlik filtresine takıldığı için yayınlanmadı. Uyarı mesajı profilinize gönderildi.',
      );
      throw new Error(
        moderationResult.reason ||
          'İlanınız güvenlik politikalarına aykırı içerik barındırdığı için yayınlanmadı.',
      );
    }

    const moduleKey = LISTING_TYPE_CONFIGS.find((c) => c.categoryId === categoryId)?.slug ?? categoryId;
    traceListingPublish(String(moduleKey), 'form_submit', { input: values });

    let listing;

    if (usesModulePublish(categoryId)) {
      let payload: Record<string, unknown>;
      try {
        payload = listingFormValuesToModulePayload(categoryId, {
          ...values,
          customFields: {
            ...values.customFields,
            ...(partnershipIntent ? { partnershipIntent } : {}),
          },
        });
        traceListingPublish(String(moduleKey), 'mapper', { payload });
      } catch (error) {
        traceListingPublish(String(moduleKey), 'mapper_exception', { error });
        throw error;
      }

      try {
        listing = await publishModuleListing(categoryId, payload);
        if (values.images.length > 0) {
          await saveListingImages(listing.id, values.images);
        }
        traceListingPublish(String(moduleKey), 'redirect', {
          response: { slug: listing.slug, status: listing.status, moduleKey: listing.moduleKey },
        });
      } catch (error) {
        traceListingPublish(String(moduleKey), 'action_exception', { error });
        throw error;
      }
    } else {
      try {
        const aggregate = await createListing({
          categoryId,
          listingTypeId,
          core: {
            title: values.core.title,
            shortDescription: values.core.shortDescription,
            longDescription: values.core.longDescription,
            city: values.core.city ?? null,
            companyId: (values.customFields?.companyId as any) || null,
          },
          customFields: {
            ...values.customFields,
            ...(partnershipIntent ? { partnershipIntent } : {}),
          },
          tags: values.tags,
          images: values.images,
          asDraft: false,
        });
        listing = aggregate.listing;
        traceListingPublish(String(moduleKey), 'redirect', {
          response: { slug: listing.slug, status: listing.status, moduleKey: listing.moduleKey },
        });
      } catch (error) {
        traceListingPublish(String(moduleKey), 'action_exception', { error });
        throw error;
      }
    }

    const placements = values.packageSelection?.placements ?? [];
    const simulationReady = values.packageSelection?.simulationStatus === 'ready';
    const ownerId = user?.id ?? String(actorId);

    // Persist publish-consent audit (non-blocking for UX; server validates keys).
    if (values.publishConsents && listing?.id) {
      void fetch(`/api/listings/${listing.id}/publish-consents`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ publishConsents: values.publishConsents }),
      }).catch(() => undefined);
    }

    // Ustalar ve Hizmetler Otomatik Benim Referansım Kartvizit Senkronizasyonu
    if (categoryId === CATEGORY_IDS.hizmetler && listing?.id) {
      try {
        syncHizmetListingToReferansim({
          listingId: String(listing.id),
          title: values.core.title,
          shortDescription: values.core.shortDescription,
          longDescription: values.core.longDescription,
          city: values.core.city ?? null,
          district: typeof values.customFields?.district === 'string' && values.customFields.district.trim()
            ? values.customFields.district.trim()
            : null,
          customFields: {
            ...values.customFields,
            contactPhone: values.contactPhone || values.customFields?.contactPhone || '',
            contactEmail:
              (typeof values.customFields?.contactEmail === 'string' && values.customFields.contactEmail.trim())
                ? values.customFields.contactEmail.trim()
                : user?.email || '',
          },
        });
      } catch (e) {
        console.warn('Auto-sync hizmet kartvizit error:', e);
      }
    }

    // Two-Way Sync: Update central career profile
    const isCareerCat =
      categoryId === CATEGORY_IDS.isBul ||
      categoryId === CATEGORY_IDS.iseAl ||
      categoryId === CATEGORY_IDS.ortakBul;

    if (isCareerCat && listing?.id) {
      const persona =
        categoryId === CATEGORY_IDS.iseAl
          ? 'hire'
          : categoryId === CATEGORY_IDS.ortakBul
            ? 'partner'
            : 'seek';

      const custom = values.customFields || {};
      const syncValues = {
        role: String(custom.desiredRole || custom.positionTitle || values.core.title || ''),
        roles: Array.isArray(custom.preferredRoles)
          ? custom.preferredRoles
          : typeof custom.preferredRoles === 'string'
            ? custom.preferredRoles.split(',').map((s: string) => s.trim()).filter(Boolean)
            : undefined,
        sector: String(custom.primarySector || ''),
        sectors: Array.isArray(custom.preferredSectors)
          ? custom.preferredSectors
          : typeof custom.preferredSectors === 'string'
            ? custom.preferredSectors.split(',').map((s: string) => s.trim()).filter(Boolean)
            : undefined,
        experienceLevel: String(custom.experienceLevel || ''),
        workType: String(custom.workType || custom.employmentType || ''),
        workplacePreference: String(custom.workplacePreference || ''),
        city: String(custom.preferredCity || values.core.city || ''),
        professionalSkills: String(custom.professionalSkills || ''),
        technicalSkills: String(custom.technicalSkills || ''),
        educationLevel: String(custom.educationLevel || ''),
        languages: String(custom.languages || ''),
        availability: String(custom.availability || ''),
        candidateTraits: String(custom.requiredResponsibilities || values.core.shortDescription || ''),
        companyName: String(custom.companyName || ''),
        salaryMin: typeof custom.salaryMin === 'number' ? custom.salaryMin : undefined,
        salaryMax: typeof custom.salaryMax === 'number' ? custom.salaryMax : undefined,
      };

      void fetch('/api/career/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          listingId: listing.id,
          persona,
          values: syncValues,
        }),
      }).catch(() => undefined);
    }

    // Kurumsal İş Yeri Profili Senkronizasyonu (İşe Al / İşveren İlanlarında)
    const candidateCompanyName = String(
      values.customFields?.companyName || values.customFields?.businessName || '',
    ).trim();
    if (candidateCompanyName && user) {
      try {
        const compService = getCompanyService();
        const existingComps = await compService.listForUser(user.id as any);
        let matched = existingComps.find(
          (c) => c.name.toLowerCase() === candidateCompanyName.toLowerCase(),
        );
        if (!matched) {
          const compSlug = suggestCompanySlug(candidateCompanyName);
          matched = await compService.create({
            ownerId: user.id as any,
            name: candidateCompanyName,
            slug: compSlug,
            industry: String(values.customFields?.primarySector || values.customFields?.sector || 'Hizmet ve Ticaret'),
            city: values.core.city || 'İstanbul',
            contactEmail: user.email,
            description: `${candidateCompanyName} kurumsal iş yeri profili.`,
          });
        }
        if (typeof window !== 'undefined' && matched?.id) {
          localStorage.setItem('girisimbee_active_company_id', matched.id);
        }
      } catch (e) {
        console.warn('Auto-create company error:', e);
      }
    }

    registerListingTextFingerprint(
      String(values.core?.title ?? ''),
      String(values.core?.shortDescription ?? ''),
    );
    const policyIssues = validateListingContentPolicy({
      title: values.core?.title,
      shortDescription: values.core?.shortDescription,
      longDescription: values.core?.longDescription,
      tags: values.tags,
    });
    const flags = collectSuspiciousFlags(policyIssues);
    if (flags.length > 0) {
      enqueueSuspiciousContent({
        listingId: listing.id,
        title: String(values.core?.title ?? listing.title),
        snippet: String(values.core?.shortDescription ?? ''),
        flags,
        ownerLabel: user?.email ?? ownerId,
      });
    }

    // 2-3 dakikalık otomatik kategori & kalite kontrol penceresi (ilanlar listesine düşmeden önce kontrol)
    let autoModerationState: 'scheduled' | 'category_mismatch' | 'safety_rejected' | null = null;
    if (listing?.id) {
      try {
        const modRes = await fetch(`/api/listings/${listing.id}/auto-publish`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'schedule' }),
        });
        if (modRes.ok) {
          const modData = (await modRes.json()) as {
            state?: 'scheduled' | 'category_mismatch' | 'safety_rejected';
            moderation?: { detectedCategoryLabel?: string; reason?: string };
          };
          autoModerationState = modData.state ?? null;
          if (autoModerationState === 'category_mismatch') {
            enqueueSuspiciousContent({
              listingId: listing.id,
              title: String(values.core?.title ?? listing.title),
              snippet: modData.moderation?.reason ?? String(values.core?.shortDescription ?? ''),
              flags: ['category_mismatch'],
              ownerLabel: user?.email ?? ownerId,
            });
          }
        }
      } catch (err) {
        console.warn('[CreateListingPage] auto-publish schedule call failed:', err);
      }
    }

    if (autoModerationState === 'category_mismatch') {
      toast.error(
        'İlanınız kategori uyumsuzluğu nedeniyle yayına alınmadı. Detaylar ve doğru kategori önerisi bildirimlerinize gönderildi.',
      );
    } else if (autoModerationState === 'safety_rejected') {
      toast.error(
        'İlanınız güvenlik kontrolünden geçemediği için yayına alınmadı. Detaylar bildirimlerinize gönderildi.',
      );
    } else {
      if (isPremiumEnabled() && placements.length > 0 && simulationReady && ownerId) {
        try {
          const pending = createPendingPackagePayment({
            userId: ownerId,
            listingId: listing.id,
            listingTitle: values.core?.title,
            packages: placements,
          });
          const succeeded =
            updatePendingPackagePayment(pending.id, 'succeeded') ?? {
              ...pending,
              status: 'succeeded' as const,
            };
          void notifyPackageActivated(ownerId, succeeded).catch(() => undefined);
        } catch {
          // non-blocking
        }
      }
      toast.success('İlanınız alındı, kontrol ediliyor.');
    }

    const returnToParam = searchParams.get('returnTo');
    const targetIdentifier =
      categoryId === CATEGORY_IDS.bayilikAl
        ? (listing?.slug || listing?.id)
        : (listing?.id || listing?.slug);
    const redirectPath = returnToParam || (targetIdentifier
      ? getModuleListingDetailPath(categoryId, targetIdentifier)
      : `/kategori/${categoryId === CATEGORY_IDS.isBul ? 'is-ariyorum' : 'ilanlar'}`);

    console.log('[CreateListingPage] Successfully submitted for verification, navigating to:', redirectPath);

    if (typeof window !== 'undefined') {
      await new Promise((resolve) => window.setTimeout(resolve, 900));
      window.location.replace(redirectPath);
    } else {
      router.replace(redirectPath);
    }
  }

  const createCopy =
    categoryId === CATEGORY_IDS.ortakBul && partnershipIntent
      ? partnershipCreatePageCopy(partnershipIntent)
      : null;
  const selectedLabel =
    createCopy?.title
    ?? CREATE_LISTING_TYPE_CONFIGS.find((c) => c.categoryId === categoryId)?.name
    ?? '';
  const formListingType =
    listingType && categoryId === CATEGORY_IDS.ortakBul
      ? {
          ...listingType,
          fieldSchema: getPartnerFormSchema(partnershipIntent ?? 'seeking'),
        }
      : listingType;

  return (
    <main
      className={cn(
        'relative mx-auto bg-[#FAFBFC] px-4 pt-[calc(var(--gc-header-height,3.75rem)+1.75rem)] pb-10 dark:bg-background sm:px-6 lg:px-8',
        'w-full min-h-screen flex flex-col justify-center',
      )}
      style={{ maxWidth: !categoryId ? 1640 : 1440 }}
    >
      {!categoryId ? (
        <CreateListingCategoryPicker
          onSelect={selectCategory}
          hubStep={hubStep}
          onHubStepChange={handleHubStepChange}
        />
      ) : null}

      {/* Kurumsal Zorunlu Kategori ve Şirket Yokluğu Kontrolü */}
      {isCorporateOnlyCategory && companiesLoading ? (
        <div className="mx-auto w-full max-w-[1320px] rounded-2xl border border-slate-200/80 bg-white p-12 text-center text-sm text-slate-500 dark:border-border dark:bg-card">
          Kurumsal profiliniz kontrol ediliyor…
        </div>
      ) : isCorporateOnlyCategory && userCompanies.length === 0 ? (
        <div className="w-full flex flex-col">
          <CorporateCompanyProfileForm
            categoryLabel={categoryId === CATEGORY_IDS.bayilikAl ? 'Franchise ve Bayilik' : 'İşe Alım ve İşveren'}
            defaultEmail={user?.email}
            defaultName={user?.displayName}
            defaultPhone={(user as { phone?: string | null } | null)?.phone}
            themeColor={categoryId === CATEGORY_IDS.bayilikAl ? 'rose' : 'teal'}
            onSubmit={handleCompanyProfileCreate}
            onBack={resetCategorySelection}
          />
        </div>
      ) : isReady && formListingType && categoryId ? (
        <div className="w-full flex flex-col">
          {userCompanies.length > 0 && (
            <div className="mb-2 shrink-0 rounded-xl border border-teal-500/20 bg-teal-50/50 dark:bg-teal-950/20 px-3.5 py-1.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-2xs">
              <div className="flex items-center gap-2.5 text-xs">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-teal-500/10 text-teal-600 dark:text-teal-400 border border-teal-500/20 shrink-0">
                  <Building2 className="w-3.5 h-3.5" />
                </span>
                <span className="text-[11px] font-medium text-slate-500 dark:text-zinc-400">İlan Yayıncısı:</span>
                <span className="text-xs font-bold text-slate-900 dark:text-white">
                  {activeCompany?.name || userCompanies[0].name}
                </span>
              </div>
              <span className="text-[10px] font-semibold text-teal-700 dark:text-teal-300 bg-teal-500/15 px-2 py-0.5 rounded-md self-start sm:self-center">
                Doğrulanmış İş Yeri Profili
              </span>
            </div>
          )}

          <div className="w-full flex flex-col">
            <CategoryListingForm
              key={`${categoryId}-${listingTypeId ?? 'default'}-${partnershipIntent ?? 'none'}`}
              listingType={formListingType}
              categoryId={categoryId}
              partnershipIntent={partnershipIntent ?? undefined}
              userId={actorId}
              onPublish={handlePublish}
              showPreviewButton
              showPublishButton
            />
          </div>
        </div>
      ) : (
        categoryId && (
          <div className="rounded-xl border border-dashed border-[#E6E8EE] bg-white p-12 text-center text-sm text-[#64748B] dark:border-border dark:bg-card">
            Form yükleniyor…
          </div>
        )
      )}
    </main>
  );
}

class CreateListingErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('[CreateListingPage Exception caught]', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="mx-auto max-w-[1240px] px-4 py-20 text-center">
          <div className="mx-auto max-w-md rounded-2xl border border-destructive/20 bg-destructive/5 p-8">
            <h2 className="text-lg font-bold text-foreground">İlan oluşturma sayfası yüklenirken bir sorun oluştu</h2>
            {this.state.error?.message && (
              <pre className="mt-3 max-h-40 overflow-auto text-xs font-mono text-destructive bg-destructive/10 p-2.5 rounded-lg text-left whitespace-pre-wrap break-words">
                {this.state.error.message}
                {'\n'}
                {this.state.error.stack?.split('\n').slice(0, 3).join('\n')}
              </pre>
            )}
            <p className="mt-3 text-sm text-muted-foreground">
              Sayfa önbelleğini yenileyerek veya kategori seçerek devam edebilirsiniz.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  if (typeof window !== 'undefined') {
                    window.location.reload();
                  }
                }}
                className="inline-flex items-center justify-center rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm hover:opacity-90 cursor-pointer"
              >
                Sayfayı Yenile
              </button>
              <button
                type="button"
                onClick={() => {
                  if (typeof window !== 'undefined') {
                    window.location.href = '/ilan/olustur?category=ise-al';
                  }
                }}
                className="inline-flex items-center justify-center rounded-xl border border-border bg-background px-4 py-2.5 text-sm font-semibold text-foreground shadow-sm hover:bg-muted cursor-pointer"
              >
                İşe Alım İlanı Oluştur
              </button>
            </div>
          </div>
        </main>
      );
    }
    return this.props.children;
  }
}

export default function CreateListingPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-[1280px] px-5 pb-20 pt-[calc(var(--gc-header-height,3.75rem)+2rem)] sm:pt-[calc(var(--gc-header-height,3.75rem)+2.75rem)] lg:px-8">
          <div className="mb-8 space-y-2">
            <div className="h-8 w-48 animate-pulse rounded-lg bg-muted" />
            <div className="h-4 w-72 animate-pulse rounded bg-muted" />
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 2 }).map((_, i) => (
              <div
                key={i}
                className="h-40 animate-pulse rounded-2xl border border-border/80 bg-muted/40"
              />
            ))}
          </div>
        </main>
      }
    >
      <CreateListingErrorBoundary>
        <CreateListingContent />
      </CreateListingErrorBoundary>
    </Suspense>
  );
}
