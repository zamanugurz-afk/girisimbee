import { describe, it, expect } from 'vitest';
import { CONTACT_EMAILS } from '@/features/shared/constants/contact';
import {
  FOOTER_NAVIGATION_SECTIONS,
  FOOTER_AUXILIARY_LINKS,
} from '@/components/girisimco/footer.config';

describe('Footer Navigation ve Contact Links Integrity Suite', () => {
  it('validates contact emails format and domains', () => {
    expect(CONTACT_EMAILS.support).toBe('destek@girisimbee.com');
    expect(CONTACT_EMAILS.ads).toBe('reklam@girisimbee.com');
  });

  it('contains all 4 balanced architecture sections with 7 links each', () => {
    expect(FOOTER_NAVIGATION_SECTIONS.map((s) => s.title)).toEqual([
      'KEŞFET',
      'ARAÇLAR VE RADAR',
      'PLATFORM',
      'YASAL VE GÜVENLİK',
    ]);

    FOOTER_NAVIGATION_SECTIONS.forEach((section) => {
      expect(section.links.length).toBe(7);
      section.links.forEach((link) => {
        expect(link.href.startsWith('/')).toBe(true);
        expect(link.label.trim().length).toBeGreaterThan(0);
        expect(link.href).not.toContain('/fikrim-var');
      });
    });
  });

  it('includes all 7 cockpit tools and new discovery modules', () => {
    const allHrefs = FOOTER_NAVIGATION_SECTIONS.flatMap((s) => s.links.map((l) => l.href));
    expect(allHrefs).toEqual(
      expect.arrayContaining([
        '/kesfet',
        '/is',
        '/girisim-ortaklik',
        '/franchise/buy',
        '/kategori/hizmetler',
        '/market',
        '/trend-fikirler',
        '/radar',
        '/is-kurma-asistani',
        '/resmi-basvuru',
        '/hibe-tesvik',
        '/referans',
        '/mesleki-ucretler',
        '/#teklif-al-section',
        '/ilan/olustur',
        '/reklam',
        '/yasal/kvkk-aydinlatma',
      ]),
    );
  });

  it('verifies bottom auxiliary links', () => {
    expect(FOOTER_AUXILIARY_LINKS).toEqual([
      { label: 'Destek Merkezi', href: '/destek' },
      { label: 'Reklam ve İş Birliği', href: '/reklam' },
    ]);
    FOOTER_AUXILIARY_LINKS.forEach((link) => {
      expect(link.href.startsWith('/')).toBe(true);
    });
  });
});
