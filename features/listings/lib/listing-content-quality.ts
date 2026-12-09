/**
 * Listing content quality — deterministic title/body normalization + hard blocks.
 * Extends listing-content-policy; does not rewrite meaning or invent copy.
 */

import {
  findProfanity,
  hasExcessiveCaps,
  hasSpamRepetition,
  normalizeForModeration,
  type ContentPolicyIssue,
} from '@/features/listings/lib/listing-content-policy';
import {
  applyCommonTurkishTypos,
  fixTurkishConsonantStutters,
  isMeaningfulTextCorrection,
  normalizeAcronymsAndTerms,
  normalizeTurkishTypography,
  toTurkishSentenceCase,
} from '@/features/listings/lib/turkish-text-autocorrect';

/** Protected brands / acronyms (case preserved after match). */
export const LISTING_TERM_WHITELIST = [
  'AI',
  'API',
  'SaaS',
  'B2B',
  'B2C',
  'CRM',
  'ERP',
  'IoT',
  'NFT',
  'Web3',
  'FinTech',
  'MarTech',
  'EdTech',
  'PropTech',
  'LinkedIn',
  'Instagram',
  'YouTube',
  'Shopify',
  'WordPress',
  'OpenAI',
  'ChatGPT',
  'Google',
  'Workspace',
  'Notion',
  'Slack',
  'Jira',
  'GitHub',
  'GitLab',
  'Docker',
  'Kubernetes',
  'Trello',
  'Asana',
  'Figma',
  'Canva',
  'HubSpot',
  'Salesforce',
  'PostgreSQL',
  'MySQL',
  'MongoDB',
  'Redis',
  'Python',
  'Flutter',
  'React',
  'Next.js',
  'Swift',
  'Kotlin',
  'AutoCAD',
  'Ansys',
  'SolidWorks',
  'Excel',
  'Word',
  'PowerPoint',
  'Office',
  'Klaviyo',
  'Stripe',
  'Iyzico',
  'PayTR',
  'WooCommerce',
  'Zapier',
  'Airtable',
  'Vercel',
  'Supabase',
  'Firebase',
  'iPhone',
  'iPad',
  'iOS',
  'Android',
  'KOBİ',
  'e-Ticaret',
  'E-Ticaret',
  'CTO',
  'CEO',
  'CFO',
  'COO',
  'CMO',
  'CPO',
  'ML',
  'LLM',
  'AWS',
  'GCP',
  'POS',
  'UI',
  'UX',
  'SEO',
  'SEM',
  'HR',
  'IK',
  'SQL',
  'PHP',
  'CSS',
  'HTML',
  'PMP',
  'QA',
  'KOSGEB',
  'TÜBİTAK',
  'TL',
  'USD',
  'EUR',
] as const;

const WHITELIST_LOOKUP = new Map<string, string>(
  LISTING_TERM_WHITELIST.flatMap((term) => [
    [term.toLocaleLowerCase('tr-TR'), term],
    [term.toLowerCase(), term],
  ]),
);

/**
 * Live Turkish Title Case formatter safe for controlled `onChange` inputs:
 * - Preserves trailing spaces and whitespace boundaries while typing
 * - Capitalizes the first letter of every word and lowercases the rest (tr-TR)
 * - Preserves whitelisted tech/business acronyms (AI, SaaS, ERP, B2B, KOBİ, etc.)
 *   and gracefully reverts to Title Case if the user continues typing a longer word
 */
export function formatLiveTitleCaseTr(raw: string): string {
  if (!raw) return raw;
  const parts = raw.split(/(\s+)/);
  return parts
    .map((segment, idx) => {
      if (!segment || /^\s+$/.test(segment)) return segment;
      const isCompletedWord = idx < parts.length - 1;
      const corrected = isCompletedWord
        ? applyCommonTurkishTypos(segment)
        : segment;
      return corrected
        .split('-')
        .map((part) => {
          if (!part) return part;
          const lower = part.toLocaleLowerCase('tr-TR');
          const whitelisted = WHITELIST_LOOKUP.get(lower);
          if (whitelisted) return whitelisted;
          const first = lower.charAt(0).toLocaleUpperCase('tr-TR');
          return first + lower.slice(1);
        })
        .join('-');
    })
    .join('');
}

/**
 * Live Turkish Sentence Case formatter safe for controlled `onChange` inputs:
 * - Capitalizes the very first letter (tr-TR) and the first letter after `. `, `! `, `? `, or newline
 * - Auto-fixes common Turkish spelling typos on completed words (after space/punctuation)
 * - Skips URLs and email addresses cleanly
 */
