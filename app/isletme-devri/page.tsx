import type { Metadata } from 'next';
import {
  buildCategoryMetadata,
  CategoryMarketplacePage,
} from '@/features/listings/components/category-marketplace-page';

const CATEGORY_SLUG = 'isletme-devri';

export const metadata: Metadata = buildCategoryMetadata(CATEGORY_SLUG);

export default function IsletmeDevriBrowsePage() {
  return (
    <div className="min-w-0 overflow-x-hidden">
      <CategoryMarketplacePage
        categorySlug={CATEGORY_SLUG}
        title="İşletme Devri İlanları"
        description="Kafe, restoran, mağaza, e-ticaret ve faal şirket devir fırsatlarını keşfedin."
        emptyTitle="Henüz işletme devri ilanı bulunmuyor"
        emptyDescription="Kriterlerinize uygun yeni işletme devir fırsatları yayınlandığında burada listelenecektir."
        emptyCta={{ label: 'İlk İlanı Oluştur', href: '/ilan/olustur?category=isletme-devri&intent=sell' }}
        relatedCategorySlugs={['franchise', 'ortak-bul']}
        resultNoun="işletme"
      />
    </div>
  );
}
