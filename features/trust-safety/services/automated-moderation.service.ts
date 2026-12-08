import { normalizeForModeration } from '@/features/listings/lib/listing-content-policy';

export type ProhibitedContentCategory =
  | 'obscenity'
  | 'illegal_betting'
  | 'money_laundering'
  | 'illegal_goods';

export interface ProhibitedMatch {
  category: ProhibitedContentCategory;
  categoryLabel: string;
  matchedTerm: string;
}

export interface ContentScanInput {
  title?: string | null;
  shortDescription?: string | null;
  longDescription?: string | null;
  tags?: string[] | null;
  customFields?: Record<string, unknown> | null;
  linkUrl?: string | null;
  imageNames?: string[] | null;
}

export interface ContentScanResult {
  passed: boolean;
  matches: ProhibitedMatch[];
  summaryReason: string | null;
}

export interface ModerationActorIdentity {
  userId?: string | null;
  email?: string | null;
  phone?: string | null;
}

export interface ModerationProfileMessage {
  id: string;
  userId: string;
  email?: string;
  phone?: string;
  severity: 'warning' | 'banned';
  title: string;
  body: string;
  categories: ProhibitedContentCategory[];
  strikeCount: number;
  sourceType: 'listing' | 'market';
  sourceId?: string;
  createdAt: string;
  read: boolean;
}

export interface BannedIdentityRecord {
  userIds: string[];
  emails: string[];
  phones: string[];
  reason: string;
  categories: ProhibitedContentCategory[];
  bannedAt: string;
  strikeCount: number;
}

export interface AutomatedModerationDecision {
  decision: 'approved' | 'rejected_warning' | 'rejected_banned';
  passed: boolean;
  strikeCount: number;
  isNowBanned: boolean;
  matches: ProhibitedMatch[];
  reason: string | null;
  profileMessage: ModerationProfileMessage | null;
}

const STORAGE_KEY_STRIKES = 'girisimbee_moderation_strikes_v1';
const STORAGE_KEY_BANS = 'girisimbee_moderation_bans_v1';
const STORAGE_KEY_MESSAGES = 'girisimbee_moderation_messages_v1';
export const MODERATION_MESSAGE_EVENT = 'gc:moderation-message';
export const MODERATION_BAN_EVENT = 'gc:moderation-banned';

const CATEGORY_LABELS: Record<ProhibitedContentCategory, string> = {
  obscenity: 'Müstehcenlik ve Yetişkin İçerik',
  illegal_betting: 'Yasa Dışı Bahis ve Kumar',
  money_laundering: 'Kara Para Aklama ve Yasa Dışı Finans',
  illegal_goods: 'Yasa Dışı Ürün ve Sahtecilik',
};

const PROHIBITED_TERMS: Record<ProhibitedContentCategory, readonly string[]> = {
  obscenity: [
    'porno',
    'pornografi',
    'porn',
    'xxx',
    'erotik',
    'escort',
    'eskort',
    'fuhus',
    'fuhuş',
    'onlyfans',
    'camgirl',
    'striptiz',
    'yetiskin sohbet',
    'yetişkin sohbet',
    'cinsel hizmet',
    'mutlu son masaj',
    'mutlu sonlu masaj',
    'ciplak goruntu',
    'çıplak görüntü',
    'sex hatti',
    'seks hattı',
  ],
  illegal_betting: [
    'yasa disi bahis',
    'yasa dışı bahis',
    'kacak bahis',
    'kaçak bahis',
    'bahis sitesi',
    'bahis paneli',
    'kiralik bahis',
    'kiralık bahis',
    'bahis yazilimi',
    'bahis yazılımı',
    'bet paneli',
    'casino sitesi',
    'canli casino',
    'canlı casino',
    'online kumar',
    'kumar sitesi',
    'slot sitesi',
    'rulet sitesi',
    'sweet bonanza',
    'aviator hilesi',
    'deneme bonusu veren siteler',
    'tombala sitesi',
  ],
  money_laundering: [
    'kara para',
    'para aklama',
    'kiralik hesap',
    'kiralık hesap',
    'banka hesabi kiralama',
    'banka hesabı kiralama',
    'iban kiralama',
    'papara kiralama',
    'kripto aklama',
    'sahte fatura',
    'naylon fatura',
    'pos tefeciligi',
    'pos tefeciliği',
    'tefecilik',
    'kredi karti kopyalama',
    'kredi kartı kopyalama',
    'saadet zinciri',
    'ponzi',
    'komisyonla hesap kiralama',
  ],
  illegal_goods: [
    'uyusturucu',
    'uyuşturucu',
    'esrar satisi',
    'kokain',
    'metamfetamin',
    'ruhsatsiz silah',
    'ruhsatsız silah',
    'sahte diploma',
    'sahte pasaport',
    'sahte para',
    'kalpazanlik',
    'kalpazanlık',
  ],
};