export function formatLiveSentenceCaseTr(raw: string): string {
  if (!raw) return raw;
  const trimmedStart = raw.trimStart();
  if (/^(https?:\/\/|www\.|mailto:)/i.test(trimmedStart)) return raw;

  const parts = raw.split(/(\s+)/);
  const withTyposFixed = parts
    .map((segment, idx) => {
      if (!segment || /^\s+$/.test(segment)) return segment;
      const isCompletedWord = idx < parts.length - 1;
      return isCompletedWord ? applyCommonTurkishTypos(segment) : segment;
    })
    .join('');

  return withTyposFixed.replace(/(^|[.!?]\s+|\n\s*)([a-zçğıöşü])/gu, (_, prefix: string, ch: string) => {
    return prefix + ch.toLocaleUpperCase('tr-TR');
  });
}

/** Small words kept lowercase in title case (unless first word). */
const TITLE_SMALL_WORDS = new Set([
  've',
  'veya',
  'ile',
  'için',
  'de',
  'da',
  'ki',
  'mi',
  'mı',
  'mu',
  'mü',
  'bir',
]);

const KEYBOARD_SEQUENCES = [
  'qwerty',
  'qwert',
  'wert',
  'erty',
  'rtyu',
  'tyui',
  'yuio',
  'uiop',
  'poiu',
  'ytre',
  'rewq',
  'asdfgh',
  'asdfg',
  'asdf',
  'sdfg',
  'dfgh',
  'fghj',
  'ghjk',
  'hjkl',
  'lkjh',
  'kjhg',
  'jhgf',
  'hgfd',
  'gfds',
  'fdsa',
  'zxcvbn',
  'zxcvb',
  'zxcv',
  'xcvb',
  'cvbn',
  'vbnm',
  'mnbv',
  'nbvc',
  'bvcx',
  'vcxz',
  'qazw',
  'wsxe',
  'edcr',
  'rfvt',
  'qwertyuiop',
  'asdfghjkl',
  'asdasd',
  'sadsad',
  'dsadsa',
  'fghfgh',
  'dfgdfg',
  'qweqwe',
  'rtyrty',
  'zxcvzx',
  'xcvxcv',
  'jkljkl',
];

const SHORT_ACRONYM_WHITELIST = new Set([
  'ai', 'api', 'saas', 'b2b', 'b2c', 'c2c', 'd2c', 'p2p', 'o2o', 'g2b', 'b2g',
  'crm', 'erp', 'iot', 'nft', 'web3', 'defi', 'mvp', 'mrr', 'arr', 'gmv',
  'kobi', 'kdv', 'otv', 'sgk', 'vkn', 'tckn', 'kvkk', 'bddk', 'spk', 'epdk',
  'btk', 'tse', 'iso', 'gmp', 'haccp', 'fda', 'kosgeb', 'tubitak', 'horeca',
  'cnc', 'ges', 'ems', 'pos', 'pdf', 'url', 'sms', 'sql', 'php', 'css', 'html',
  'http', 'https', 'grpc', 'mqtt', 'hdmi', 'rfid', 'fmcg', 'hvac', 'ctrl',
  'sync', 'mtbf', 'aws', 'gcp', 'ui', 'ux', 'seo', 'sem', 'hr', 'ik', 'qa',
  'pmp', 'tl', 'usd', 'eur', 'avm', 'stk', 'isg', 'kps', 'arge', 'cto', 'ceo',
  'cfo', 'coo', 'cmo', 'cpo', 'nda', 'roi', 'kpi', 'sdk', 'vr', 'ar', 'xr',
  'led', 'lcd', 'suv', 'lpg', 'lng', 'iban', 'swift', 'qr', 'nfc', 'gps',
  'gis', 'cad', 'cam', 'bim', 'oem', 'odm', 'diy', 'llm', 'nlp', 'ml', 'ios',
  'fintech', 'martech', 'edtech', 'proptech', 'agritech', 'medtech', 'biotech',
  'cleantech', 'insurtech', 'legaltech', 'foodtech', 'healthtech', 'deeptech',
  'govtech', 'regtech', 'logitech', 'cybertech', 'devops', 'mlops', 'nocode',
  'lowcode', 'wordpress', 'shopify', 'linkedin', 'instagram', 'youtube',
  'openai', 'chatgpt', 'whatsapp', 'blockchain', 'smartwatch', 'smartphone',
  'lightweight', 'matchmaking', 'fullstack', 'crowdfunding',
  'smmm', 'ymm', 'spl', 'segem', 'ccna', 'ccnp', 'cissp', 'cisa', 'cism', 'ceh',
  'cfa', 'cpa', 'acca', 'ifrs', 'tfrs', 'wfm', 'itil', 'togaf', 'myk', 'src',
  'adr', 'brc', 'plc', 'scada', 'knx', 'sap', 'abap', 'spss', 'dgs', 'ales',
  'yds', 'kpss', 'meb', 'osym', 'iskur', 'ohsas', 'gdpr', 'siem', 'vpn', 'dns',
  'tcp', 'udp', 'bgp', 'ospf', 'vlan', 'sdn', 'tdd', 'bdd', 'ddd', 'cqrs',
  'orm', 'jwt', 'saml', 'ldap', 'rbac', 'wcag', 'pwa', 'spa', 'ssr', 'ssg',
  'cdn', 'waf', 'ddos', 'mttr', 'sla', 'slo', 'nps', 'csat', 'fcr', 'aht',
  'ivr', 'pbx', 'voip', 'acd', 'cti', 'bpo', 'rpa', 'ocr', 'rag', 'mcp',
  'gpu', 'fpga', 'pcb', 'smt', 'emc', 'esd', 'fmea', 'ppap', 'apqp', 'spc',
  'msa', 'tpm', 'oee', 'jit', 'mrp', 'wms', 'tms', 'fcl', 'lcl', 'cif',
  'fob', 'exw', 'ddp', 'gtip', 'atr', 'aeo', 'yys',
]);

