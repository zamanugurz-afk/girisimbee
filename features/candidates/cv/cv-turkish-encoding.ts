/**
 * Universal Turkish Character Encoding ve Mojibake Repair Engine
 *
 * Handles:
 * 1. UTF-8 Mojibake (e.g. "MÃ¼ÅŸteri" -> "Müşteri", "YÃ¶netim" -> "Yönetim")
 * 2. Windows-1254 vs Latin-1 misdecoding (e.g. "Müþteri" -> "Müşteri", "Çalıþan" -> "Çalışan", "Öðrenci" -> "Öğrenci", "Ýstanbul" -> "İstanbul")
 * 3. Single-byte CP1254 / ISO-8859-9 binary stream decoding
 * 4. PDF ligatures (fi, fl, ff, ffi, ffl)
 * 5. DOCX / XML numeric and named HTML entities (&#351;, &#287;, &#305;, &#x015f;, etc.)
 * 6. Non-breaking spaces, zero-width chars, and box-drawing artifacts (│, ┌, etc.)
 */

/**
 * Windows-1254 single-byte to Unicode character mapping for Turkish specific bytes:
 */
export const CP1254_BYTE_MAP: Record<number, string> = {
  0x80: '€',
  0x82: '‚',
  0x83: 'ƒ',
  0x84: '„',
  0x85: '…',
  0x86: '†',
  0x87: '‡',
  0x88: 'ˆ',
  0x89: '‰',
  0x8a: 'Š',
  0x8b: '‹',
  0x8c: 'Œ',
  0x91: '‘',
  0x92: '’',
  0x93: '“',
  0x94: '”',
  0x95: '•',
  0x96: '–',
  0x97: '—',
  0x98: '˜',
  0x99: '™',
  0x9a: 'š',
  0x9b: '›',
  0x9c: 'œ',
  0x9f: 'Ÿ',
  0xa0: ' ',
  0xc0: 'À',
  0xc1: 'Á',
  0xc2: 'Â',
  0xc3: 'Ã',
  0xc4: 'Ä',
  0xc5: 'Å',
  0xc6: 'Æ',
  0xc7: 'Ç',
  0xc8: 'È',
  0xc9: 'É',
  0xca: 'Ê',
  0xcb: 'Ë',
  0xcc: 'Ì',
  0xcd: 'Í',
  0xce: 'Î',
  0xcf: 'Ï',
  0xd0: 'Ğ', // CP1254 Turkish
  0xd1: 'Ñ',
  0xd2: 'Ò',
  0xd3: 'Ó',
  0xd4: 'Ô',
  0xd5: 'Õ',
  0xd6: 'Ö',
  0xd7: '×',
  0xd8: 'Ø',
  0xd9: 'Ù',
  0xda: 'Ú',
  0xdb: 'Û',
  0xdc: 'Ü',
  0xdd: 'İ', // CP1254 Turkish
  0xde: 'Ş', // CP1254 Turkish
  0xdf: 'ß',
  0xe0: 'à',
  0xe1: 'á',
  0xe2: 'â',
  0xe3: 'ã',
  0xe4: 'ä',
  0xe5: 'å',
  0xe6: 'æ',
  0xe7: 'ç',
  0xe8: 'è',
  0xe9: 'é',
  0xea: 'ê',
  0xeb: 'ë',
  0xec: 'ì',
  0xed: 'í',
  0xee: 'î',
  0xef: 'ï',
  0xf0: 'ğ', // CP1254 Turkish
  0xf1: 'ñ',
  0xf2: 'ò',
  0xf3: 'ó',
  0xf4: 'ô',
  0xf5: 'õ',
  0xf6: 'ö',
  0xf7: '÷',
  0xf8: 'ø',
  0xf9: 'ù',
  0xfa: 'ú',
  0xfb: 'û',
  0xfc: 'ü',
  0xfd: 'ı', // CP1254 Turkish
  0xfe: 'ş', // CP1254 Turkish
  0xff: 'ÿ',
};

/**
 * Decodes a single byte according to CP1254 / ISO-8859-9 (Turkish).
 */
export function decodeCp1254Byte(byte: number): string {
  if (byte < 0x80) {
    return String.fromCharCode(byte);
  }
  return CP1254_BYTE_MAP[byte] ?? String.fromCharCode(byte);
}

/**
 * Decodes a buffer attempting UTF-8 first. If invalid UTF-8 bytes are found (e.g. \uFFFD replacement characters),
 * decodes as CP1254 / ISO-8859-9.
 */