// In-memory store (Node/server/test runtime) mirrored to localStorage in browser
let memoryStrikes: Record<string, number> = {};
let memoryBans: BannedIdentityRecord[] = [];
let memoryMessages: ModerationProfileMessage[] = [];

export function normalizeModerationEmail(email?: string | null): string | null {
  const cleaned = (email || '').trim().toLowerCase();
  return cleaned.includes('@') ? cleaned : null;
}

export function normalizeModerationPhone(phone?: string | null): string | null {
  const digits = (phone || '').replace(/\D/g, '');
  if (digits.length < 10) return null;
  if (digits.startsWith('90') && digits.length >= 12) return digits.slice(2, 12);
  if (digits.startsWith('0') && digits.length >= 11) return digits.slice(1, 11);
  return digits.slice(-10);
}

function identityKeys(actor: ModerationActorIdentity): string[] {
  const keys: string[] = [];
  if (actor.userId?.trim()) keys.push(`uid:${actor.userId.trim()}`);
  const email = normalizeModerationEmail(actor.email);
  if (email) keys.push(`email:${email}`);
  const phone = normalizeModerationPhone(actor.phone);
  if (phone) keys.push(`phone:${phone}`);
  return keys;
}

function readStrikes(): Record<string, number> {
  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY_STRIKES);
      if (raw) return { ...memoryStrikes, ...(JSON.parse(raw) as Record<string, number>) };
    } catch {
      // ignore storage errors
    }
  }
  return { ...memoryStrikes };
}

function writeStrikes(next: Record<string, number>): void {
  memoryStrikes = { ...next };
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY_STRIKES, JSON.stringify(memoryStrikes));
    } catch {
      // ignore storage errors
    }
  }
}

function readBans(): BannedIdentityRecord[] {
  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY_BANS);
      if (raw) {
        const parsed = JSON.parse(raw) as BannedIdentityRecord[];
        if (Array.isArray(parsed)) {
          memoryBans = parsed;
        }
      }
    } catch {
      // ignore
    }
  }
  return [...memoryBans];
}

function writeBans(next: BannedIdentityRecord[]): void {
  memoryBans = [...next];
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY_BANS, JSON.stringify(memoryBans));
    } catch {
      // ignore
    }
  }
}

function readMessages(): ModerationProfileMessage[] {
  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY_MESSAGES);
      if (raw) {
        const parsed = JSON.parse(raw) as ModerationProfileMessage[];
        if (Array.isArray(parsed)) {
          memoryMessages = parsed;
        }
      }
    } catch {
      // ignore
    }
  }
  return [...memoryMessages];
}

function writeMessages(next: ModerationProfileMessage[]): void {
  memoryMessages = [...next];
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY_MESSAGES, JSON.stringify(memoryMessages));
    } catch {
      // ignore
    }
  }
}

function flattenTextValues(obj: Record<string, unknown> | null | undefined): string {
  if (!obj) return '';
  const parts: string[] = [];
  for (const val of Object.values(obj)) {
    if (typeof val === 'string') {
      parts.push(val);
    } else if (Array.isArray(val)) {
      for (const item of val) {
        if (typeof item === 'string') parts.push(item);
      }
    }
  }
  return parts.join(' ');
}

