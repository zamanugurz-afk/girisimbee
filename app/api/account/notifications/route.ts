import { withAuth, parseJsonBody } from '@/lib/api/with-auth';
import { ok } from '@/lib/api/response';
import type { NotificationId } from '@/lib/domain/ids';
import { sweepDueAutoPublishListingsForUser } from '@/features/listings/lib/auto-publish-sweep.server';

/** GET — list current user's notifications (and finalize any due 2-3 min auto-publish listings). */
export const GET = withAuth(async (ctx) => {
  await sweepDueAutoPublishListingsForUser(ctx.userId).catch(() => undefined);

  const result = await ctx.container.notificationService.list(ctx.userId, undefined, {
    page: 1,
    limit: 20,
  });

  return ok({
    notifications: result.data.filter((n) => n.status !== 'deleted'),
    total: result.total,
  });
});

/** PATCH — mark one or all notifications as read. */
export const PATCH = withAuth(async (ctx, request) => {
  const body = (await parseJsonBody(request).catch(() => ({}))) as {
    id?: string;
    markAll?: boolean;
  };

  if (body.markAll) {
    const count = await ctx.container.notificationService.markAllAsRead(ctx.userId);
    return ok({ markedCount: count });
  }

  if (body.id) {
    await ctx.container.notificationService.markAsRead(body.id as NotificationId, ctx.userId);
    return ok({ markedId: body.id });
  }

  return ok({ ok: true });
});