export function decodeCp1254OrUtf8(buffer: Buffer): string {
  if (!buffer || buffer.length === 0) return '';

  try {
    const utf8 = buffer.toString('utf8');
    // If UTF-8 contains no replacement character (\uFFFD), check if it looks valid
    if (!utf8.includes('\uFFFD')) {
      return repairTurkishEncodingAndMojibake(utf8);
    }
  } catch {
    // UTF-8 failed
  }

  // Fallback to CP1254 byte-by-byte decode
  let decoded = '';
  for (let i = 0; i < buffer.length; i++) {
    decoded += decodeCp1254Byte(buffer[i]!);
  }

  return repairTurkishEncodingAndMojibake(decoded);
}

/**
 * Common double-encoded UTF-8 sequences in Turkish texts.
 */
const MOJIBAKE_MAP: Array<[RegExp, string]> = [
  // Turkish lowercase
  [/Ã§/g, 'ç'],
  [/ÄŸ/g, 'ğ'],
  [/Ä±/g, 'ı'],
  [/Ã¶/g, 'ö'],
  [/ÅŸ/g, 'ş'],
  [/Ã¼/g, 'ü'],

  // Turkish uppercase
  [/Ã‡/g, 'Ç'],
  [/Äž/g, 'Ğ'],
  [/Ä°/g, 'İ'],
  [/Ã–/g, 'Ö'],
  [/Åž/g, 'Ş'],
  [/Ãœ/g, 'Ü'],

  // Circumflex letters
  [/Ã¢/g, 'â'],
  [/Ã®/g, 'î'],
  [/Ã»/g, 'û'],
  [/Ã‚/g, 'Â'],
  [/ÃŽ/g, 'Î'],
  [/Ã›/g, 'Û'],

  // Punctuation ve Quotes
  [/â€™/g, "'"],
  [/â€˜/g, "'"],
  [/â€œ/g, '"'],
  [/â€ /g, '"'],
  [/â€\x9d/g, '"'],
  [/â€\x9c/g, '"'],
  [/â€“/g, '–'],
  [/â€”/g, '—'],
  [/â€¦/g, '…'],
  [/â€¢/g, '•'],
  [/â€/g, ''],
  [/Â\xa0/g, ' '],
  [/Â /g, ' '],
  [/Â/g, ''],
];

/**
 * Windows-1254 misdecoded as ISO-8859-1 (Latin-1) mappings:
 * When Turkish Windows-1254 text is read as Latin-1:
 * - 0xFE ('ş') -> 'þ' (thorn)
 * - 0xDE ('Ş') -> 'Þ' (capital thorn)
 * - 0xF0 ('ğ') -> 'ð' (eth)
 * - 0xD0 ('Ğ') -> 'Ð' (capital eth)
 * - 0xFD ('ı') -> 'ý' (y acute)
 * - 0xDD ('İ') -> 'Ý' (capital Y acute)
 */
const LATIN1_MISMATCH_MAP: Array<[RegExp, string]> = [
  [/þ/g, 'ş'],
  [/Þ/g, 'Ş'],
  [/ð/g, 'ğ'],
  [/Ð/g, 'Ğ'],
  [/ý/g, 'ı'],
  [/Ý/g, 'İ'],
];

/**
 * Intelligent Turkish root, stem and phrase repair table.
 * Repairs words where unmapped font glyphs, kern gaps, or dropped Turkish letters occurred.
 */
