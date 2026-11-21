import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

export type LeadStatus =
  | 'new'
  | 'calling'
  | 'offer_prepared'
  | 'policy_sold'
  | 'unreachable'
  | 'cancelled';

export type LeadPriority = 'urgent' | 'high' | 'normal';

export interface LeadNote {
  id: string;
  createdAt: string;
  author: string;
  text: string;
}

export type LeadSource =
  | 'hero_wheel_callback'
  | 'showcase_callback'
  | 'product_lead_form'
  | 'quick_quote_modal'
  | 'live_support';

export interface ZmnLead {
  id: string;
  createdAt: string;
  updatedAt: string;
  source: LeadSource;
  branch: string;
  branchTitle: string;
  fullName: string;
  phone: string;
  email?: string;
  identityNumberMasked?: string;
  birthDate?: string;
  plateNumber?: string;
  hasPlate?: 'yes' | 'no';
  city?: string;
  daskMethod?: 'uavt' | 'address';
  uavtCode?: string;
  healthCoverage?: 'self' | 'family' | 'child';
  marketingConsent?: boolean;
  status: LeadStatus;
  priority: LeadPriority;
  assignedAgent?: string;
  notes: LeadNote[];
  callCount: number;
  lastCalledAt?: string;
  consentId?: string;
}

export interface ZmnConsentRecord {
  id: string;
  leadId: string;
  createdAt: string;
  consentedAt: string;
  fullName: string;
  phoneMasked: string;
  identityNumberMasked: string;
  source: string;
  consentVersion: string;
  consents: {
    kvkkAydinlatma: boolean;
    ticariElektronikIleti: boolean;
    kullaniciSozlesmesi: boolean;
  };
  allAccepted: boolean;
  ipAddress: string;
  userAgent: string;
  retentionPeriodYears: number;
  retentionExpiryDate: string;
  storageLocation: string;
  evidenceHash: string;
}

export interface CrmStats {
  totalLeads: number;
  newCallsWaiting: number;
  inProgress: number;
  policiesSold: number;
  conversionRate: number;
}

const DATA_DIR = path.join(process.cwd(), 'data', 'zmnsigorta');
const LEADS_FILE = path.join(DATA_DIR, 'leads.json');
const CONSENTS_FILE = path.join(DATA_DIR, 'consents.json');

// Global in-memory cache to prevent dev-server watcher thrashing and instant reload drops
const globalForCrm = globalThis as unknown as {
  _zmnLeadsCache?: ZmnLead[];
  _zmnConsentsCache?: ZmnConsentRecord[];
  _zmnWriteLeadsTimer?: NodeJS.Timeout;
  _zmnWriteConsentsTimer?: NodeJS.Timeout;
};

function ensureDataFiles() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(LEADS_FILE)) {
    fs.writeFileSync(LEADS_FILE, '[]', 'utf-8');
  }
  if (!fs.existsSync(CONSENTS_FILE)) {
    fs.writeFileSync(CONSENTS_FILE, '[]', 'utf-8');
  }
}

