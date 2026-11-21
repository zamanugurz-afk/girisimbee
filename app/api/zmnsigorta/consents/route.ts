import { NextRequest, NextResponse } from 'next/server';
import { getConsents } from '@/zamansigorta/lib/crm-service';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get('query') || searchParams.get('q') || undefined;

    const consents = await getConsents({ query });
    return NextResponse.json({ success: true, consents });
  } catch (err: any) {
    console.error('[API /api/zmnsigorta/consents GET]', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