/** Valid 4-consonant clusters that occur in Turkish loanwords and tech compounds. */
const ALLOWED_FOUR_CONSONANT_CLUSTERS = [
  'kstr', 'nstr', 'nskr', 'kspl', 'ckch', 'rdpr', 'ltht', 'rtph', 'tchm',
  'ghtw', 'llst', 'ngth', 'ndst', 'rkpl', 'rtpl', 'stpl', 'ntpl', 'lkpl',
  'rktr', 'lktr', 'ngtr', 'sttr', 'nttr', 'rstr', 'lstr', 'mphr', 'schr',
  'ltst', 'rtst', 'ntst', 'rkst', 'lkst', 'rtsk', 'ltsk', 'ntsk', 'rçst',
  'rksp',
];

function foldForGibberishCheck(word: string): string {
  return word
    .toLocaleLowerCase('tr-TR')
    .replace(/ı/g, 'i')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c');
}

function isGibberishToken(rawToken: string): boolean {
  // Strip surrounding punctuation & Turkish apostrophe suffixes (e.g. "Moda'da" -> "Moda")
  const cleaned = rawToken
    .replace(/^[^a-zA-ZçğıöşüÇĞİÖŞÜ0-9]+|[^a-zA-ZçğıöşüÇĞİÖŞÜ0-9]+$/g, '')
    .split(/['’]/)[0]
    ?.trim();

  if (!cleaned || cleaned.length < 3) return false;
  // Skip pure numbers or alphanumeric brand/product codes like "Rota360", "Web3", "B2B", "500.000"
  if (/\d/.test(cleaned)) return false;
  // Skip URLs/emails
  if (/^(https?|www\.|mailto:)/i.test(rawToken) || rawToken.includes('@') || rawToken.includes('.com')) {
    return false;
  }

  const lowerTr = cleaned.toLocaleLowerCase('tr-TR');
  const folded = foldForGibberishCheck(cleaned);
  if (
    lowerTr === 'belirtilmedi' ||
    WHITELIST_LOOKUP.has(lowerTr) ||
    WHITELIST_LOOKUP.has(cleaned.toLowerCase()) ||
    SHORT_ACRONYM_WHITELIST.has(folded)
  ) {
    return false;
  }

  // 1. Known keyboard-row mash substrings ("asdf", "zxcv", "sadsad", "qweqwe", etc.)
  if (KEYBOARD_SEQUENCES.some((seq) => folded.includes(seq))) {
    return true;
  }

  // 2. Repeated character smash inside a word (4+ identical letters like "aaaa", "keeeeefe")
  if (/(.)\1{3,}/u.test(lowerTr)) {
    return true;
  }

  // Allow legitimate 2-6 letter ALL-CAPS acronyms (e.g. SMMM, SPK, SPL, YMM, TFRS, IFRS, HVAC, WFM, MYK, SRC)
  // after ruling out keyboard sequences (ASDF, ZXCV) and 4+ repeated characters (AAAA).
  if (/^[A-ZÇĞİÖŞÜ]{2,6}$/u.test(cleaned)) {
    return false;
  }

  // 3. Repeated 2-char or 3-char nonsense mash (e.g. "asdasdasd", "dfdfdf", "jkjkjk")
  if (/([a-zçğıöşü]{2})\1{2,}/u.test(lowerTr) || /([a-zçğıöşü]{3})\1{2,}/u.test(lowerTr)) {
    return true;
  }

  // 4. Hard obstruent 3-consonant cluster (no sonorant/sibilant r,l,n,m,s,ş,t,h,y):
  //    catches "Efdfa" (fdf), "Kefeczcvmiz" (czc), "dfg", "xcv", "kfj", "bvc", etc.
  if (/[bcçdfgğjkpqvwxz]{3,}/u.test(lowerTr)) {
    return true;
  }

  // 5. General consonant-cluster check (vowels = a,e,ı,i,o,ö,u,ü; treat y as semi-vowel only in 4-cluster tolerance)
  const consonantRuns = lowerTr.match(/[^aeıioöuü]+/gu) ?? [];
  for (const run of consonantRuns) {
    // 5+ consecutive consonants never occur in valid Turkish or business English words (e.g. "czcvm")
    if (run.length >= 5) {
      return true;
    }
    if (run.length === 4) {
      const foldedRun = foldForGibberishCheck(run);
      // Allow semi-vowel 'y' inside English/Turkish compounds (e.g. "hydr", "crypt") or whitelisted loanword clusters
      if (!foldedRun.includes('y') && !ALLOWED_FOUR_CONSONANT_CLUSTERS.includes(foldedRun)) {
        return true;
      }
    }
  }

  // 6. Vowel-less 4+ letter non-whitelisted words (e.g. "kldj", "trplk", "sdfg")
  const vowelCount = (lowerTr.match(/[aeıioöuüy]/gu) ?? []).length;
  if (lowerTr.length >= 4 && vowelCount === 0) {
    return true;
  }

  // 7. Extremely low vowel ratio in 7+ letter words (< 18% vowels)
  if (lowerTr.length >= 7 && vowelCount / lowerTr.length < 0.18) {
    return true;
  }

  return false;
}

/**
 * Returns unique gibberish / keyboard-smash words detected in free text.
 * Example: "Modada Bulunan Kefeczcvmiz Efdfa" -> ["Kefeczcvmiz", "Efdfa"]
 */
export function detectGibberishWords(text: string): string[] {
  const trimmed = text.trim();
  if (!trimmed || trimmed === 'Belirtilmedi') return [];

  const found: string[] = [];
  const seen = new Set<string>();
  const tokens = trimmed.split(/[\s/,;()]+/).filter(Boolean);

  for (const token of tokens) {
    // Handle hyphenated words part by part (e.g. "E-Ticaret", "Ar-Ge")
    const subTokens = token.includes('-') ? token.split('-') : [token];
    for (const part of subTokens) {
      if (isGibberishToken(part)) {
        const cleanDisplay = part.replace(/^[^a-zA-ZçğıöşüÇĞİÖŞÜ0-9]+|[^a-zA-ZçğıöşüÇĞİÖŞÜ0-9]+$/g, '');
        const key = cleanDisplay.toLocaleLowerCase('tr-TR');
        if (cleanDisplay && !seen.has(key)) {
          seen.add(key);
          found.push(cleanDisplay);
        }
      }
    }
  }

  return found;
}

const NON_PROSE_FIELD_KEY_RE =
  /(url|website|email|mail|phone|tel|link|year|date|count|size|amount|price|budget|rent|revenue|mrr|arr|gmv|valuation|equity|share|rate|margin|fee|salary|percent|pct|period|duration|users|customers|branches|area|meter|sqm|age|tax|vkn|tckn|iban|zip|postal|code|number|certificates?|certifications?|educationField|educationLevel|tools|skills|languages|desiredRole|primarySector|preferredCity|preferredDistrict|residenceCity|residenceDistrict|workType|workplacePreference|experienceLevel|availability)$/i;

const NUMERIC_METRIC_VALUE_RE =
  /^[%₺$€+\-.,/\s\d]+(?:tl|usd|eur|bin|milyon|milyar|ay|yıl|yil|kişi|kisi|şube|sube|m2|m²|%)?$/i;

export function isNonProseFieldKey(fieldKey?: string | null): boolean {
  if (!fieldKey) return false;
  return NON_PROSE_FIELD_KEY_RE.test(fieldKey.trim());
}

/**
 * Inline & validation helper: returns a clear Turkish error message if the
 * manually entered text contains gibberish, keyboard-smash, or meaningless content.
 * Skips numeric / structured / contact fields (e.g. foundedYear "2026", valuation, phone, URL).
 */
export function getMeaninglessTextError(
  text: string,
  options?: { fieldKey?: string; allowNumeric?: boolean },
): string | null {
  const trimmed = text.trim();
  if (!trimmed || trimmed === 'Belirtilmedi') return null;

  if (options?.fieldKey && isNonProseFieldKey(options.fieldKey)) {
    return null;
  }

  if (options?.allowNumeric && NUMERIC_METRIC_VALUE_RE.test(trimmed)) {
    return null;
  }

  const gibberish = detectGibberishWords(trimmed);
  if (gibberish.length > 0) {
    const sample = gibberish
      .slice(0, 3)
      .map((w) => `"${w}"`)
      .join(', ');
    return `Anlamsız veya hatalı yazılmış kelime tespit edildi (${sample}). Lütfen anlaşılır Türkçe metin girin.`;
  }

  if (isMeaninglessContent(trimmed)) {
    return 'Metin anlamlı ve anlaşılır bir içerik içermelidir. Lütfen düzeltin.';
  }

  return null;
}

const MEANINGLESS_WORDS = new Set([
  'deneme',
  'test',
  'abc',
  'abcd',
  'yok',
  'xxx',
  'aaaa',
  'bbbb',
]);

const EMOJI_RE =
  /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE00}-\u{FE0F}\u{200D}\u{20E3}]/gu;

