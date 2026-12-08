import { z } from 'zod';
import { withAuth, parseJsonBody } from '@/lib/api/with-auth';
import { apiError, ok } from '@/lib/api/response';
import { checkRateLimit } from '@/lib/api/rate-limit';
import { moderateImageDataUrl } from '@/lib/openai/image-moderation';
import { recordProhibitedImageViolation } from '@/features/trust-safety/services/automated-moderation.service';

const bodySchema = z.object({
  image: z.string().min(32).max(900_000),
  sourceType: z.enum(['listing', 'market']).optional(),
});

export const POST = withAuth(async (ctx, request) => {
  const parsed = bodySchema.safeParse(await parseJsonBody(request));
  if (!parsed.success || !parsed.data.image.startsWith('data:image/')) {
    return apiError('Görsel kontrolü için geçerli bir dosya gerekli.', 400, {
      code: 'VALIDATION_ERROR',
    });
  }

  const rate = checkRateLimit(`image-safety:${ctx.userId}`, 20, 10 * 60 * 1000);
  if (!rate.ok) {
    return apiError('Çok fazla görsel kontrolü. Bir süre sonra tekrar deneyin.', 429, {
      code: 'RATE_LIMITED',
      retryAfterSec: rate.retryAfterSec,
    });
  }

  const verdict = await moderateImageDataUrl(parsed.data.image);
  if (!verdict.allowed) {
    const violation = recordProhibitedImageViolation({
      actor: {
        userId: String(ctx.userId),
      },
      sourceType: parsed.data.sourceType ?? 'listing',
      reason: verdict.reason,
    });

    return apiError(
      violation.isNowBanned
        ? 'Tekrarlanan uygunsuz görsel yüklemesi nedeniyle hesabınız kalıcı olarak engellendi.'
        : (verdict.reason ?? 'Çıplaklık veya uygunsuz içerikli görsel yüklenemez. Uyarı profilinize iletildi.'),
      422,
      {
        code: violation.isNowBanned ? 'ACCOUNT_BANNED' : 'UNSAFE_IMAGE',
        strikeCount: violation.strikeCount,
        banned: violation.isNowBanned,
      },
    );
  }
  return ok({ allowed: true });
});
