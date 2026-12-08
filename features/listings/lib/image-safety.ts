'use client';

import { assertSafeListingImageName } from '@/features/listings/lib/listing-content-policy';
import {
  recordProhibitedImageViolation,
  type ModerationActorIdentity,
} from '@/features/trust-safety/services/automated-moderation.service';

const MAX_EDGE = 512;
const JPEG_QUALITY = 0.72;

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = document.createElement('img');
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Görsel okunamadı'));
    };
    img.src = url;
  });
}

/**
 * Yerel YCbCr ten rengi yoğunluğu ön taraması (sunucu AI anahtarı yoksa da bariz çıplaklığı engeller).
 * Normal ürün, dükkan, yüz portresi veya iş yeri fotoğraflarında yanlış pozitif üretmemek için
 * hem toplam hem merkez bölge yoğunluğu için yüksek eşik kullanır.
 */
export function detectExtremeSkinExposure(
  rgba: Uint8ClampedArray,
  width: number,
  height: number,
): boolean {
  if (width < 32 || height < 32 || rgba.length < width * height * 4) return false;

  let totalPixels = 0;
  let skinPixels = 0;
  let centerPixels = 0;
  let centerSkinPixels = 0;

  const xMin = Math.floor(width * 0.15);
  const xMax = Math.ceil(width * 0.85);
  const yMin = Math.floor(height * 0.15);
  const yMax = Math.ceil(height * 0.85);

  // Performans için 2 piksellik adım
  for (let y = 0; y < height; y += 2) {
    for (let x = 0; x < width; x += 2) {
      const idx = (y * width + x) * 4;
      const r = rgba[idx];
      const g = rgba[idx + 1];
      const b = rgba[idx + 2];

      // Standart YCbCr ten rengi aralığı + RGB doğrulaması
      const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
      const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;
      const isSkin =
        r > 95 &&
        g > 40 &&
        b > 20 &&
        r > g &&
        r > b &&
        Math.abs(r - g) > 15 &&
        cb >= 77 &&
        cb <= 127 &&
        cr >= 133 &&
        cr <= 173;

      totalPixels++;
      if (isSkin) skinPixels++;

      if (x >= xMin && x <= xMax && y >= yMin && y <= yMax) {
        centerPixels++;
        if (isSkin) centerSkinPixels++;
      }
    }
  }

  const overallRatio = totalPixels > 0 ? skinPixels / totalPixels : 0;
  const centerRatio = centerPixels > 0 ? centerSkinPixels / centerPixels : 0;

  return overallRatio >= 0.62 && centerRatio >= 0.7;
}

async function compressAndInspectForModeration(
  file: File,
): Promise<{ dataUrl: string; extremeSkin: boolean }> {
  const img = await loadImage(file);
  const scale = Math.min(1, MAX_EDGE / Math.max(img.naturalWidth || img.width, img.naturalHeight || img.height, 1));
  const width = Math.max(1, Math.round((img.naturalWidth || img.width) * scale));
  const height = Math.max(1, Math.round((img.naturalHeight || img.height) * scale));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Görsel kontrolü hazırlanamadı.');
  ctx.drawImage(img, 0, 0, width, height);

  let extremeSkin = false;
  try {
    const imgData = ctx.getImageData(0, 0, width, height);
    extremeSkin = detectExtremeSkinExposure(imgData.data, width, height);
  } catch {
    extremeSkin = false;
  }

  return {
    dataUrl: canvas.toDataURL('image/jpeg', JPEG_QUALITY),
    extremeSkin,
  };
}

/**
 * Dosya adı + Yerel piksel ön taraması + Sunucu AI (OpenAI / Gemini Vision) çıplaklık kontrolü.
 * İhlal durumunda profile uyarı mesajı düşer, tekrarında hesabı/e-postayı/telefonu kalıcı engeller.
 */
export async function assertUploadImageSafe(
  file: File,
  options?: { actor?: ModerationActorIdentity; sourceType?: 'listing' | 'market' },
): Promise<void> {
  const actor = options?.actor ?? { userId: 'current-user' };
  const sourceType = options?.sourceType ?? 'listing';

  const unsafeName = assertSafeListingImageName(file.name);
  if (unsafeName) {
    const violation = recordProhibitedImageViolation({
      actor,
      sourceType,
      fileName: file.name,
      reason: unsafeName.message,
    });
    throw new Error(violation.reason || unsafeName.message);
  }

  let prepared: { dataUrl: string; extremeSkin: boolean };
  try {
    prepared = await compressAndInspectForModeration(file);
  } catch {
    return;
  }

  if (prepared.extremeSkin) {
    const violation = recordProhibitedImageViolation({
      actor,
      sourceType,
      fileName: file.name,
      reason: 'Çıplaklık veya cinsel içerikli görseller yüklenemez. Ürün veya iş görseli kullanın.',
    });
    throw new Error(
      violation.isNowBanned
        ? 'Tekrarlanan uygunsuz görsel yüklemesi nedeniyle hesabınız kalıcı olarak engellendi.'
        : 'Çıplaklık veya uygunsuz içerikli görsel tespit edildiği için yükleme engellendi. Uyarı profilinize iletildi.',
    );
  }

  const res = await fetch('/api/listings/image-safety', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ image: prepared.dataUrl, sourceType }),
  });
  if (res.status === 429) {
    throw new Error('Çok fazla görsel kontrolü. Bir süre sonra tekrar deneyin.');
  }
  if (res.status !== 422) return;
  const json = (await res.json().catch(() => ({}))) as { error?: string; banned?: boolean };
  recordProhibitedImageViolation({
    actor,
    sourceType,
    fileName: file.name,
    reason: json.error,
  });
  throw new Error(json.error || 'Çıplaklık veya uygunsuz içerikli görsel yüklenemez.');
}
