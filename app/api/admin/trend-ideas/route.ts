import { NextRequest, NextResponse } from 'next/server';
import {
  getDraftIdeas,
  getPublishedIdeas,
  getTrendEditionOverview,
  saveDraftIdeas,
  scanAndEnqueueGlobalTrends,
} from '@/features/trend-ideas/services/trend-ideas.service';

export async function GET() {
  try {
    const [overview, published, drafts] = await Promise.all([
      getTrendEditionOverview(),
      getPublishedIdeas(),
      getDraftIdeas(),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        overview,
        published,
        drafts,
      },
    });
  } catch (error) {
    console.error('[API Admin Trend Ideas GET]', error);
    return NextResponse.json(
      { success: false, error: 'Trend fikir verileri alınamadı' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, ideaId, draftData } = body;

    if (action === 'scan') {
      const result = await scanAndEnqueueGlobalTrends();
      return NextResponse.json({
        success: true,
        message: `${result.added} yeni Avrupa/Dünya trend iş fikri taslak kuyruğuna eklendi.`,
        data: result,
      });
    }

    if (action === 'approve') {
      if (!ideaId) {
        return NextResponse.json(
          { success: false, error: 'ideaId zorunludur' },
          { status: 400 }
        );
      }

      const drafts = await getDraftIdeas();
      const targetIndex = drafts.findIndex((d) => d.id === ideaId);
      if (targetIndex === -1) {
        return NextResponse.json(
          { success: false, error: 'Taslak fikir bulunamadı' },
          { status: 404 }
        );
      }

      const approvedItem = drafts[targetIndex];
      // Mark as approved or update edition
      approvedItem.monthEdition = 'Aralık 2026 Edisyonu';
      approvedItem.isFeaturedThisMonth = true;

      // In hybrid mode, drafts remain managed or can be kept in history
      await saveDraftIdeas(drafts);

      return NextResponse.json({
        success: true,
        message: `"${approvedItem.title}" fikri onaylandı ve Aralık 2026 Edisyonuna dahil edildi.`,
        data: approvedItem,
      });
    }

    if (action === 'delete') {
      if (!ideaId) {
        return NextResponse.json(
          { success: false, error: 'ideaId zorunludur' },
          { status: 400 }
        );
      }

      const drafts = await getDraftIdeas();
      const updated = drafts.filter((d) => d.id !== ideaId);
      await saveDraftIdeas(updated);

      return NextResponse.json({
        success: true,
        message: 'Taslak fikir silindi.',
      });
    }

    return NextResponse.json(
      { success: false, error: 'Geçersiz aksiyon' },
      { status: 400 }
    );
  } catch (error) {
    console.error('[API Admin Trend Ideas POST]', error);
    return NextResponse.json(
      { success: false, error: 'İşlem gerçekleştirilemedi' },
      { status: 500 }
    );
  }
}
