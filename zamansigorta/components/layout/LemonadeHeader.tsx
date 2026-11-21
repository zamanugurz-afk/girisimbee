'use client';

import React from 'react';

interface LemonadeHeaderProps {
  onOpenQuoteModal?: (branch?: string) => void;
  onOpenHotlineModal?: () => void;
}

export function LemonadeHeader({}: LemonadeHeaderProps) {
  // Kullanıcı talebi: "bu üstü şimdilik boş bırak sonra bakacağız."
  // Üst alan şimdilik boş bırakılmıştır, sonradan tasarlanacaktır.
  return <div className="w-full h-4 sm:h-8" aria-hidden="true" />;
}
