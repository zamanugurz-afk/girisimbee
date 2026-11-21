import { NextRequest, NextResponse } from 'next/server';
import { getConsentEvidence } from '@/zamansigorta/lib/crm-service';

export const dynamic = 'force-dynamic';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const evidence = await getConsentEvidence(id);

    if (!evidence) {
      return NextResponse.json({ success: false, error: 'KVKK İzin kanıt kaydı bulunamadı.' }, { status: 404 });
    }

    // If query parameter download=1, return downloadable JSON
    const { searchParams } = new URL(req.url);
    const isDownload = searchParams.get('download') === '1';

    if (isDownload) {
      const jsonString = JSON.stringify(evidence, null, 2);
      return new Response(jsonString, {
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Content-Disposition': `attachment; filename="kvkk-evidence-${id}.json"`,
        },
      });
    }

    return NextResponse.json({ success: true, evidence });
  } catch (err: any) {
    console.error('[API /api/zmnsigorta/consents/[id]/evidence GET]', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
