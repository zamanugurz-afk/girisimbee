'use client';

import { useRef, useState } from 'react';
import { GripVertical, ImagePlus, Sparkles, Star, X } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { ListingImageInput } from '@/features/listings/types/listing-engine.types';
import { uploadListingMedia } from '@/features/listings/lib/upload-listing-media';
import { resolveContextualListingImage } from '@/features/listings/services/contextual-listing-image-resolver';
import { cn } from '@/lib/utils';
import { FormFieldFooter } from '@/features/listings/form/form-field-footer';
import { FieldLabelWithTooltip } from '@/features/listings/form/field-label-with-tooltip';
import { META_FIELD_UI } from '@/features/listings/form/listing-field-metadata';
import {
  assertListingImageDimensions,
  readImageDimensions,
} from '@/features/listings/lib/listing-content-policy';
import { assertUploadImageSafe } from '@/features/listings/lib/image-safety';

function normalizeSortOrder(images: ListingImageInput[]): ListingImageInput[] {
  return images.map((img, index) => ({ ...img, sortOrder: index }));
}

export interface ImagesInputProps {
  value: ListingImageInput[];
  onChange: (images: ListingImageInput[]) => void;
  disabled?: boolean;
  max?: number;
  userId?: string;
  label?: string;
  helperText?: string;
  aiImageContext?: {
    title?: string;
    description?: string;
    sector?: string;
    categorySlug?: string;
    customFields?: Record<string, unknown>;
  };
}

