import { describe, it, expect } from 'vitest';
import { resolveContextualPostListingHref } from '@/features/listings/utils/contextual-post-listing-href';

describe('resolveContextualPostListingHref Unit Test Suite', () => {
  it('returns /ilan/olustur on home page or null/undefined', () => {
    expect(resolveContextualPostListingHref('/')).toBe('/ilan/olustur');
    expect(resolveContextualPostListingHref('')).toBe('/ilan/olustur');
    expect(resolveContextualPostListingHref(null)).toBe('/ilan/olustur');
    expect(resolveContextualPostListingHref(undefined)).toBe('/ilan/olustur');
  });

  describe('1. Career ve Job Flows (/is)', () => {
    it('opens candidate form (?category=is-bul) when flow=seek on /is (Image 1 -> Image 2)', () => {
      const sp = new URLSearchParams('flow=seek');
      expect(resolveContextualPostListingHref('/is', sp)).toBe('/ilan/olustur?category=is-bul');
    });

    it('opens candidate form (?category=is-bul) when jobFlow=seek on /is', () => {
      const sp = new URLSearchParams('jobFlow=seek');
      expect(resolveContextualPostListingHref('/is', sp)).toBe('/ilan/olustur?category=is-bul');
    });

    it('opens employer form (?category=ise-al) when flow=hire on /is', () => {
      const sp = new URLSearchParams('flow=hire');
      expect(resolveContextualPostListingHref('/is', sp)).toBe('/ilan/olustur?category=ise-al');
    });

    it('opens employer form (?category=ise-al) when jobFlow=hire on /is', () => {
      const sp = new URLSearchParams('jobFlow=hire');
      expect(resolveContextualPostListingHref('/is', sp)).toBe('/ilan/olustur?category=ise-al');
    });

    it('opens career hub (?hub=career) when on /is without flow param', () => {
      expect(resolveContextualPostListingHref('/is')).toBe('/ilan/olustur?hub=career');
      expect(resolveContextualPostListingHref('/is/')).toBe('/ilan/olustur?hub=career');
    });

    it('opens candidate form on /kategori/is-bul or /is-ariyorum', () => {
      expect(resolveContextualPostListingHref('/kategori/is-bul')).toBe('/ilan/olustur?category=is-bul');
      expect(resolveContextualPostListingHref('/is-bul')).toBe('/ilan/olustur?category=is-bul');
      expect(resolveContextualPostListingHref('/is-ariyorum')).toBe('/ilan/olustur?category=is-bul');
    });

    it('opens employer form on /kategori/ise-al or /ise-al', () => {
      expect(resolveContextualPostListingHref('/kategori/ise-al')).toBe('/ilan/olustur?category=ise-al');
      expect(resolveContextualPostListingHref('/ise-al')).toBe('/ilan/olustur?category=ise-al');
    });
  });

  describe('2. Venture ve Partnership Flows (/girisim-ortaklik)', () => {
    it('opens venture hub (?hub=venture) on /girisim-ortaklik (Image 3 -> Image 4)', () => {
      expect(resolveContextualPostListingHref('/girisim-ortaklik')).toBe('/ilan/olustur?hub=venture');
      expect(resolveContextualPostListingHref('/ortaklik-devir')).toBe('/ilan/olustur?hub=venture');
    });

    it('opens business transfer sell form on /isletme-devri or /kategori/isletme-devret', () => {
      expect(resolveContextualPostListingHref('/isletme-devri')).toBe('/ilan/olustur?category=isletme-devri&intent=sell');
      expect(resolveContextualPostListingHref('/kategori/isletme-devret')).toBe('/ilan/olustur?category=isletme-devri&intent=sell');
    });

    it('opens business transfer buy form on /kategori/isletme-devral or with intent=buy', () => {
      expect(resolveContextualPostListingHref('/kategori/isletme-devral')).toBe('/ilan/olustur?category=isletme-devri&intent=buy');
      const sp = new URLSearchParams('intent=buy');
      expect(resolveContextualPostListingHref('/isletme-devri', sp)).toBe('/ilan/olustur?category=isletme-devri&intent=buy');
    });

    it('opens partnership form on /kategori/ortaklik, /kategori/ortak-bul or /partners', () => {
      expect(resolveContextualPostListingHref('/kategori/ortaklik')).toBe('/ilan/olustur?category=ortak-bul&intent=seeking');
      expect(resolveContextualPostListingHref('/kategori/ortak-bul')).toBe('/ilan/olustur?category=ortak-bul&intent=seeking');
      expect(resolveContextualPostListingHref('/partners')).toBe('/ilan/olustur?category=ortak-bul&intent=seeking');
      const sp = new URLSearchParams('intent=joining');
      expect(resolveContextualPostListingHref('/kategori/ortaklik', sp)).toBe('/ilan/olustur?category=ortak-bul&intent=joining');
    });
  });

  describe('3. Investment Flows', () => {
    it('opens investment seeking form on /kategori/yatirim-ara or /yatirim-ara', () => {
      expect(resolveContextualPostListingHref('/kategori/yatirim-ara')).toBe('/ilan/olustur?category=yatirim-ara');
      expect(resolveContextualPostListingHref('/yatirim-ara')).toBe('/ilan/olustur?category=yatirim-ara');
    });

    it('opens investment seeking form on /kategori/yatirimci or /yatirimci', () => {
      expect(resolveContextualPostListingHref('/kategori/yatirimci')).toBe('/ilan/olustur?category=yatirim-ara');
      expect(resolveContextualPostListingHref('/yatirimci')).toBe('/ilan/olustur?category=yatirim-ara');
    });
  });

  describe('4. Franchise Flows', () => {
    it('opens franchise form on /franchise', () => {
      expect(resolveContextualPostListingHref('/franchise')).toBe('/ilan/olustur?category=franchise');
    });

    it('opens franchise give form on /franchise/give or /kategori/bayilik-ver', () => {
      expect(resolveContextualPostListingHref('/franchise/give')).toBe('/ilan/olustur?category=franchise&intent=give');
      expect(resolveContextualPostListingHref('/kategori/bayilik-ver')).toBe('/ilan/olustur?category=franchise&intent=give');
    });

    it('opens franchise buy form on /franchise/buy or /kategori/bayilik-al', () => {
      expect(resolveContextualPostListingHref('/franchise/buy')).toBe('/ilan/olustur?category=franchise&intent=buy');
      expect(resolveContextualPostListingHref('/kategori/bayilik-al')).toBe('/ilan/olustur?category=franchise&intent=buy');
    });
  });

  describe('5. Services ve Craftsmen Flows', () => {
    it('opens services form on /kategori/hizmetler or /hizmetler', () => {
      expect(resolveContextualPostListingHref('/kategori/hizmetler')).toBe('/ilan/olustur?category=hizmetler');
      expect(resolveContextualPostListingHref('/hizmetler')).toBe('/ilan/olustur?category=hizmetler');
    });
  });

  describe('6. Digital ve AI Flows', () => {
    it('opens digital-ai form on /kategori/dijital-ai or /market', () => {
      expect(resolveContextualPostListingHref('/kategori/dijital-ai')).toBe('/ilan/olustur?category=dijital-ai');
      expect(resolveContextualPostListingHref('/market')).toBe('/ilan/olustur?category=dijital-ai');
    });
  });

  describe('7. Keşfet with Filters', () => {
    it('resolves category from searchParams on /kesfet', () => {
      const sp1 = new URLSearchParams('category=is-bul');
      expect(resolveContextualPostListingHref('/kesfet', sp1)).toBe('/ilan/olustur?category=is-bul');

      const sp2 = new URLSearchParams('category=isletme-devret');
      expect(resolveContextualPostListingHref('/kesfet', sp2)).toBe('/ilan/olustur?category=isletme-devri&intent=sell');
    });
  });
});