const TURKISH_BROKEN_WORD_PATTERNS: Array<[RegExp, string]> = [
  // 1. Sales / Satış combinations
  [/(?<=^|[^\p{L}\p{N}])[sS]aha[\s\uFFFD\?]*[sS]at[ıi]?[\s\uFFFD\?]*[yY]önetimi(?=$|[^\p{L}\p{N}])/giu, 'Saha Satış Yönetimi'],
  [/(?<=^|[^\p{L}\p{N}])[sS]at[ıi]?[\s\uFFFD\?]+([yY]önetim[i]?|[tT]emsilci[s]?[i]?|[uU]zman[ıi]?|[dD]an[ıi][sş]man[ıi]?|[mM]üdür[ü]?|[oO]perasyon[l]?[a]?[r]?[ıi]?|[sS]üreç[l]?[e]?[r]?[i]?|[eE]kip|[hH]edef|[kK]anal|[bB]ölüm|[aA]ktivite|[aA]sistan)(?=$|[^\p{L}\p{N}])/gu, 'Satış $1'],
  [/(?<=^|[^\p{L}\p{N}])[sS]at[ıi]?[\s\uFFFD\?]+([yY]onetim|[tT]emsilci|[uU]zman|[dD]anisman|[mM]udur)(?=$|[^\p{L}\p{N}])/gu, 'Satış $1'],
  [/(?<=^|[^\p{L}\p{N}])([kK]urumsal|[bB]ireysel|[dD]ijital|[tT]ele|[dD]oğrudan|[aA]ktif|[bB]ölge|[yY]urtiçi|[yY]urtdışı|[yY]eni)[\s\uFFFD\?]+[sS]at[ıi\uFFFD\?]+(?=$|[^\p{L}\p{N}])/gu, '$1 Satış'],
  [/(?<=^|[^\p{L}\p{N}])[sS]at[ıi\uFFFD\?](?=\s+ve\s+|\s+&\s+|\s*[,|/]\s*)/gu, 'Satış'],

  // 2. Call Center / Çağrı Merkezi
  [/(?<=^|[^\p{L}\p{N}])[çÇ]a[\s\uFFFD\?]*[rR][ıiİI\uFFFD\?]*[\s\uFFFD\?]*merkez[i]?(?=$|[^\p{L}\p{N}])/giu, 'Çağrı Merkezi'],
  [/(?<=^|[^\p{L}\p{N}])[çÇ]a[\s\uFFFD\?]*[rR][ıiİI\uFFFD\?]+(?=\s+(?:[mM]erkez|[oO]perasyon|[hH]izmet|[tT]rafik|[yY]önetim))/giu, 'Çağrı'],
  [/(?<=^|[^\p{L}\p{N}])[tT]elemarketing\s*ve\s*[çÇ]a[\s\uFFFD\?]*[rR][ıiİI\uFFFD\?]*(?=$|[^\p{L}\p{N}])/giu, 'Telemarketing ve Çağrı'],

  // 3. Customer / Müşteri
  [/(?<=^|[^\p{L}\p{N}])[mM]ü[\s\uFFFD\?]*[tT]eri(?=$|[^\p{L}\p{N}])/gu, 'Müşteri'],
  [/(?<=^|[^\p{L}\p{N}])[mM]u[\s\uFFFD\?]*[tT]eri(?=$|[^\p{L}\p{N}])/gu, 'Müşteri'],
  [/(?<=^|[^\p{L}\p{N}])[mM]ü[\s\uFFFD\?]*[tT]erileri(?=$|[^\p{L}\p{N}])/gu, 'Müşterileri'],
  [/(?<=^|[^\p{L}\p{N}])[mM]ü[\s\uFFFD\?]*[tT]erinin(?=$|[^\p{L}\p{N}])/gu, 'Müşterinin'],
  [/(?<=^|[^\p{L}\p{N}])[mM]ü[\s\uFFFD\?]*[tT]eriye(?=$|[^\p{L}\p{N}])/gu, 'Müşteriye'],
  [/(?<=^|[^\p{L}\p{N}])[mM]ü[\s\uFFFD\?]*[tT]eriden(?=$|[^\p{L}\p{N}])/gu, 'Müşteriden'],
  [/(?<=^|[^\p{L}\p{N}])[mM]ü[\s\uFFFD\?]*[tT]eriler(?=$|[^\p{L}\p{N}])/gu, 'Müşteriler'],
  [/(?<=^|[^\p{L}\p{N}])[yY]eni\s+[mM]ü[\s\uFFFD\?]*[tT]eri\s+[kK]azan[ıi]m[ıi](?=$|[^\p{L}\p{N}])/giu, 'Yeni Müşteri Kazanımı'],
  [/(?<=^|[^\p{L}\p{N}])[kK]urumsal\s+[mM]ü[\s\uFFFD\?]*[tT]eri\s+[yY]önetimi(?=$|[^\p{L}\p{N}])/giu, 'Kurumsal Müşteri Yönetimi'],

  // 4. Development / Geliştirme
  [/(?<=^|[^\p{L}\p{N}])[gG]eli[\s\uFFFD\?]*[tT]irme(?=$|[^\p{L}\p{N}])/gu, 'Geliştirme'],
  [/(?<=^|[^\p{L}\p{N}])[gG]eli[\s\uFFFD\?]*[tT]irici(?=$|[^\p{L}\p{N}])/gu, 'Geliştirici'],
  [/(?<=^|[^\p{L}\p{N}])[gG]eli[\s\uFFFD\?]*[tT]irilmesi(?=$|[^\p{L}\p{N}])/gu, 'Geliştirilmesi'],
  [/(?<=^|[^\p{L}\p{N}])[gG]eli[\s\uFFFD\?]*[tT]irmek(?=$|[^\p{L}\p{N}])/gu, 'Geliştirmek'],
  [/(?<=^|[^\p{L}\p{N}])[iİ]ş\s+[gG]eli[\s\uFFFD\?]*[tT]irme(?=$|[^\p{L}\p{N}])/giu, 'İş Geliştirme'],
  [/(?<=^|[^\p{L}\p{N}])[üÜ]rün\s+[gG]eli[\s\uFFFD\?]*[tT]irme(?=$|[^\p{L}\p{N}])/giu, 'Ürün Geliştirme'],

  // 5. Common professional / career terminology
  [/(?<=^|[^\p{L}\p{N}])[iİ]leti[\s\uFFFD\?]*[iİıI]m(?=$|[^\p{L}\p{N}])/giu, 'İletişim'],
  [/(?<=^|[^\p{L}\p{N}])[çÇ]al[ıi][\s\uFFFD\?]*an(?=$|[^\p{L}\p{N}])/giu, 'Çalışan'],
  [/(?<=^|[^\p{L}\p{N}])[çÇ]al[ıi][\s\uFFFD\?]*ma(?=$|[^\p{L}\p{N}])/giu, 'Çalışma'],
  [/(?<=^|[^\p{L}\p{N}])[bB]a[\s\uFFFD\?]*ar[ıi](?=$|[^\p{L}\p{N}])/giu, 'Başarı'],
  [/(?<=^|[^\p{L}\p{N}])[bB]a[\s\uFFFD\?]*ar[ıi]l[ıi](?=$|[^\p{L}\p{N}])/giu, 'Başarılı'],
  [/(?<=^|[^\p{L}\p{N}])[dD]an[ıi][\s\uFFFD\?]*man(?=$|[^\p{L}\p{N}])/giu, 'Danışman'],
  [/(?<=^|[^\p{L}\p{N}])[dD]an[ıi][\s\uFFFD\?]*manl[ıi]k(?=$|[^\p{L}\p{N}])/giu, 'Danışmanlık'],
  [/(?<=^|[^\p{L}\p{N}])[dD]e[\s\uFFFD\?]*erlendirme(?=$|[^\p{L}\p{N}])/giu, 'Değerlendirme'],
  [/(?<=^|[^\p{L}\p{N}])[sS]a[\s\uFFFD\?]*l[ıi]k(?=$|[^\p{L}\p{N}])/giu, 'Sağlık'],
  [/(?<=^|[^\p{L}\p{N}])[eE][\s\uFFFD\?]*itim(?=$|[^\p{L}\p{N}])/giu, 'Eğitim'],
  [/(?<=^|[^\p{L}\p{N}])[eE][ğg][\s\uFFFD\?]+[iİıI]tim(?:ler|i)?(?=$|[^\p{L}\p{N}])/giu, 'Eğitim'],
  [/(?<=^|[^\p{L}\p{N}])[dD][eE][\s\uFFFD\?]+[nN][eE][yY][iİıI]m(?:ler|i)?(?=$|[^\p{L}\p{N}])/giu, 'Deneyim'],
  [/(?<=^|[^\p{L}\p{N}])[iİıI][şsS][\s\uFFFD\?]+[dD][eE][nN][eE][yY][iİıI]m(?:ler|i)?(?=$|[^\p{L}\p{N}])/giu, 'İş Deneyimi'],
  [/(?<=^|[^\p{L}\p{N}])[öÖ][\s\uFFFD\?]*renci(?=$|[^\p{L}\p{N}])/giu, 'Öğrenci'],
  [/(?<=^|[^\p{L}\p{N}])[öÖ][\s\uFFFD\?]*renim(?=$|[^\p{L}\p{N}])/giu, 'Öğrenim'],
  [/(?<=^|[^\p{L}\p{N}])[öÖ][\s\uFFFD\?]*retim(?=$|[^\p{L}\p{N}])/giu, 'Öğretim'],
  [/(?<=^|[^\p{L}\p{N}])[aA]ra[\s\uFFFD\?]*t[ıi]rma(?=$|[^\p{L}\p{N}])/giu, 'Araştırma'],
  [/(?<=^|[^\p{L}\p{N}])[dD]önü[\s\uFFFD\?]*üm(?=$|[^\p{L}\p{N}])/giu, 'Dönüşüm'],
  [/(?<=^|[^\p{L}\p{N}])[mM]ühendi[\s\uFFFD\?]*lik(?=$|[^\p{L}\p{N}])/giu, 'Mühendislik'],
  [/(?<=^|[^\p{L}\p{N}])[gG]iri[\s\uFFFD\?]*im(?=$|[^\p{L}\p{N}])/giu, 'Girişim'],
  [/(?<=^|[^\p{L}\p{N}])[gG]iri[\s\uFFFD\?]*imcilik(?=$|[^\p{L}\p{N}])/giu, 'Girişimcilik'],
  [/(?<=^|[^\p{L}\p{N}])[çÇ]özüm[\s\uFFFD\?]*odakl[ıi](?=$|[^\p{L}\p{N}])/giu, 'Çözüm Odaklı'],
  [/(?<=^|[^\p{L}\p{N}])[iİ][\s\uFFFD\?]*letme(?=$|[^\p{L}\p{N}])/giu, 'İşletme'],
  [/(?<=^|[^\p{L}\p{N}])[iİ][\s\uFFFD\?]*birli[\s\uFFFD\?]*i(?=$|[^\p{L}\p{N}])/giu, 'İşbirliği'],
  [/(?<=^|[^\p{L}\p{N}])[iİ][\s\uFFFD\?]*birl[iı][\s\uFFFD\?]*[iı](?=$|[^\p{L}\p{N}])/giu, 'İşbirliği'],
  [/(?<=^|[^\p{L}\p{N}])[kK][ıiİI]?[şsS][\s\uFFFD\?]*[iİıI]?[sS]el[\s\uFFFD\?]*[bB][iİıI]lgi[l]?[e]?[r]?[i]?(?=$|[^\p{L}\p{N}])/giu, 'Kişisel Bilgiler'],
  [/(?<=^|[^\p{L}\p{N}])[kK][iİıI][şsS][iİıI]?[\s\uFFFD\?]*[sS]el[\s\uFFFD\?]*[bB][iİıI]lgi[l]?[e]?[r]?[i]?(?=$|[^\p{L}\p{N}])/giu, 'Kişisel Bilgiler'],
  [/(?<=^|[^\p{L}\p{N}])[kK][iİıI][şsS][iİıI]?[\s\uFFFD\?]*[sS]el[\s\uFFFD\?]*[öÖoO]zet[i]?(?=$|[^\p{L}\p{N}])/giu, 'Kişisel Özet'],
];

