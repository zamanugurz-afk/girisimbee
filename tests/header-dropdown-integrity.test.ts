import { describe, it, expect } from 'vitest';
import {
  HEADER_DISCOVER_GROUPS,
  HEADER_IDEAS_ITEMS,
  HEADER_RADAR_GROUPS,
} from '@/components/girisimco/header.config';

describe('Header Dropdown Menu Navigation Integrity Suite', () => {
  it('validates İlanları Keşfet has 3 balanced columns of active categories with no retired routes', () => {
    expect(HEADER_DISCOVER_GROUPS).toHaveLength(3);
    const items = HEADER_DISCOVER_GROUPS.flatMap((g) => g.items);
    const urls = items.map((i) => i.href);
    expect(new Set(urls).size).toBe(urls.length);

    HEADER_DISCOVER_GROUPS.forEach((group) => {
      expect(group.items).toHaveLength(3);
    });

    urls.forEach((url) => {
      expect(url.startsWith('/')).toBe(true);
      expect(url).not.toContain('jobFlow=');
      expect(url).not.toContain('/kategori/yatirim-ara');
      expect(url).not.toContain('/kategori/dijital-ai');
      expect(url).not.toContain('/fikrim-var');
    });

    expect(urls).toEqual(
      expect.arrayContaining([
        '/is',
        '/is?flow=hire',
        '/is?flow=seek',
        '/girisim-ortaklik',
        '/partners',
        '/isletme-devri',
        '/franchise/buy',
        '/kategori/hizmetler',
        '/market',
      ]),
    );
  });

  it('validates İş Fikirleri dropdown links are distinct, valid, and exclude decoupled fikrim-var', () => {
    expect(HEADER_IDEAS_ITEMS).toHaveLength(4);
    const urls = HEADER_IDEAS_ITEMS.map((i) => i.href);
    expect(new Set(urls).size).toBe(urls.length);
    urls.forEach((url) => {
      expect(url.startsWith('/')).toBe(true);
      expect(url).not.toContain('/fikrim-var');
      expect(url).not.toContain('#grants-section');
    });
    expect(urls).toEqual(
      expect.arrayContaining([
        '/trend-fikirler',
        '/market',
        '/is-kurma-asistani',
        '/reklam',
      ]),
    );
  });

  it('validates Girişim İş Radarı dropdown covers all 7 cockpit tools with canonical routes', () => {
    expect(HEADER_RADAR_GROUPS).toHaveLength(2);
    const items = HEADER_RADAR_GROUPS.flatMap((g) => g.items);
    expect(items).toHaveLength(7);

    const urls = items.map((i) => i.href);
    expect(new Set(urls).size).toBe(urls.length);
    urls.forEach((url) => {
      expect(url.startsWith('/')).toBe(true);
      expect(url).not.toContain('/is-kurma-asistani#');
    });

    expect(urls).toEqual([
      '/radar',
      '/is-kurma-asistani',
      '/resmi-basvuru',
      '/hibe-tesvik',
      '/referans',
      '/mesleki-ucretler',
      '/#teklif-al-section',
    ]);
  });
});
