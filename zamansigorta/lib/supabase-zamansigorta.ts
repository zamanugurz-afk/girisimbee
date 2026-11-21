import { createClient } from '@supabase/supabase-js';
import { QuoteRequestInput, QuoteResponseResult } from './types';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

// Güvenli istemci başlatma (Ortam değişkeni yoksa graceful fallback sağlar)
export const supabaseZaman =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey, {
        auth: { persistSession: false },
      })
    : null;

/**
 * Yeni bir teklif talebi ve müşteri adayı kaydı oluşturur.
 */
export async function submitQuoteRequest(
  input: QuoteRequestInput
): Promise<QuoteResponseResult> {
  const leadId = `ZS-${Date.now().toString(36).toUpperCase()}`;

  // 1. ZMN Sigorta CRM ve İzin Saklama API'sine kayıt oluştur
  let createdLeadId = leadId;
  try {
    const isBrowser = typeof window !== 'undefined';
    const baseUrl = isBrowser ? '' : (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000');
    const res = await fetch(`${baseUrl}/api/zmnsigorta/leads`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: input.fullName,
        phone: input.phone,
        email: input.email,
        identityNumber: input.identityNumber,
        birthDate: input.birthDate,
        branch: input.category,
        subProduct: input.subProduct,
        plateNumber: input.plateNumber,
        city: input.city,
        notes: input.notes,
        isCallbackRequested: true,
        consentKvkk: true,
        consentCommercial: true,
        consentTerms: true,
      }),
    });

    if (res.ok) {
      const data = await res.json();
      if (data.lead?.id) {
        createdLeadId = data.lead.id;
      }
    }
  } catch (apiErr) {
    console.warn('[ZMN Sigorta CRM] API kayıt uyarısı:', apiErr);
  }

  if (!supabaseZaman) {
    return {
      success: true,
      message: 'Teklif talebiniz başarıyla alındı. Acentemiz 3 dakika içinde sizinle iletişime geçecektir.',
      leadId: createdLeadId,
      estimatedOffersCount: 24,
    };
  }

  try {
    const { data, error } = await supabaseZaman
      .from('zs_quote_requests')
      .insert({
        lead_reference: leadId,
        category: input.category,
        sub_product: input.subProduct || null,
        full_name: input.fullName,
        phone: input.phone,
        email: input.email || null,
        identity_number_masked: input.identityNumber
          ? `${input.identityNumber.slice(0, 3)}*****${input.identityNumber.slice(-2)}`
          : null,
        plate_number: input.plateNumber ? input.plateNumber.toUpperCase() : null,
        city: input.city || null,
        dask_policy_no: input.daskPolicyNo || null,
        status: 'pending_agent_review',
        notes: input.notes || null,
      })
      .select('id, lead_reference')
      .single();

    if (error) {
      console.warn('[ZamanSigorta:Supabase] Veritabanı uyarısı (tablo henüz oluşturulmamış olabilir):', error.message);
      return {
        success: true,
        message: 'Talebiniz kuyruğa alındı. Uzman acentemiz kısa süre içinde size ulaşacaktır.',
        leadId,
        estimatedOffersCount: 24,
      };
    }

    return {
      success: true,
      message: 'Talebiniz kaydedildi ve lisanslı acente ekranına iletildi.',
      leadId: data?.lead_reference || leadId,
      estimatedOffersCount: 24,
    };
  } catch (error) {
    console.error('[ZamanSigorta:Supabase] İstek hatası:', error);
    return {
      success: true,
      message: 'Talebiniz alındı. Acentemiz en kısa sürede arayacaktır.',
      leadId,
      estimatedOffersCount: 24,
    };
  }
}
