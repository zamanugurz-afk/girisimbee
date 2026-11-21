import { NextRequest, NextResponse } from 'next/server';
import { getLeads, getLeadById, createLead, updateLead } from '@/zamansigorta/lib/crm-service';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id') || searchParams.get('leadId');
    if (id) {
      const lead = await getLeadById(id);
      if (!lead) {
        return NextResponse.json({ success: false, error: 'Talep bulunamadı.' }, { status: 404 });
      }
      return NextResponse.json({ success: true, lead });
    }

    const branch = searchParams.get('branch') || undefined;
    const status = searchParams.get('status') || undefined;
    const query = searchParams.get('query') || searchParams.get('q') || undefined;

    const data = await getLeads({ branch, status, query });
    return NextResponse.json({ success: true, ...data });
  } catch (err: any) {
    console.error('[API /api/zmnsigorta/leads GET]', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body.phone) {
      return NextResponse.json({ success: false, error: 'Telefon numarası zorunludur.' }, { status: 400 });
    }

    const ipAddress = req.headers.get('x-forwarded-for')?.split(',')[0] || req.headers.get('x-real-ip') || '127.0.0.1';
    const userAgent = req.headers.get('user-agent') || 'Browser';

    const result = await createLead({
      ...body,
      ipAddress,
      userAgent,
    });

    return NextResponse.json({
      success: true,
      message: 'Talebiniz başarıyla alındı ve acente arama kuyruğuna iletildi.',
      lead: result.lead,
      consentId: result.consent.id,
      leadId: result.lead.id,
    });
  } catch (err: any) {
    console.error('[API /api/zmnsigorta/leads POST]', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body.id) {
      return NextResponse.json({ success: false, error: 'Talep ID zorunludur.' }, { status: 400 });
    }

    const updated = await updateLead(body.id, {
      status: body.status,
      priority: body.priority,
      assignedAgent: body.assignedAgent,
      newNote: body.newNote,
      noteAuthor: body.noteAuthor,
      markCalled: body.markCalled,
    });

    if (!updated) {
      return NextResponse.json({ success: false, error: 'Talep bulunamadı.' }, { status: 404 });
    }

    return NextResponse.json({ success: true, lead: updated });
  } catch (err: any) {
    console.error('[API /api/zmnsigorta/leads PATCH]', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