export function repairBrokenTurkishWordsAndTokens(text: string): string {
  if (!text) return '';
  let result = text;
  for (const [pattern, replacement] of TURKISH_BROKEN_WORD_PATTERNS) {
    result = result.replace(pattern, replacement);
  }
  return result;
}

export function repairOcrSpacedTokens(text: string): string {
  if (!text) return '';

  return text
    .split(/\r?\n/)
    .map((line) => {
      const trimmed = line.trim();
      if (!trimmed) return line;

      // Extract leading prefix (emojis, bullets, labels)
      const prefixMatch = trimmed.match(/^([\p{Extended_Pictographic}\uFE00-\uFE0F\s•*·\->–—👤📱📧🔗🏠★☆▶◀■□◆◇●○▲▼|:]+)/u);
      const prefix = prefixMatch ? prefixMatch[1] : '';
      const content = prefix ? trimmed.slice(prefix.length).trim() : trimmed;

      // Replace sequences of single letters separated by single spaces (e.g. "M ü n i r   Ö z k u l" or "D E N E Y İ M")
      const words = content.split(/\s{2,}/);
      const repairedWords = words.map((word) => {
        const parts = word.split(/\s+/);
        if (parts.length >= 2 && parts.every((p) => p.length === 1 && /^[\p{L}\d.]$/u.test(p))) {
          return parts.join('');
        }
        return word;
      });

      return (prefix ? prefix.trim() + ' ' : '') + repairedWords.join(' ');
    })
    .join('\n');
}

