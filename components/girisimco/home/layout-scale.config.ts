/**
 * Girişimbee Platformu — Sayfa Ölçeklendirme ve Genişlik Konfigürasyonu
 * 
 * KULLANICI TALEBİ:
 * 1. "sayfadaki tüm alanları biraz daha büyütebilir miyiz sol ve sağ tarafa doğru..." -> 1440px yapıldı
 * 2. "çok az küçült" -> 1440px'ten altın oran 1360px'e ve tipografisi çok az daha kompakt, dengeli ve zarif boyuta kalibre edildi.
 * 
 * GERİ ALMA (REVERT) SEÇENEĞİ:
 * Kullanıcı "eski 1280px dar haline döndür" derse `IS_WIDE_LAYOUT_MODE = false;` yapılması yeterlidir.
 */

export const IS_WIDE_LAYOUT_MODE = true;

/**
 * Sayfa ve Bölümlerin Ana Konteyner Genişliği:
 * - Dengeli Geniş Mod (altın oran +20px sağ/sol ferahlık): max-w-[1400px]
 * - Standart Mod (Orijinal dar): max-w-[1280px]
 */
export const GC_PAGE_CONTAINER_CLASS = IS_WIDE_LAYOUT_MODE
  ? 'max-w-[1400px]'
  : 'max-w-[1280px]';

/**
 * Hero Sağ Modül Menü Genişliği:
 * - Dengeli Geniş Mod: w-[14.5rem] (232px)
 * - Standart Mod: w-[13.5rem] (216px)
 */
export const GC_HERO_SIDEBAR_WIDTH_CLASS = IS_WIDE_LAYOUT_MODE
  ? 'w-[14.5rem]'
  : 'w-[13.5rem]';

/**
 * Hero Sol Sütun Maksimum Genişliği:
 * - Dengeli Geniş Mod: max-w-[39rem]
 * - Standart Mod: max-w-[36rem]
 */
export const GC_HERO_LEFT_COL_CLASS = IS_WIDE_LAYOUT_MODE
  ? 'max-w-[39rem]'
  : 'max-w-[36rem]';

/**
 * Hero Başlık Tipografisi (Çok az küçültülmüş, dengeli başlık)
 */
export const GC_HERO_TITLE_SIZE_CLASS = IS_WIDE_LAYOUT_MODE
  ? 'text-[1.95rem] sm:text-[2.35rem] lg:text-[2.65rem] xl:text-[2.85rem] !leading-[1.25] tracking-tight min-h-[5.5rem] sm:min-h-[6.5rem] lg:min-h-[7.2rem]'
  : 'text-[1.85rem] sm:text-[2.2rem] lg:text-[2.5rem] xl:text-[2.7rem] !leading-[1.25] tracking-tight min-h-[5.2rem] sm:min-h-[6.2rem] lg:min-h-[6.8rem]';

/**
 * Hero Açıklama Tipografisi
 */
export const GC_HERO_DESC_SIZE_CLASS = IS_WIDE_LAYOUT_MODE
  ? 'text-[15px] leading-[1.62] sm:text-[15.8px]'
  : 'text-[14.5px] leading-[1.6] sm:text-[15.5px]';

/**
 * Hero Sağ Menü Butonları Dolgusu ve Yazı Boyutu
 */
export const GC_HERO_PILL_PADDING_CLASS = IS_WIDE_LAYOUT_MODE
  ? 'px-3 py-2 text-[13px] sm:text-[13.5px]'
  : 'px-3 py-2 text-[13px]';

/**
 * Hero Ortasındaki Radar/Ağ Görsel Boyutu
 */
export const GC_HERO_VISUAL_SIZE_CLASS = IS_WIDE_LAYOUT_MODE
  ? 'w-[min(385px,40dvh)]'
  : 'w-[min(370px,40dvh)]';

/**
 * Hero Altındaki 4'lü Bento Kartlarının Başlık ve Metin Boyutları
 */
export const GC_BENTO_TITLE_SIZE_CLASS = IS_WIDE_LAYOUT_MODE
  ? 'text-[16.5px]'
  : 'text-[16px]';

export const GC_BENTO_DESC_SIZE_CLASS = IS_WIDE_LAYOUT_MODE
  ? 'text-[13.8px]'
  : 'text-[13.5px]';

/**
 * Tüm 7 Kokpit Sekmesinin Sabit Masaüstü Yükseklik Standardı (Lokasyon Radarı Referansı):
 * 1. Lokasyon Radarı, 2. İş Kurma Asistanı, 3. Resmi Başvuru Süreci, 4. Hibe ve Teşvik Radarı,
 * 5. Benim Referansım, 6. Ortalama Mesleki Ücretler, 7. Teklif Al ve Karşılaştır.
 * Tüm sekmeler bu tek merkezî yükseklik sabitine bağlanır (asla farklı yükseklikte görünmez).
 */
export const GC_COCKPIT_CARD_HEIGHT_CLASS = 'lg:h-[852px]';
