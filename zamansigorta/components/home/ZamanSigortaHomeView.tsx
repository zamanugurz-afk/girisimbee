'use client';

import React, { useState } from 'react';
import { ZamanHeader } from '@/zamansigorta/components/layout/ZamanHeader';
import { LemonadeHero } from '@/zamansigorta/components/hero/LemonadeHero';
import { ZamanLeadSection } from '@/zamansigorta/components/lead/ZamanLeadSection';
import { InsuranceProductShowcase } from '@/zamansigorta/components/showcase/InsuranceProductShowcase';
import { QuickQuoteModal } from '@/zamansigorta/components/quote/QuickQuoteModal';
import { CallbackModal } from '@/zamansigorta/components/hero/CallbackModal';

export default function ZamanSigortaHomePage() {
  const [isQuoteModalOpen, setIsQuoteModalOpen] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState('kasko');
  
  // Sizi Arayalım Callback Modalı State
  const [isCallbackModalOpen, setIsCallbackModalOpen] = useState(false);
  const [callbackBranch, setCallbackBranch] = useState('kasko');

  const handleOpenQuote = (branch?: string) => {
    if (branch) {
      setSelectedBranch(branch);
      setIsQuoteModalOpen(true);
    } else {
      const leadSection = document.getElementById('sigorta-teklif-al');
      if (leadSection) {
        leadSection.scrollIntoView({ behavior: 'smooth' });
      } else {
        setIsQuoteModalOpen(true);
      }
    }
  };

  const handleOpenCallback = (branch?: string) => {
    if (branch) {
      setCallbackBranch(branch);
    }
    setIsCallbackModalOpen(true);
  };

  return (
    <div className="relative min-h-screen bg-white text-zinc-900 transition-colors duration-300 flex flex-col justify-start">
      
      {/* Sadece Üst Bar (Navigasyon & Yeni ZMN SİGORTA Logosu) */}
      <ZamanHeader
        onOpenQuoteModal={handleOpenQuote}
        onOpenHotlineModal={() => handleOpenCallback(selectedBranch)}
      />

      <main className="w-full flex-1 flex flex-col items-center justify-start">
        {/* 1. Lemonade Hero Alanı & Kaldırım Hattı */}
        <LemonadeHero onStartQuote={handleOpenQuote} />

        {/* 2. Kaldırımın Hemen Altındaki 5 Branş Kartı */}
        <ZamanLeadSection />

        {/* 3. 10 sn Otomatik Geçişli İnteraktif Ürün Vitrini */}
        <InsuranceProductShowcase 
          onOpenCallback={handleOpenCallback}
          onOpenQuote={handleOpenQuote}
        />

      </main>

      {/* HIZLI TEKLİF MODALI */}
      <QuickQuoteModal
        isOpen={isQuoteModalOpen}
        onClose={() => setIsQuoteModalOpen(false)}
        defaultCategoryId={selectedBranch}
      />

      {/* SİZİ ARAYALIM (CALLBACK) MODALI */}
      <CallbackModal
        isOpen={isCallbackModalOpen}
        onClose={() => setIsCallbackModalOpen(false)}
        defaultBranch={callbackBranch}
      />
    </div>
  );
}