export function scanContentForProhibitedMaterial(input: ContentScanInput): ContentScanResult {
  const combinedRaw = [
    input.title || '',
    input.shortDescription || '',
    input.longDescription || '',
    (input.tags || []).join(' '),
    flattenTextValues(input.customFields),
    input.linkUrl || '',
    (input.imageNames || []).join(' '),
  ].join(' ');

  const normalized = ` ${normalizeForModeration(combinedRaw)} `;
  const matches: ProhibitedMatch[] = [];
  const seenCategories = new Set<ProhibitedContentCategory>();

  (Object.keys(PROHIBITED_TERMS) as ProhibitedContentCategory[]).forEach((category) => {
    for (const term of PROHIBITED_TERMS[category]) {
      const needle = normalizeForModeration(term);
      if (!needle) continue;
      const found =
        needle.length <= 3
          ? normalized.includes(` ${needle} `)
          : normalized.includes(` ${needle} `) || normalized.includes(needle);
      if (found) {
        if (!seenCategories.has(category)) {
          seenCategories.add(category);
          matches.push({
            category,
            categoryLabel: CATEGORY_LABELS[category],
            matchedTerm: term,
          });
        }
        break;
      }
    }
  });

  if (matches.length === 0) {
    return { passed: true, matches: [], summaryReason: null };
  }

  const labels = matches.map((m) => m.categoryLabel).join(', ');
  return {
    passed: false,
    matches,
    summaryReason: `Otomatik güvenlik filtresi yasaklı içerik tespit etti: ${labels}.`,
  };
}

export function isIdentityBanned(actor: ModerationActorIdentity): {
  banned: boolean;
  record: BannedIdentityRecord | null;
} {
  const bans = readBans();
  const uid = actor.userId?.trim() || null;
  const email = normalizeModerationEmail(actor.email);
  const phone = normalizeModerationPhone(actor.phone);

  for (const record of bans) {
    if (uid && record.userIds.includes(uid)) return { banned: true, record };
    if (email && record.emails.includes(email)) return { banned: true, record };
    if (phone && record.phones.includes(phone)) return { banned: true, record };
  }
  return { banned: false, record: null };
}

export function getModerationMessagesForUser(actor: ModerationActorIdentity): ModerationProfileMessage[] {
  const all = readMessages();
  const uid = actor.userId?.trim() || null;
  const email = normalizeModerationEmail(actor.email);
  const phone = normalizeModerationPhone(actor.phone);

  return all.filter(
    (msg) =>
      (uid && msg.userId === uid) ||
      (email && msg.email === email) ||
      (phone && msg.phone === phone),
  );
}