export function ImagesInput({
  value,
  onChange,
  disabled,
  max = 10,
  userId,
  label = 'Görseller',
  helperText = META_FIELD_UI.images.helperText,
  aiImageContext,
}: ImagesInputProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [aiResolving, setAiResolving] = useState(false);
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  const sorted = [...value].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  const hasAiCover = sorted.some((img) => img.alt === 'Yapay Zeka Kapak Görseli');

  async function handleLeaveToAi() {
    if (disabled || uploading || aiResolving) return;
    setAiResolving(true);
    let resolvedUrl: string | null = null;
    try {
      const res = await fetch('/api/listings/ai-cover', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: aiImageContext?.title,
          description: aiImageContext?.description,
          sector: aiImageContext?.sector,
          categorySlug: aiImageContext?.categorySlug,
          customFields: aiImageContext?.customFields,
        }),
        signal: AbortSignal.timeout(15000),
      });
      if (res.ok) {
        const data = (await res.json()) as { url?: string };
        if (typeof data.url === 'string' && data.url) resolvedUrl = data.url;
      }
    } catch {
      // server unavailable — fall back to local rule engine below
    }
    if (!resolvedUrl) {
      resolvedUrl = resolveContextualListingImage({
        title: aiImageContext?.title,
        description: aiImageContext?.description,
        sector: aiImageContext?.sector,
        categorySlug: aiImageContext?.categorySlug,
        customFields: aiImageContext?.customFields,
      });
    }
    const withoutOldAi = sorted.filter((img) => img.alt !== 'Yapay Zeka Kapak Görseli');
    const next: ListingImageInput[] = [
      { url: resolvedUrl, alt: 'Yapay Zeka Kapak Görseli', sortOrder: 0 },
      ...withoutOldAi,
    ].slice(0, max);
    onChange(normalizeSortOrder(next));
    setAiResolving(false);
    toast.success('İlanınıza uygun kapak görseli yapay zeka ile seçildi.');
  }

  async function handleFiles(files: FileList | null) {
    if (!files?.length || disabled || uploading) return;
    if (!userId) {
      toast.error('Görsel yüklemek için giriş yapmalısınız');
      return;
    }

    const remaining = max - value.length;
    if (remaining <= 0) {
      toast.error(`En fazla ${max} görsel ekleyebilirsiniz.`);
      return;
    }

    const batch = Array.from(files).slice(0, remaining);
    setUploading(true);

    try {
      const uploaded: ListingImageInput[] = [];
      for (const file of batch) {
        try {
          await assertUploadImageSafe(file);
        } catch (err) {
          toast.error(err instanceof Error ? err.message : 'Görsel uygun değil.');
          continue;
        }
        try {
          const { width, height } = await readImageDimensions(file);
          const dimIssue = assertListingImageDimensions(width, height);
          if (dimIssue) {
            toast.error(dimIssue.message);
            continue;
          }
        } catch {
          // Tip ve 5 MB kontrolü upload tarafında duruyor; boyut okunamazsa engelleme.
        }
        const url = await uploadListingMedia(userId, file);
        uploaded.push({ url, alt: file.name, sortOrder: value.length + uploaded.length });
      }
      if (uploaded.length > 0) {
        onChange(normalizeSortOrder([...value, ...uploaded]));
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Görsel yüklenemedi');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }

  function removeImage(index: number) {
    onChange(normalizeSortOrder(sorted.filter((_, i) => i !== index)));
  }

  function setCover(index: number) {
    if (index === 0) return;
    const next = [...sorted];
    const [item] = next.splice(index, 1);
    next.unshift(item);
    onChange(normalizeSortOrder(next));
  }

  function handleDragStart(index: number) {
    setDragIndex(index);
  }

  function handleDragOver(e: React.DragEvent, index: number) {
    e.preventDefault();
    if (dragIndex === null || dragIndex === index) return;

    const next = [...sorted];
    const [moved] = next.splice(dragIndex, 1);
    next.splice(index, 0, moved);
    setDragIndex(index);
    onChange(normalizeSortOrder(next));
  }

  function handleDragEnd() {
    setDragIndex(null);
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <FieldLabelWithTooltip label={label} />
        <span className="text-xs text-muted-foreground">{sorted.length}/{max}</span>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        multiple
        className="hidden"
        disabled={disabled || uploading}
        onChange={(e) => void handleFiles(e.target.files)}
      />

      <div className="space-y-2">
        <Button
          type="button"
          variant="outline"
          className="w-full rounded-lg"
          disabled={disabled || uploading || sorted.length >= max}
          onClick={() => fileInputRef.current?.click()}
        >
          <ImagePlus className="mr-2 h-4 w-4" />
          {uploading ? 'Yükleniyor…' : 'Görsel Yükle'}
        </Button>

        <Button
          type="button"
          variant="outline"
          className={cn(
            'w-full rounded-lg border-dashed transition-colors',
            hasAiCover
              ? 'border-blue-400/90 bg-blue-500/10 text-blue-700 hover:bg-blue-500/15 dark:border-blue-600 dark:bg-blue-500/20 dark:text-blue-200'
              : 'border-slate-300/90 bg-slate-50/70 text-slate-700 hover:border-blue-400/80 hover:bg-blue-50/50 hover:text-blue-700 dark:border-zinc-700 dark:bg-zinc-900/50 dark:text-zinc-300',
          )}
          disabled={disabled || uploading || aiResolving}
          onClick={() => void handleLeaveToAi()}
        >
          <Sparkles className={cn('mr-2 h-4 w-4', aiResolving && 'animate-spin')} />
          {aiResolving
            ? 'Yapay zeka içeriği analiz ediyor…'
            : hasAiCover
              ? '✓ Yapay Zekaya Bırakıldı'
              : 'Yapay Zekaya Bırak'}
        </Button>
      </div>

      <FormFieldFooter helperText={helperText} />

      {sorted.length > 0 && (
        <ul className="space-y-2">
          {sorted.map((img, index) => (
            <li
              key={`${img.url}-${index}`}
              draggable={!disabled}
              onDragStart={() => handleDragStart(index)}
              onDragOver={(e) => handleDragOver(e, index)}
              onDragEnd={handleDragEnd}
              className={cn(
                'flex items-center gap-3 rounded-lg border px-3 py-2',
                dragIndex === index && 'border-primary dark:border-white',
              )}
            >
              <GripVertical className="h-4 w-4 shrink-0 cursor-grab text-muted-foreground" />
              <div className="h-12 w-16 shrink-0 overflow-hidden rounded-md bg-[#F1F5F9] dark:bg-white/5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img.url} alt={img.alt ?? ''} className="h-full w-full object-cover" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm text-foreground">
                  {img.alt || `Görsel ${index + 1}`}
                </p>
                {index === 0 ? (
                  <Badge variant="secondary" className="mt-1 text-[10px]">
                    Kapak
                  </Badge>
                ) : (
                  <button
                    type="button"
                    className="mt-1 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground dark:hover:text-white"
                    disabled={disabled}
                    onClick={() => setCover(index)}
                  >
                    <Star className="h-3 w-3" />
                    Kapak yap
                  </button>
                )}
              </div>
              <button type="button" onClick={() => removeImage(index)} disabled={disabled}>
                <X className="h-4 w-4 text-muted-foreground" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