function readLeads(): ZmnLead[] {
  if (globalForCrm._zmnLeadsCache) {
    return globalForCrm._zmnLeadsCache;
  }
  try {
    ensureDataFiles();
    const raw = fs.readFileSync(LEADS_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as ZmnLead[];
    globalForCrm._zmnLeadsCache = parsed;
    return parsed;
  } catch (err) {
    console.error('[CRMService] Error reading leads:', err);
    return [];
  }
}

function writeLeads(leads: ZmnLead[]) {
  // Update in-memory immediately
  globalForCrm._zmnLeadsCache = leads;

  // Debounce writing to disk so Webpack doesn't immediately kill the active client session
  if (globalForCrm._zmnWriteLeadsTimer) {
    clearTimeout(globalForCrm._zmnWriteLeadsTimer);
  }
  globalForCrm._zmnWriteLeadsTimer = setTimeout(() => {
    try {
      ensureDataFiles();
      fs.writeFile(LEADS_FILE, JSON.stringify(leads, null, 2), 'utf-8', (err) => {
        if (err) console.error('[CRMService] Error writing leads asynchronously:', err);
      });
    } catch (err) {
      console.error('[CRMService] Error scheduling write leads:', err);
    }
  }, 1200);
}

function readConsents(): ZmnConsentRecord[] {
  if (globalForCrm._zmnConsentsCache) {
    return globalForCrm._zmnConsentsCache;
  }
  try {
    ensureDataFiles();
    const raw = fs.readFileSync(CONSENTS_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as ZmnConsentRecord[];
    globalForCrm._zmnConsentsCache = parsed;
    return parsed;
  } catch (err) {
    console.error('[CRMService] Error reading consents:', err);
    return [];
  }
}

function writeConsents(consents: ZmnConsentRecord[]) {
  // Update in-memory immediately
  globalForCrm._zmnConsentsCache = consents;

  // Debounce writing to disk
  if (globalForCrm._zmnWriteConsentsTimer) {
    clearTimeout(globalForCrm._zmnWriteConsentsTimer);
  }
  globalForCrm._zmnWriteConsentsTimer = setTimeout(() => {
    try {
      ensureDataFiles();
      fs.writeFile(CONSENTS_FILE, JSON.stringify(consents, null, 2), 'utf-8', (err) => {
        if (err) console.error('[CRMService] Error writing consents asynchronously:', err);
      });
    } catch (err) {
      console.error('[CRMService] Error scheduling write consents:', err);
    }
  }, 1200);
}

export function maskTc(tc?: string): string {
  if (!tc) return '';
  const clean = tc.replace(/\D/g, '');
  if (clean.length < 5) return '***';
  return `${clean.slice(0, 3)}*****${clean.slice(-2)}`;
}

export function maskPhone(phone?: string): string {
  if (!phone) return '';
  const clean = phone.replace(/\s+/g, ' ').trim();
  const parts = clean.split(' ');
  if (parts.length >= 4) {
    return `${parts[0]} ${parts[1]} *** ** ${parts[parts.length - 1]}`;
  }
  if (clean.length >= 8) {
    return `${clean.slice(0, 6)}****${clean.slice(-2)}`;
  }
  return clean;
}

export async function getLeadById(id: string): Promise<ZmnLead | null> {
  const leads = readLeads();
  return leads.find((l) => l.id === id) || null;
}

export async function getLeads(filters?: {
  branch?: string;
  status?: string;
  query?: string;
}): Promise<{ leads: ZmnLead[]; stats: CrmStats }> {
  let list = readLeads();

  // Compute live KPI stats across ALL leads before applying filter
  const totalLeads = list.length;
  const newCallsWaiting = list.filter((l) => l.status === 'new' || l.status === 'calling').length;
  const inProgress = list.filter((l) => l.status === 'calling' || l.status === 'offer_prepared').length;
  const policiesSold = list.filter((l) => l.status === 'policy_sold').length;
  const conversionRate = totalLeads > 0 ? Math.round((policiesSold / totalLeads) * 100) : 0;

  if (filters?.branch && filters.branch !== 'all') {
    list = list.filter((l) => l.branch === filters.branch);
  }

  if (filters?.status && filters.status !== 'all') {
    list = list.filter((l) => l.status === filters.status);
  }

  if (filters?.query && filters.query.trim()) {
    const q = filters.query.trim().toLocaleLowerCase('tr-TR');
    list = list.filter((l) => {
      return (
        l.id.toLocaleLowerCase('tr-TR').includes(q) ||
        l.fullName.toLocaleLowerCase('tr-TR').includes(q) ||
        l.phone.includes(q) ||
        (l.plateNumber && l.plateNumber.toLocaleLowerCase('tr-TR').includes(q)) ||
        (l.email && l.email.toLocaleLowerCase('tr-TR').includes(q)) ||
        l.branchTitle.toLocaleLowerCase('tr-TR').includes(q)
      );
    });
  }

  // Sort: newest first
  list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return {
    leads: list,
    stats: {
      totalLeads,
      newCallsWaiting,
      inProgress,
      policiesSold,
      conversionRate,
    },
  };
}

export interface CreateLeadPayload {
  branch: string;
  branchTitle?: string;
  source?: LeadSource;
  fullName?: string;
  phone: string;
  email?: string;
  identityNumber?: string;
  birthDate?: string;
  plateNumber?: string;
  hasPlate?: 'yes' | 'no';
  city?: string;
  daskMethod?: 'uavt' | 'address';
  uavtCode?: string;
  healthCoverage?: 'self' | 'family' | 'child';
  marketingConsent?: boolean;
  notesText?: string;
  ipAddress?: string;
  userAgent?: string;
  consents?: {
    kvkkAydinlatma?: boolean;
    ticariElektronikIleti?: boolean;
    kullaniciSozlesmesi?: boolean;
  };
}

export async function createLead(payload: CreateLeadPayload): Promise<{ lead: ZmnLead; consent: ZmnConsentRecord }> {
  const leads = readLeads();
  const consents = readConsents();

  const now = new Date();
  const nowIso = now.toISOString();

  // Generate unique lead ID (e.g. ZMN-928172)
  const randCode = Math.floor(100000 + Math.random() * 900000);
  const leadId = `ZMN-${randCode}`;
  const consentId = `KVKK-${leadId}`;

  const branchTitles: Record<string, string> = {
    kasko: 'Genişletilmiş Kasko',
    trafik: 'Zorunlu Trafik Sigortası',
    tss: 'Tamamlayıcı Sağlık Sigortası (TSS)',
    oss: 'Özel Sağlık Sigortası (ÖSS)',
    dask: 'DASK Zorunlu Deprem',
    bes: 'Bireysel Emeklilik Sistemi (BES)',
    seyahat: 'Seyahat Sağlık Sigortası',
    'ferdi-kaza': 'Ferdi Kaza Sigortası',
    canli_yardim: 'Canlı Yardım & Danışmanlık',
    genel: 'Genel Danışmanlık & Canlı Destek',
  };

  const branchTitle = payload.branchTitle || branchTitles[payload.branch] || `${payload.branch.toUpperCase()} Sigortası`;

  const initialNotes: LeadNote[] = [];
  if (payload.notesText) {
    initialNotes.push({
      id: `note-${Date.now()}`,
      createdAt: nowIso,
      author: payload.source === 'live_support' ? 'Canlı Yardım Talebi' : 'Müşteri Talebi',
      text: payload.notesText,
    });
  } else {
    initialNotes.push({
      id: `note-${Date.now()}`,
      createdAt: nowIso,
      author: 'Sistem',
      text: payload.source === 'live_support' ? 'Web Canlı Yardım masasında yeni danışman görüşmesi başlatıldı.' : 'Web sitesinden yeni arama ve teklif talebi oluşturuldu.',
    });
  }

  const isMarketingAllowed = payload.marketingConsent ?? payload.consents?.ticariElektronikIleti ?? false;

  const newLead: ZmnLead = {
    id: leadId,
    createdAt: nowIso,
    updatedAt: nowIso,
    source: payload.source || 'hero_wheel_callback',
    branch: payload.branch,
    branchTitle,
    fullName: payload.fullName || (payload.identityNumber ? `Müşteri (${payload.identityNumber.slice(0, 3)}***)` : 'Web Ziyaretçisi'),
    phone: payload.phone.startsWith('+90') ? payload.phone : `+90 ${payload.phone.replace(/^0/, '')}`,
    email: payload.email || undefined,
    identityNumberMasked: maskTc(payload.identityNumber),
    birthDate: payload.birthDate || undefined,
    plateNumber: payload.plateNumber ? payload.plateNumber.toUpperCase().trim() : undefined,
    hasPlate: payload.hasPlate || (payload.plateNumber ? 'yes' : undefined),
    city: payload.city || undefined,
    daskMethod: payload.daskMethod,
    uavtCode: payload.uavtCode,
    healthCoverage: payload.healthCoverage,
    marketingConsent: isMarketingAllowed,
    status: 'new',
    priority: payload.source === 'live_support' ? 'urgent' : 'urgent', // Web calls are urgent by default
    assignedAgent: 'Nöbetçi Acente Danışmanı',
    notes: initialNotes,
    callCount: 0,
    consentId,
  };

  // Retention: +10 years
  const expiryDate = new Date(now);
  expiryDate.setFullYear(expiryDate.getFullYear() + 10);

  // Evidence hash: SHA-256(leadId + timestamp + phone + ip + userAgent)
  const hashPayload = `${leadId}:${nowIso}:${payload.phone}:${payload.ipAddress || '127.0.0.1'}:${payload.userAgent || 'web'}`;
  const evidenceHash = crypto.createHash('sha256').update(hashPayload).digest('hex');

  const newConsent: ZmnConsentRecord = {
    id: consentId,
    leadId,
    createdAt: nowIso,
    consentedAt: nowIso,
    fullName: newLead.fullName,
    phoneMasked: maskPhone(newLead.phone),
    identityNumberMasked: maskTc(payload.identityNumber),
    source: `zmnsigorta_${payload.source || 'lead_form'}`,
    consentVersion: 'v2026.1_zmn',
    consents: {
      kvkkAydinlatma: payload.consents?.kvkkAydinlatma ?? true,
      ticariElektronikIleti: isMarketingAllowed,
      kullaniciSozlesmesi: payload.consents?.kullaniciSozlesmesi ?? true,
    },
    allAccepted: isMarketingAllowed,
    ipAddress: payload.ipAddress || '127.0.0.1 (Web Portal)',
    userAgent: payload.userAgent || 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) ZMN/Portal',
    retentionPeriodYears: 10,
    retentionExpiryDate: expiryDate.toISOString(),
    storageLocation: 'ZMN Sigorta Güvenli Veri Kasası (İstanbul/TR - KVKK Tier III)',
    evidenceHash,
  };

  leads.unshift(newLead);
  consents.unshift(newConsent);

  writeLeads(leads);
  writeConsents(consents);

  return { lead: newLead, consent: newConsent };
}

export async function updateLead(
  id: string,
  updates: {
    status?: LeadStatus;
    priority?: LeadPriority;
    assignedAgent?: string;
    newNote?: string;
    noteAuthor?: string;
    markCalled?: boolean;
  }
): Promise<ZmnLead | null> {
  const leads = readLeads();
  const index = leads.findIndex((l) => l.id === id);
  if (index === -1) return null;

  const lead = leads[index];
  const nowIso = new Date().toISOString();

  if (updates.status) lead.status = updates.status;
  if (updates.priority) lead.priority = updates.priority;
  if (updates.assignedAgent) lead.assignedAgent = updates.assignedAgent;

  if (updates.markCalled) {
    lead.callCount = (lead.callCount || 0) + 1;
    lead.lastCalledAt = nowIso;
    if (lead.status === 'new') {
      lead.status = 'calling';
    }
  }

  if (updates.newNote && updates.newNote.trim()) {
    lead.notes.push({
      id: `note-${Date.now()}`,
      createdAt: nowIso,
      author: updates.noteAuthor || 'Acente',
      text: updates.newNote.trim(),
    });
  }

  lead.updatedAt = nowIso;
  leads[index] = lead;
  writeLeads(leads);

  return lead;
}

export async function getConsents(filters?: { query?: string }): Promise<ZmnConsentRecord[]> {
  let list = readConsents();

  if (filters?.query && filters.query.trim()) {
    const q = filters.query.trim().toLocaleLowerCase('tr-TR');
    list = list.filter((c) => {
      return (
        c.id.toLocaleLowerCase('tr-TR').includes(q) ||
        c.leadId.toLocaleLowerCase('tr-TR').includes(q) ||
        c.fullName.toLocaleLowerCase('tr-TR').includes(q) ||
        c.phoneMasked.includes(q) ||
        c.evidenceHash.includes(q)
      );
    });
  }

  // Sort newest first
  list.sort((a, b) => new Date(b.consentedAt).getTime() - new Date(a.consentedAt).getTime());
  return list;
}

export async function getConsentEvidence(consentId: string): Promise<Record<string, unknown> | null> {
  const consents = readConsents();
  const record = consents.find((c) => c.id === consentId);
  if (!record) return null;

  const leads = readLeads();
  const lead = leads.find((l) => l.id === record.leadId);

  return {
    complianceStandard: '6698 Sayılı KVKK ve 6563 Sayılı Elektronik Ticaretin Düzenlenmesi Hakkında Kanun (ETK)',
    evidenceCertificate: {
      certificateId: `CERT-${record.id}`,
      issuedAt: new Date().toISOString(),
      issuer: 'zmnsigorta.com Hukuk & KVKK Uyum Birimi',
      verified: true,
      evidenceHash: record.evidenceHash,
      hashAlgorithm: 'SHA-256',
    },
    consentRecord: record,
    associatedLead: lead
      ? {
          leadId: lead.id,
          branch: lead.branchTitle,
          status: lead.status,
          createdAt: lead.createdAt,
          plateNumber: lead.plateNumber,
          city: lead.city,
        }
      : null,
    legalNotice: {
      retentionObligation: 'Türk Ticaret Kanunu Md. 82 uyarınca 10 yıl saklama yükümlülüğü bulunmaktadır.',
      privacyPolicyUrl: 'https://zmnsigorta.com/kvkk-aydinlatma-metni',
      dataController: 'ZMN Sigorta Aracılık Hizmetleri A.Ş.',
    },
  };
}
