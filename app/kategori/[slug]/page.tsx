import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import {
  buildCategoryMetadata,
  CategoryMarketplacePage,
} from '@/features/listings/components/category-marketplace-page';
import { getAllCategorySlugs, resolveCategorySlug } from '@/features/listings/config/marketplace.config';

interface PageProps {
  params: Promise<{ slug: string }> | { slug: string };
}

export function generateStaticParams() {
  return getAllCategorySlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const p = await params;
  return buildCategoryMetadata(p.slug);
}

export default async function CategoryPage({ params }: PageProps) {
  const p = await params;
  if (!resolveCategorySlug(p.slug)) notFound();
  return <CategoryMarketplacePage categorySlug={p.slug} />;
}
