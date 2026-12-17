import 'server-only';

import { NextResponse } from 'next/server';
import {
  resolveContextualListingImage,
  resolveListingImagePool,
  scoreListingImagePools,
  LISTING_IMAGE_POOL_LABELS,
  type ListingContentContext,
} from '@/features/listings/services/contextual-listing-image-resolver';

const VALID_POOLS = new Set(Object.keys(LISTING_IMAGE_POOL_LABELS));

function normalizeText(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed.slice(0, 4000) : undefined;
}

async function pickPoolWithGemini(context: ListingContentContext): Promise<string | null> {
  const key = (process.env.GEMINI_API_KEY || process.env.GOOGLE_AI_API_KEY)?.trim();
  if (!key) return null;

  const catalogDescription = Object.entries(LISTING_IMAGE_POOL_LABELS)
    .map(([pool, label]) => `${pool}: ${label}`)
    .join('\n');

  const cfText = Object.entries(context.customFields || {})
    .filter(([k]) => !['coverUrl', 'images', 'publishConsents'].includes(k))
    .map(([k, v]) => `${k}: ${typeof v === 'object' ? JSON.stringify(v) : String(v)}`)
    .join('\n')
    .slice(0, 3000);

  const userText = [
    context.title ? `Başlık: ${context.title}` : '',
    context.description ? `Açıklama: ${context.description}` : '',
    context.sector ? `Sektör: ${context.sector}` : '',
    context.industry ? `Sektör2: ${context.industry}` : '',
    cfText ? `Form alanları:\n${cfText}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  if (!userText.trim()) return null;

  const system = [
    'Sen bir görsel kategorisi sınıflandırıcısısın. Aşağıdaki ilan içeriğine en uygun tek görsel kategorisini seç.',
    'SADECE JSON döndür: {"pool": "<kategori-adi>"}. Kategori adı verilen listedeki değerlerden biri olmalı.',
    'İçerik bir konuya benziyorsa en spesifik kategoriyi seç. Emin olamazsan "default_corporate" döndür.',
    '',
    'Kategoriler:',
    catalogDescription,
  ].join('\n');

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${key}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents: [{ role: 'user', parts: [{ text: userText }] }],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0,
            maxOutputTokens: 64,
          },
        }),
        signal: AbortSignal.timeout(10000),
      },
    );
    if (!res.ok) return null;
    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const raw = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ?? '';
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { pool?: string };
    const pool = typeof parsed.pool === 'string' ? parsed.pool.trim() : '';
    return VALID_POOLS.has(pool) ? pool : null;
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  let body: Partial<ListingContentContext> = {};
  try {
    body = (await request.json()) as Partial<ListingContentContext>;
  } catch {
    return NextResponse.json({ error: 'Geçersiz istek.' }, { status: 400 });
  }

  const context: ListingContentContext = {
    title: normalizeText(body.title),
    description: normalizeText(body.description),
    sector: normalizeText(body.sector),
    industry: normalizeText(body.industry),
    categorySlug: normalizeText(body.categorySlug),
    customFields: (body.customFields as Record<string, unknown> | null) ?? null,
  };

  const ruleScores = scoreListingImagePools(context);
  const ruleBest = ruleScores[0]?.score ?? 0;

  const geminiPool = await pickPoolWithGemini(context);
  const pool = geminiPool ?? resolveListingImagePool(context);
  const source = geminiPool ? 'gemini' : ruleBest > 0 ? 'rules' : 'fallback';

  const url = resolveContextualListingImage({ ...context, forcedPool: geminiPool });

  return NextResponse.json({ url, pool, source });
}