export function evaluateAndProcessSubmission(params: {
  actor: ModerationActorIdentity;
  content: ContentScanInput;
  sourceType: 'listing' | 'market';
  sourceId?: string;
}): AutomatedModerationDecision {
  const { actor, content, sourceType, sourceId } = params;

  // 1. Önceden kalıcı olarak engellenmiş kimlik kontrolü
  const existingBan = isIdentityBanned(actor);
  if (existingBan.banned) {
    return {
      decision: 'rejected_banned',
      passed: false,
      strikeCount: existingBan.record?.strikeCount ?? 2,
      isNowBanned: true,
      matches: [],
      reason:
        'Hesabınız platform güvenlik kuralları ihlali nedeniyle kalıcı olarak engellenmiştir. Yeni ilan veya market yayını yapılamaz.',
      profileMessage: null,
    };
  }

  // 2. İçerik taraması
  const scan = scanContentForProhibitedMaterial(content);
  if (scan.passed) {
    return {
      decision: 'approved',
      passed: true,
      strikeCount: 0,
      isNowBanned: false,
      matches: [],
      reason: null,
      profileMessage: null,
    };
  }

  // 3. İhlal sayacını artır (userId + email + phone bazında)
  const keys = identityKeys(actor);
  const strikes = readStrikes();
  let currentMax = 0;
  for (const key of keys) {
    if ((strikes[key] || 0) > currentMax) {
      currentMax = strikes[key];
    }
  }
  const nextStrikeCount = currentMax + 1;
  for (const key of keys) {
    strikes[key] = nextStrikeCount;
  }
  writeStrikes(strikes);

  const isNowBanned = nextStrikeCount >= 2;
  const categories = scan.matches.map((m) => m.category);
  const categoryListText = scan.matches.map((m) => m.categoryLabel).join(', ');
  const email = normalizeModerationEmail(actor.email) || undefined;
  const phone = normalizeModerationPhone(actor.phone) || undefined;

  // 4. Tekrarında kalıcı ban (e-posta + telefon + kullanıcı ID)
  if (isNowBanned) {
    const bans = readBans();
    bans.unshift({
      userIds: actor.userId?.trim() ? [actor.userId.trim()] : [],
      emails: email ? [email] : [],
      phones: phone ? [phone] : [],
      reason: `Tekrarlanan yasaklı içerik ihlali (${categoryListText})`,
      categories,
      bannedAt: new Date().toISOString(),
      strikeCount: nextStrikeCount,
    });
    writeBans(bans);
  }

  // 5. Kullanıcının profiline bildirim mesajı oluştur
  const sourceLabel = sourceType === 'market' ? 'Market reklamınız' : 'İlanınız';
  const profileMessage: ModerationProfileMessage = {
    id: `mod-msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    userId: actor.userId?.trim() || email || phone || 'anonymous',
    email,
    phone,
    severity: isNowBanned ? 'banned' : 'warning',
    title: isNowBanned
      ? 'Hesabınız Kalıcı Olarak Engellendi'
      : `${sourceLabel} Güvenlik Filtresine Takıldı (Uyarı)`,
    body: isNowBanned
      ? `${sourceLabel} tekrar yasaklı içerik (${categoryListText}) içerdiği için yayınlanmadı. Hesabınız kalıcı olarak engellenmiştir; kayıtlı e-posta ve telefon numaranız ile yeniden giriş veya kayıt yapılamaz.`
      : `${sourceLabel} otomatik güvenlik taramasında yasaklı içerik (${categoryListText}) tespit edildiği için yayınlanmamıştır. Tekrarında hesabınız kalıcı olarak engellenecek ve e-posta/telefon bilgilerinizle erişim kapatılacaktır.`,
    categories,
    strikeCount: nextStrikeCount,
    sourceType,
    sourceId,
    createdAt: new Date().toISOString(),
    read: false,
  };

  const messages = readMessages();
  messages.unshift(profileMessage);
  writeMessages(messages);

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(MODERATION_MESSAGE_EVENT, { detail: profileMessage }));
    if (isNowBanned) {
      window.dispatchEvent(new CustomEvent(MODERATION_BAN_EVENT, { detail: profileMessage }));
    }
  }

  return {
    decision: isNowBanned ? 'rejected_banned' : 'rejected_warning',
    passed: false,
    strikeCount: nextStrikeCount,
    isNowBanned,
    matches: scan.matches,
    reason: profileMessage.body,
    profileMessage,
  };
}

/**
 * Görsel yükleme sırasında çıplaklık / müstehcenlik tespit edildiğinde ihlal kaydeder,
 * kullanıcının profiline uyarı mesajı gönderir ve tekrarında hesabı/e-postayı/telefonu kalıcı banlar.
 */
export function recordProhibitedImageViolation(params: {
  actor: ModerationActorIdentity;
  sourceType: 'listing' | 'market';
  reason?: string;
  fileName?: string;
}): AutomatedModerationDecision {
  return evaluateAndProcessSubmission({
    actor: params.actor,
    content: {
      title: 'porno',
      imageNames: params.fileName ? [params.fileName] : ['unsafe-nudity-image'],
    },
    sourceType: params.sourceType,
  });
}

/** Test yardımcı fonksiyonu: bellek içi ve localStorage moderasyon durumunu sıfırlar. */
export function resetAutomatedModerationStateForTests(): void {
  memoryStrikes = {};
  memoryBans = [];
  memoryMessages = [];
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(STORAGE_KEY_STRIKES);
      window.localStorage.removeItem(STORAGE_KEY_BANS);
      window.localStorage.removeItem(STORAGE_KEY_MESSAGES);
    } catch {
      // ignore
    }
  }
}