/**
 * Canonical CV text normalizer utility.
 *
 * 1. Safely handles null / undefined / non-string values.
 * 2. Leaves normal UTF-8 Turkish text untouched.
 * 3. Detects and repairs UTF-8 / Latin-1 / Windows-1254 / CP1254 mojibake (e.g. "SatÄ±ÅŸ", "YÃ¶netim", "Ã‡aÄŸrÄ±").
 * 4. Applies Unicode NFC normalization.
 * 5. Strips control characters, unmapped replacements (\uFFFD), and PDF ligatures.
 * 6. Normalizes whitespace and dividers.
 * 7. Applies Turkish root and broken term repairs.
 */
export function normalizeCvText(input: string | null | undefined, preserveWhitespace = false): string {
  if (input === null || input === undefined) return '';
  if (typeof input !== 'string') input = String(input);
  if (input.length === 0) return '';

  const hasLeadingSpace = preserveWhitespace && /^\s/.test(input);
  const hasTrailingSpace = preserveWhitespace && /\s$/.test(input);

  let text = input;

  // 0. OCR space repair
  text = repairOcrSpacedTokens(text);

  // 1. Fast-path ve robust Mojibake repair for UTF-8 misread as Latin-1
  if (
    /[\u00C0-\u00C5\u00C8-\u00CF\u00D0-\u00D6\u00D8-\u00DE\u00E0-\u00E5][\u0080-\u00BF]/.test(text) ||
    /Ã|Ä|Å|â€|Â/.test(text)
  ) {
    try {
      const reDecoded = Buffer.from(text, 'latin1').toString('utf8');
      if (!reDecoded.includes('\uFFFD') && reDecoded !== text) {
        text = reDecoded;
      }
    } catch {
      // ignore
    }
  }

  // 2. Secondary mapping for double-mojibake or partial strings
  for (const [pattern, replacement] of MOJIBAKE_MAP) {
    text = text.replace(pattern, replacement);
  }

  // 3. Decode numeric XML entities (e.g. &#351; -> ş, &#287; -> ğ, &#x015f; -> ş)
  text = text
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => {
      const code = parseInt(hex, 16);
      return code > 0 ? String.fromCharCode(code) : '';
    })
    .replace(/&#(\d+);/g, (_, dec) => {
      const code = parseInt(dec, 10);
      return code > 0 ? String.fromCharCode(code) : '';
    });

  // 4. Decode standard named XML entities
  text = text
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ');

  // 4.5. Neutralize script tags and dangerous HTML elements
  text = text
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, ' ')
    .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, ' ')
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ');

  // 5. Fix Windows-1254 read as Latin-1 (e.g. þ -> ş, ð -> ğ, ý -> ı, Ý -> İ, Þ -> Ş, Ð -> Ğ)
  for (const [pattern, replacement] of LATIN1_MISMATCH_MAP) {
    text = text.replace(pattern, replacement);
  }

  // 6. Replace PDF ligatures
  text = text
    .replace(/\uFB00/g, 'ff')
    .replace(/\uFB01/g, 'fi')
    .replace(/\uFB02/g, 'fl')
    .replace(/\uFB03/g, 'ffi')
    .replace(/\uFB04/g, 'ffl');

  // 7. Clean box-drawing characters used as table column dividers (│, ┃, ┆)
  text = text
    .replace(/[\u2502\u2503\u2506\u2507\u254e\u254f]/g, ' | ')
    .replace(/[\u2500\u2501\u254c\u254d]/g, '-')
    .replace(/[\u250c-\u253f]/g, ' ');

  // 8. Strip zero-width spaces and control artifacts
  text = text
    .replace(/[\u200B-\u200D\uFEFF\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, ' ')
    .replace(/\u00A0/g, ' ');

  // 9. Repair broken Turkish word stems and tokens
  text = repairBrokenTurkishWordsAndTokens(text);

  // 10. Clean any leftover unmapped replacement characters (\uFFFD)
  text = text.replace(/\uFFFD/g, '');

  // 11. Normalize Unicode to NFC
  text = text.normalize('NFC');

  // 12. Clean excessive spaces around pipes and punctuation
  text = text
    .replace(/[ \t]*\|[ \t]*/g, ' | ')
    .replace(/[ \t]+/g, ' ');

  if (!preserveWhitespace) {
    text = text.trim();
  } else {
    if (hasLeadingSpace && !text.startsWith(' ')) text = ' ' + text;
    if (hasTrailingSpace && !text.endsWith(' ')) text = text + ' ';
  }

  return text;
}

export const repairTurkishEncodingAndMojibake = normalizeCvText;
