import { withAuth } from '@/lib/api/with-auth';
import { ok } from '@/lib/api/response';
import { sweepDueAutoPublishListingsForUser } from '@/features/listings/lib/auto-publish-sweep.server';

/** POST — finalize any due 2-3 minute scheduled listings owned by the current user */
export const POST = withAuth(async (ctx) => {
  const result = await sweepDueAutoPublishListingsForUser(ctx.userId);
  return ok({
    publishedCount: result.publishedIds.length,
    rejectedCount: result.rejectedIds.length,
    publishedIds: result.publishedIds,
    rejectedIds: result.rejectedIds,
  });
});
