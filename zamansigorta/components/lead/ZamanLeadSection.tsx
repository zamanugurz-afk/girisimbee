'use client';

import React from 'react';
import { ZamanProductCards } from './ZamanProductCards';

export function ZamanLeadSection() {
  return (
    <section
      id="sigorta-teklif-al"
      className="w-full pt-4 pb-12 sm:pt-6 sm:pb-14 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-[#FAF5EB] via-[#FDFBF7] to-white relative scroll-mt-6"
    >
      <div className="w-full max-w-[1360px] mx-auto">
        {/* 5 ADET ÖZENLE ÖLÇEKLENDİRİLMİŞ, NET VE KALİTELİ SİGORTA KARTI */}
        <ZamanProductCards isNavigational={true} />
      </div>
    </section>
  );
}