/** Category hint keywords for soft mismatch warnings (slug → tokens). */
const CATEGORY_HINTS: Record<string, string[]> = {
  franchise: ['franchise', 'bayilik', 'bayi', 'franchising'],
  'bayilik-al': ['franchise', 'bayilik', 'bayi', 'franchising'],
  'dijital-ai': ['ai', 'saas', 'yazılım', 'dijital', 'software', 'api', 'uygulama'],
  'ise-al': ['iş ilanı', 'işe alım', 'geliştirici', 'developer', 'çalışan arıyor', 'işçi'],
  'is-bul': ['iş arıyorum', 'cv', 'özgeçmiş', 'kariyer'],
  'yatirim-bul': ['yatırım', 'yatırımcı', 'girişim', 'fon'],
  'yatirim-ariyorum': ['yatırım', 'yatırımcı', 'girişim', 'fon'],
  'ortak-bul': ['ortak', 'ortaklık', 'kurucu'],
};

export type ListingQualityField = 'title' | 'shortDescription' | 'longDescription';

export interface ListingQualitySuggestion {
  field: ListingQualityField;
  original: string;
  suggested: string;
  message: string;
}

export interface ListingQualityResult {
  normalized: {
    title: string;
    shortDescription: string;
    longDescription: string;
  };
  suggestions: ListingQualitySuggestion[];
  /** Hard blocks — must stop publish. */
  blocks: ContentPolicyIssue[];
  /** Soft warnings — do not block. */
  warnings: ContentPolicyIssue[];
  ok: boolean;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function stripEmojis(input: string): string {
  return input.replace(EMOJI_RE, '').replace(/\s{2,}/g, ' ').trim();
}

/** Collapse !!! ??? ... and spaced punctuation. */
export function normalizePunctuation(input: string): string {
  return input
    .replace(/!(?:\s*!)+/g, '!')
    .replace(/\?(?:\s*\?)+/g, '?')
    .replace(/!{2,}/g, '!')
    .replace(/\?{2,}/g, '?')
    .replace(/\.{4,}/g, '...')
    .replace(/\.{2}(?!\.)/g, '.')
    .replace(/,{2,}/g, ',')
    .replace(/\s+([,.;:!?])/g, '$1')
    .replace(/(?<!\d)([,.;:!?])(?!\s|$)|([;:!?])(?!\s|$)|([,.]\B)(?!\s|$)|(\.(?!\d|\s|$))|(,(?!\d|\s|$))/gu, (match) => `${match} `)
    .replace(/\s{2,}/g, ' ')
    .trim();
}

/** Collapse elongated letters: fiiiiirsat → firsat (keep ≤2 repeats). */
export function collapseElongatedLetters(input: string): string {
  return input.replace(/(\p{L})\1{2,}/gu, '$1$1');
}

function titleCaseWord(word: string, index: number): string {
  if (!word) return word;

  // Preserve ve and slash tokens mixed with letters: "fintech&ai" already split
  const parts = word.split(/([/&+-])/);
  return parts
    .map((part) => {
      if (!part || /^[/&+-]$/.test(part)) return part;
      const lower = part.toLocaleLowerCase('tr-TR');
      const known = WHITELIST_LOOKUP.get(lower);
      if (known) return known;

      if (index > 0 && TITLE_SMALL_WORDS.has(lower)) {
        return lower;
      }

      return lower.charAt(0).toLocaleUpperCase('tr-TR') + lower.slice(1);
    })
    .join('');
}

/**
 * Turkish title case with whitelist + small-word handling.
 * "AI VE SAAS YATIRIM FIRSATI" → "AI ve SaaS Yatırım Fırsatı"
 */
export function normalizeListingTitleCase(input: string): string {
  const trimmed = input.trim().replace(/\s+/g, ' ');
  if (!trimmed) return trimmed;

  return trimmed
    .split(' ')
    .filter(Boolean)
    .map((word, index) => titleCaseWord(word, index))
    .join(' ');
}

/** Titles: no trailing . ! … ; keep single trailing ? for questions. */
export function stripTitleTrailingPunctuation(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return trimmed;
  if (/\?\s*$/.test(trimmed)) {
    return trimmed.replace(/[!.,;:\s]+$/g, '').replace(/\?+\s*$/g, '?').trim();
  }
  return trimmed.replace(/[.!…,;:\s]+$/g, '').trim();
}

export function normalizeListingTitle(input: string): string {
  if (!input.trim()) return '';
  let next = stripEmojis(input);
  // Collapse bangs before typography inserts spaces between them
  next = next.replace(/!{2,}/g, '!').replace(/\?{2,}/g, '?');
  next = normalizeTurkishTypography(next);
  next = collapseElongatedLetters(next);
  next = fixTurkishConsonantStutters(next);
  next = applyCommonTurkishTypos(next);
  next = normalizeAcronymsAndTerms(next);
  next = normalizeListingTitleCase(next);
  next = normalizePunctuation(next);
  next = stripTitleTrailingPunctuation(next);
  next = next.replace(/\s+/g, ' ').trim();
  return next;
}

/**
 * Light clause break when missing punctuation between clauses.
 * Does not invent meaning — only inserts ". " before a likely new sentence.
 */
export function insertMissingSentenceBreaks(input: string): string {
  let next = input;
  // "...iyoruz yatırımımızı" → "...iyoruz. Yatırımımızı"
  next = next.replace(
    /(\p{L}{3,}(?:yoruz|iyoruz|ıyoruz|üyoruz|mekteyiz|maktayız|yoruz))\s+(\p{Ll})/gu,
    (_, end: string, letter: string) =>
      `${end}. ${letter.toLocaleUpperCase('tr-TR')}`,
  );
  // istanbulda → leave to typo map; ensure sentence start cap
  return next;
}

export function normalizeListingDescription(input: string): string {
  if (!input.trim()) return '';
  let next = normalizeTurkishTypography(input);
  next = normalizePunctuation(next);
  next = collapseElongatedLetters(next);
  next = fixTurkishConsonantStutters(next);
  next = applyCommonTurkishTypos(next);
  next = normalizeAcronymsAndTerms(next);
  next = insertMissingSentenceBreaks(next);
  next = toTurkishSentenceCase(next);
  next = normalizeAcronymsAndTerms(next);
  // Ensure ends with sentence punctuation if it has letters
  if (/\p{L}/u.test(next) && !/[.!?…]"?$/.test(next)) {
    next = `${next}.`;
  }
  return next.trim();
}

export function isMeaninglessContent(text: string): boolean {
  const trimmed = text.trim();
  if (!trimmed) return false;

  const noSpace = trimmed.replace(/\s+/g, '');
  if (WHITELIST_LOOKUP.has(noSpace.toLocaleLowerCase('tr-TR'))) return false;
  if (LISTING_TERM_WHITELIST.some((t) => t.toLocaleLowerCase('tr-TR') === noSpace.toLocaleLowerCase('tr-TR'))) {
    return false;
  }

  const moderated = normalizeForModeration(trimmed);
  if (!moderated) {
    // only symbols / emoji
    return true;
  }

  if (MEANINGLESS_WORDS.has(moderated) || KEYBOARD_SEQUENCES.some((k) => moderated.includes(k))) {
    return true;
  }

  if (detectGibberishWords(trimmed).length > 0) {
    return true;
  }

  // Only digits
  if (/^\d+$/.test(noSpace)) return true;
  // Only same letter
  if (/^(\p{L})\1{4,}$/u.test(noSpace)) return true;
  // Only punctuation/symbols
  if (!/\p{L}|\p{N}/u.test(trimmed)) return true;

  const words = moderated.split(/\s+/).filter(Boolean);
  const letters = moderated.replace(/[^a-z0-9ğüşıöç]/gi, '');

  // Very short nonsense (but allow AI, B2B etc. via whitelist above)
  if (letters.length > 0 && letters.length <= 3 && !WHITELIST_LOOKUP.has(letters)) {
    if (!/[aeıioöuü]/i.test(letters)) return true;
  }

  if (letters.length < 6) return false;

  const unique = new Set(letters.split(''));
  const uniqueRatio = unique.size / letters.length;

  // Real Turkish prose repeats letters — unique/length falls naturally as text grows.
  // Only treat low diversity as nonsense on short blobs, or extreme collapse on long ones.
  if (words.length <= 2 && letters.length < 40 && uniqueRatio < 0.28) {
    return true;
  }
  if (letters.length < 24 && uniqueRatio < 0.28) {
    return true;
  }
  // e.g. "aaaaaaaaaaaaaaaaaaaa" / "abababababab"
  if (unique.size <= 3 && letters.length >= 12) {
    return true;
  }

  return false;
}

export function hasTitleEmojis(text: string): boolean {
  return EMOJI_RE.test(text);
}

export function hasExcessiveEmojis(text: string): boolean {
  const matches = text.match(EMOJI_RE);
  return (matches?.length ?? 0) >= 5;
}

export function detectCategoryMismatch(
  categorySlug: string | null | undefined,
  title: string,
): ContentPolicyIssue | null {
  if (!categorySlug || !title.trim()) return null;
  const hints = CATEGORY_HINTS[categorySlug];
  if (!hints?.length) return null;

  const hay = normalizeForModeration(title);
  const ownHit = hints.some((h) => hay.includes(normalizeForModeration(h)));
  if (ownHit) return null;

  // Soft warn only when title strongly matches a *different* category family
  for (const [slug, tokens] of Object.entries(CATEGORY_HINTS)) {
    if (slug === categorySlug) continue;
    const hit = tokens.some((t) => hay.includes(normalizeForModeration(t)));
    if (hit) {
      return {
        code: 'category_mismatch',
        severity: 'suspicious',
        field: 'title',
        message:
          'Seçtiğiniz kategori ile ilan başlığınız arasında uyumsuzluk olabilir. Lütfen kategori seçiminizi kontrol edin.',
      };
    }
  }
  return null;
}

function pushBlock(
  issues: ContentPolicyIssue[],
  issue: ContentPolicyIssue,
) {
  issues.push(issue);
}

/**
 * Critical quality checks after optional normalization.
 * Profanity message never echoes the matched term.
 */
export function validateListingQualityHard(input: {
  title?: string;
  shortDescription?: string;
  longDescription?: string;
}): ContentPolicyIssue[] {
  const issues: ContentPolicyIssue[] = [];
  const fields: Array<{ key: ListingQualityField; value: string }> = [
    { key: 'title', value: input.title ?? '' },
    { key: 'shortDescription', value: input.shortDescription ?? '' },
    { key: 'longDescription', value: input.longDescription ?? '' },
  ];

  for (const { key, value } of fields) {
    if (!value.trim()) continue;

    if (findProfanity(value)) {
      pushBlock(issues, {
        code: 'profanity',
        severity: 'block',
        field: key,
        message:
          'İlanınızda uygun olmayan bir ifade bulundu. Lütfen metninizi düzenleyerek tekrar deneyin.',
      });
    }

    const gibberishWords = detectGibberishWords(value);
    if (gibberishWords.length > 0) {
      const sample = gibberishWords
        .slice(0, 3)
        .map((w) => `"${w}"`)
        .join(', ');
      pushBlock(issues, {
        code: 'meaningless',
        severity: 'block',
        field: key,
        message: `Anlamsız veya hatalı yazılmış kelime tespit edildi (${sample}). Lütfen anlaşılır Türkçe metin girin.`,
      });
    } else if (isMeaninglessContent(value)) {
      pushBlock(issues, {
        code: 'meaningless',
        severity: 'block',
        field: key,
        message:
          key === 'title'
            ? 'İlan başlığı anlamlı bir içerik içermelidir.'
            : 'İlan açıklaması anlamlı bir içerik içermelidir.',
      });
    }

    if (hasSpamRepetition(value) || hasExcessiveCaps(value)) {
      pushBlock(issues, {
        code: 'spam_repeat',
        severity: 'block',
        field: key,
        message:
          'Metinde aşırı tekrar veya spam görünümü tespit edildi. Lütfen düzenleyin.',
      });
    }

    if (key === 'title' && hasTitleEmojis(value)) {
      // Soft: titles get emoji stripped on normalize; if still present after normalize, block
      pushBlock(issues, {
        code: 'title_emoji',
        severity: 'block',
        field: 'title',
        message: 'Başlıkta emoji kullanılamaz.',
      });
    }

    if (key !== 'title' && hasExcessiveEmojis(value)) {
      pushBlock(issues, {
        code: 'spam_repeat',
        severity: 'block',
        field: key,
        message: 'Açıklamada aşırı emoji kullanımı profesyonel görünümü bozar. Lütfen azaltın.',
      });
    }
  }

  return issues;
}

export function buildListingQualitySuggestions(input: {
  title?: string;
  shortDescription?: string;
  longDescription?: string;
}): ListingQualitySuggestion[] {
  const suggestions: ListingQualitySuggestion[] = [];

  const title = input.title ?? '';
  if (title.trim()) {
    const suggested = normalizeListingTitle(title);
    if (isMeaningfulTextCorrection(title, suggested)) {
      suggestions.push({
        field: 'title',
        original: title,
        suggested,
        message: 'İlan başlığınızı daha okunabilir hale getirdik.',
      });
    }
  }

  for (const field of ['shortDescription', 'longDescription'] as const) {
    const value = input[field] ?? '';
    if (!value.trim()) continue;
    const suggested = normalizeListingDescription(value);
    if (isMeaningfulTextCorrection(value, suggested)) {
      suggestions.push({
        field,
        original: value,
        suggested,
        message: 'Metniniz bazı yazım kurallarına göre düzenlendi.',
      });
    }
  }

  return suggestions;
}

export function evaluateListingContentQuality(input: {
  title?: string;
  shortDescription?: string;
  longDescription?: string;
  categorySlug?: string | null;
  /** When true, validate against normalized copies (publish path). */
  applyNormalization?: boolean;
}): ListingQualityResult {
  const rawTitle = input.title ?? '';
  const rawShort = input.shortDescription ?? '';
  const rawLong = input.longDescription ?? '';

  const normalized = {
    title: rawTitle.trim() ? normalizeListingTitle(rawTitle) : '',
    shortDescription: rawShort.trim() ? normalizeListingDescription(rawShort) : '',
    longDescription: rawLong.trim() ? normalizeListingDescription(rawLong) : '',
  };

  const suggestions = buildListingQualitySuggestions({
    title: rawTitle,
    shortDescription: rawShort,
    longDescription: rawLong,
  });

  const checkAgainst = input.applyNormalization
    ? normalized
    : {
        title: rawTitle,
        shortDescription: rawShort,
        longDescription: rawLong,
      };

  // For hard checks at publish: use normalized so emoji titles pass after strip
  const blocks = validateListingQualityHard(
    input.applyNormalization
      ? normalized
      : {
          // Still block raw profanity/meaningless even before normalize
          title: rawTitle,
          shortDescription: rawShort,
          longDescription: rawLong,
        },
  );

  // If not applying normalization yet, title emojis become suggestion not block
  const filteredBlocks = input.applyNormalization
    ? blocks
    : blocks.filter((b) => b.code !== 'title_emoji' && b.code !== 'title_case');

  // Re-check spam on normalized when applying
  const publishBlocks = input.applyNormalization
    ? validateListingQualityHard(normalized)
    : filteredBlocks;

  const warnings: ContentPolicyIssue[] = [];
  const mismatch = detectCategoryMismatch(input.categorySlug, checkAgainst.title || rawTitle);
  if (mismatch) warnings.push(mismatch);

  if (!input.applyNormalization && hasExcessiveEmojis(rawLong || rawShort)) {
    warnings.push({
      code: 'spam_repeat',
      severity: 'suspicious',
      field: 'longDescription',
      message: 'Açıklamada çok fazla emoji var; azaltmanızı öneririz.',
    });
  }

  const finalBlocks = input.applyNormalization ? publishBlocks : filteredBlocks;

  return {
    normalized,
    suggestions,
    blocks: finalBlocks,
    warnings,
    ok: finalBlocks.length === 0,
  };
}

/** Convenience aliases matching the product brief. */
export const normalizeTitle = normalizeListingTitle;
export const normalizeDescription = normalizeListingDescription;
export const validateMeaninglessContent = isMeaninglessContent;
export const validateProfanity = (text: string) => Boolean(findProfanity(text));
export const validateSpam = (text: string) =>
  hasSpamRepetition(text) || hasExcessiveCaps(text) || hasExcessiveEmojis(text);
export const validateListingContent = evaluateListingContentQuality;
