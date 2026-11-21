'use client';

import React, { useState, useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { 
  Headphones, 
  X, 
  PhoneCall, 
  Phone,
  ShieldCheck, 
  Sparkles, 
  User,
  Send,
  AlertCircle,
  RotateCcw
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

const STORAGE_KEY = 'zmn_live_support_session_v1';

export interface LiveChatMessage {
  id: string;
  sender: 'customer' | 'agent' | 'system';
  author: string;
  text: string;
  time: string;
}

interface LiveSupportSession {
  isOpen: boolean;
  isSuccess: boolean;
  leadId: string;
  assignedAgent: string;
  fullName: string;
  phone: string;
  consentMarketing: boolean;
  messages?: LiveChatMessage[];
}

export function ZamanLiveSupport() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  
  // Hukuki İzinler
  const [consentKvkk, setConsentKvkk] = useState(true);
  const [consentMarketing, setConsentMarketing] = useState(false); // İzinli Pazarlama (Varsayılan: False)
  const [showKvkkModal, setShowKvkkModal] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [leadId, setLeadId] = useState('');
  const [assignedAgent, setAssignedAgent] = useState('Selin Aydın (Kıdemli Sigorta Danışmanı)');

  // Canlı Sohbet State'leri (Tamamen Manuel Akış - Otomatik Mesaj Yok)
  const [messages, setMessages] = useState<LiveChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isSendingMessage, setIsSendingMessage] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Otomatik kaydırma
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isSuccess && messages.length > 0) {
      scrollToBottom();
    }
  }, [messages, isSuccess]);

  // Oturum Kalıcılığı: Sayfa yenilense veya Hot Reload olsa bile canlı yardım asla kapanmaz / atmaz
  useEffect(() => {
    try {
      if (typeof window !== 'undefined') {
        const saved = sessionStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed: Partial<LiveSupportSession> = JSON.parse(saved);
          if (parsed.isOpen) setIsOpen(true);
          if (parsed.isSuccess) setIsSuccess(true);
          if (parsed.leadId) setLeadId(parsed.leadId);
          if (parsed.assignedAgent) setAssignedAgent(parsed.assignedAgent);
          if (parsed.fullName) setFullName(parsed.fullName);
          if (parsed.phone) setPhone(parsed.phone);
          if (typeof parsed.consentMarketing === 'boolean') {
            setConsentMarketing(parsed.consentMarketing);
          }
          if (Array.isArray(parsed.messages)) {
            setMessages(parsed.messages);
          }
        }
      }
    } catch (e) {
      console.warn('[ZamanLiveSupport] Session read error:', e);
    }
  }, []);

  const saveSession = (updates: Partial<LiveSupportSession>) => {
    try {
      if (typeof window === 'undefined') return;
      let current: Partial<LiveSupportSession> = {};
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (raw) {
        current = JSON.parse(raw);
      }
      const updated = {
        ...current,
        ...updates,
      };
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      // ignore
    }
  };

  const clearSession = () => {
    try {
      if (typeof window !== 'undefined') {
        sessionStorage.removeItem(STORAGE_KEY);
      }
    } catch (e) {
      // ignore
    }
  };

  const handleOpen = () => {
    setIsOpen(true);
    saveSession({ isOpen: true });
  };

  const handleClose = () => {
    setIsOpen(false);
    saveSession({ isOpen: false });
  };

  // Dışarıdan (örneğin üst bardaki Canlı Yardım butonundan) tetiklendiğinde aç
  useEffect(() => {
    const handleOpenFromEvent = () => {
      setIsOpen(true);
      saveSession({ isOpen: true });
    };
    window.addEventListener('zmn:open-live-support', handleOpenFromEvent);
    return () => window.removeEventListener('zmn:open-live-support', handleOpenFromEvent);
  }, []);

  // Ad Soyad Baş Harfleri Büyük, Devamı Küçük (Türkçe Uyumlu Title Case)
  const handleFullNameChange = (val: string) => {
    const cleanChars = val.replace(/[^a-zA-ZğüşıöçĞÜŞİÖÇ\s\-']/g, '');
    const titleCased = cleanChars.replace(/([^\s\-']+)/g, (match) => {
      return match.charAt(0).toLocaleUpperCase('tr-TR') + match.slice(1).toLocaleLowerCase('tr-TR');
    });
    setFullName(titleCased);
  };

  // Telefon Maskesi
  const handlePhoneChange = (val: string) => {
    let raw = val.replace(/\D/g, '');
    if (raw.startsWith('90')) raw = raw.slice(2);
    if (raw.startsWith('0')) raw = raw.slice(1);
    raw = raw.slice(0, 10);

    let formatted = raw;
    if (raw.length > 3 && raw.length <= 6) {
      formatted = `${raw.slice(0, 3)} ${raw.slice(3)}`;
    } else if (raw.length > 6 && raw.length <= 8) {
      formatted = `${raw.slice(0, 3)} ${raw.slice(3, 6)} ${raw.slice(6)}`;
    } else if (raw.length > 8) {
      formatted = `${raw.slice(0, 3)} ${raw.slice(3, 6)} ${raw.slice(6, 8)} ${raw.slice(8, 10)}`;
    }
    setPhone(formatted);
  };

  // Canlı Destek Formu Gönderme (Oturum Başlatma - Otomatik Mesaj Yok, Tamamen Manuel)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!fullName.trim() || fullName.trim().length < 3) {
      toast.error('Lütfen adınızı ve soyadınızı giriniz.');
      return;
    }
    const cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone.length < 10) {
      toast.error('Lütfen geçerli bir cep telefonu numarası giriniz (5XX...).');
      return;
    }
    if (!consentKvkk) {
      toast.error('Görüşmenin başlatılması için KVKK Aydınlatma Metnini onaylamanız gerekmektedir.');
      return;
    }

    setIsSubmitting(true);
    const fallbackId = `ZS-LIVE-${Math.floor(100000 + Math.random() * 900000)}`;

    try {
      const res = await fetch('/api/zmnsigorta/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source: 'live_support',
          branch: 'canli_yardim',
          branchTitle: 'Canlı Danışma & Destek Talebi',
          fullName: fullName.trim(),
          phone: `+90 ${phone}`,
          notesText: '[CANLI DESTEK MASASI BAŞLADI] Müşteri canlı destek hattına bağlandı, danışman yanıtı bekliyor.',
          marketingConsent: consentMarketing,
          consents: {
            kvkkAydinlatma: true,
            ticariElektronikIleti: consentMarketing,
            kullaniciSozlesmesi: true,
          },
        }),
      });

      const data = await res.json();
      const confirmedLeadId = data && data.success && data.leadId ? data.leadId : fallbackId;

      setLeadId(confirmedLeadId);
      setIsSuccess(true);
      setMessages([]); // Sıfır otomatik mesaj, tamamen temiz manuel alan

      saveSession({
        isOpen: true,
        isSuccess: true,
        leadId: confirmedLeadId,
        assignedAgent,
        fullName: fullName.trim(),
        phone,
        consentMarketing,
        messages: [],
      });

      toast.success('Canlı destek bağlantısı kuruldu. Danışmanınız hatta!');
    } catch (err) {
      setLeadId(fallbackId);
      setIsSuccess(true);
      setMessages([]);

      saveSession({
        isOpen: true,
        isSuccess: true,
        leadId: fallbackId,
        assignedAgent,
        fullName: fullName.trim(),
        phone,
        consentMarketing,
        messages: [],
      });
      toast.success('Canlı destek bağlantısı kuruldu.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Gerçek Zamanlı CRM Senkronizasyonu (Yalnızca Admin/Danışmanın MANUEL olarak girdiği notları canlı sohbete çeker)
  useEffect(() => {
    if (!isSuccess || !leadId) return;

    let isMounted = true;
    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/zmnsigorta/leads?id=${encodeURIComponent(leadId)}&t=${Date.now()}`);
        if (!res.ok) return;
        const data = await res.json();
        if (data.success && data.lead && Array.isArray(data.lead.notes) && isMounted) {
          setMessages((prev) => {
            const existingTexts = new Set(prev.map((m) => m.text.trim()));
            const newNotesToAdd: LiveChatMessage[] = [];

            for (const note of data.lead.notes) {
              const noteText = (note.text || '').trim();
              if (noteText && !existingTexts.has(noteText) && !noteText.startsWith('[CANLI DESTEK')) {
                const isCustomer = note.author?.toLowerCase().includes('müşteri') ||
                                   note.author?.toLowerCase().includes(fullName.toLowerCase());
                newNotesToAdd.push({
                  id: note.id || `crm-${Date.now()}-${Math.random()}`,
                  sender: isCustomer ? 'customer' : 'agent',
                  author: note.author || 'Selin Aydın (Danışman)',
                  text: noteText,
                  time: note.createdAt 
                    ? new Date(note.createdAt).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
                    : new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
                });
              }
            }

            if (newNotesToAdd.length > 0) {
              const merged = [...prev, ...newNotesToAdd];
              saveSession({ messages: merged });
              return merged;
            }
            return prev;
          });
        }
      } catch (e) {
        // Sessiz devam et
      }
    }, 1800);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [isSuccess, leadId, fullName]);

  // Manuel Mesaj Gönderme (Müşteri mesajını CRM'e iletir; otomatik cevap ÜRETİLMEZ, admin beklenir)
  const handleSendMessage = async () => {
    const text = inputMessage.trim();
    if (!text || isSendingMessage) return;

    setInputMessage('');
    setIsSendingMessage(true);

    const nowTime = new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
    const custMsg: LiveChatMessage = {
      id: `msg-cust-${Date.now()}`,
      sender: 'customer',
      author: `${fullName || 'Müşteri'}`,
      text,
      time: nowTime,
    };

    const newHistory = [...messages, custMsg];
    setMessages(newHistory);
    saveSession({ messages: newHistory });

    // CRM Backend'e Müşteri Notu Olarak İlet (Admin ekranına anında düşer)
    try {
      if (leadId) {
        await fetch('/api/zmnsigorta/leads', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: leadId,
            newNote: text,
            noteAuthor: `${fullName} (Müşteri - Canlı Destek)`,
          }),
        });
      }
    } catch (err) {
      console.warn('Mesaj sunucuya iletilemedi:', err);
    } finally {
      setIsSendingMessage(false);
    }
  };

  const handleReset = () => {
    setIsSuccess(false);
    setFullName('');
    setPhone('');
    setConsentMarketing(false);
    setLeadId('');
    setMessages([]);
    setInputMessage('');
    clearSession();
  };

  if (pathname?.startsWith('/zamansigorta/admin')) return null;

  return (
    <>
      {/* ----------------------------------------------------------------- */}
      {/* CANLI YARDIM DANIŞMA PANELİ (POPUP / DRAWER)                      */}
      {/* ----------------------------------------------------------------- */}
      {isOpen && (
        <div 
          className={cn(
            "fixed bottom-5 right-4 sm:bottom-6 sm:right-6 z-[99990] w-[calc(100vw-32px)] sm:w-[420px] bg-white rounded-3xl shadow-[0_24px_70px_rgba(15,23,42,0.28)] border border-slate-200/90 flex flex-col overflow-hidden animate-in zoom-in-95 fade-in duration-200",
            isSuccess ? "h-[620px] max-h-[92vh]" : "max-h-[90vh]"
          )}
          style={{ fontFamily: "var(--font-zaman), var(--font-sans), 'Plus Jakarta Sans', sans-serif" }}
        >
          
          {/* ÜST BAR (Lüks Gece Mavisi Degrade + Danışman Profili) */}
          <div className="relative bg-gradient-to-r from-slate-950 via-slate-900 to-blue-950 text-white p-4 sm:p-4.5 shrink-0 border-b border-white/10">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {/* 2 Danışman Avatarı */}
                <div className="relative flex -space-x-2">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-500 text-white font-black text-xs flex items-center justify-center ring-2 ring-slate-950 shadow-md">
                    SA
                  </div>
                  <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-amber-500 to-rose-500 text-white font-black text-xs flex items-center justify-center ring-2 ring-slate-950 shadow-md">
                    MD
                  </div>
                  <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 ring-2 ring-slate-950" />
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-sm tracking-tight text-white">
                      ZMN Canlı Destek Masası
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-[11px] font-semibold text-emerald-400">
                      {isSuccess ? 'Lisanslı Danışman • Çevrimiçi' : 'Lisanslı Sigorta Danışmanları'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Sağ Eylemler: Doğrudan Arama + Kapat Butonu */}
              <div className="flex items-center gap-1.5">
                <a
                  href="tel:08503000000"
                  className="w-8 h-8 rounded-full bg-emerald-600/80 hover:bg-emerald-600 text-white flex items-center justify-center transition-all cursor-pointer shadow-xs"
                  title="Santrali Direkt Ara (0850 300 00 00)"
                >
                  <Phone className="w-3.5 h-3.5" />
                </a>
                <button
                  type="button"
                  onClick={handleClose}
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white flex items-center justify-center transition-all cursor-pointer"
                  title="Kapat"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Talep Numarası ve Manuel Danışman Rozeti */}
            <div className="mt-3 px-3 py-1.5 rounded-xl bg-white/10 backdrop-blur-md border border-white/10 flex items-center justify-between text-[11px] text-blue-100">
              <div className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                <span className="font-medium">Doğrudan acente kadrosu • Manuel canlı destek</span>
              </div>
              {leadId && (
                <span className="font-mono text-[10px] font-bold bg-blue-500/30 text-blue-200 px-2 py-0.5 rounded-md">
                  {leadId}
                </span>
              )}
            </div>
          </div>

          {/* İÇERİK GÖVDESİ */}
          {isSuccess ? (
            /* =================================================================== */
            /* AKTİF CANLI DESTEK SOHBET ALANI (TAMAMEN MANUEL SÜREÇ)              */
            /* =================================================================== */
            <div className="flex-1 flex flex-col min-h-0 bg-slate-50/50">
              
              {/* Mesaj Listesi */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-4.5 space-y-3">
                
                {/* İzinli Pazarlama Durum Bilgisi Rozeti */}
                <div className={cn(
                  'p-2.5 rounded-2xl text-[11px] font-semibold border flex items-center gap-2 transition-all',
                  consentMarketing
                    ? 'bg-emerald-50/80 border-emerald-200/90 text-emerald-800'
                    : 'bg-amber-50/80 border-amber-200/90 text-amber-800'
                )}>
                  {consentMarketing ? (
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                  )}
                  <div className="leading-tight">
                    <span className="font-bold block">
                      {consentMarketing ? 'İYS İzinli Pazarlama Onaylandı ✅' : 'Yalnızca Destek Talebi İçi İletişim ⚠️'}
                    </span>
                    <span className="text-[10px] font-normal text-slate-500">
                      {consentMarketing 
                        ? 'En avantajlı kampanya ve indirimlerden haberdar edileceksiniz.' 
                        : 'Pazarlama onayı vermediğiniz için numaranıza ticari tanıtım yapılmayacaktır.'}
                    </span>
                  </div>
                </div>

                {/* Henüz mesaj yokken gösterilen sade bağlantı kartı */}
                {messages.length === 0 ? (
                  <div className="py-10 px-4 text-center space-y-3 animate-in fade-in">
                    <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto shadow-xs border border-blue-100/80">
                      <Headphones className="w-6 h-6" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-xs font-black text-slate-800 tracking-tight">
                        Canlı Danışman Masasına Bağlandınız
                      </h4>
                      <p className="text-[11px] text-slate-500 font-medium leading-relaxed max-w-xs mx-auto">
                        Talebiniz acente merkezimize ulaştı. Lisanslı danışmanımız hatta bekliyor. Lütfen sormak istediğiniz konuyu veya araç/konut bilgilerinizi yazınız.
                      </p>
                    </div>
                  </div>
                ) : (
                  /* Mesaj Balonları (Yalnızca Müşteri ve Acente Danışmanının Manuel Mesajları) */
                  messages.map((msg) => {
                    const isCustomer = msg.sender === 'customer';

                    return (
                      <div
                        key={msg.id}
                        className={cn(
                          'flex gap-2 items-end',
                          isCustomer ? 'justify-end' : 'justify-start'
                        )}
                      >
                        {/* Danışman Avatarı */}
                        {!isCustomer && (
                          <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-black text-[10px] flex items-center justify-center shrink-0 shadow-xs mb-1">
                            SA
                          </div>
                        )}

                        <div
                          className={cn(
                            'max-w-[82%] rounded-2xl p-3 sm:p-3.5 text-xs leading-relaxed space-y-1',
                            isCustomer
                              ? 'bg-blue-600 text-white rounded-br-xs shadow-md shadow-blue-600/20'
                              : 'bg-white text-slate-800 rounded-bl-xs border border-slate-200/80 shadow-xs'
                          )}
                        >
                          <div className={cn(
                            'text-[10px] font-bold flex items-center justify-between gap-3',
                            isCustomer ? 'text-blue-100' : 'text-slate-500'
                          )}>
                            <span>{msg.author}</span>
                            <span className="font-mono text-[9px] opacity-75">{msg.time}</span>
                          </div>
                          <p className="whitespace-pre-line font-normal">{msg.text}</p>
                        </div>
                      </div>
                    );
                  })
                )}

                {/* Son mesaj müşteriden ise bekleme göstergesi */}
                {messages.length > 0 && messages[messages.length - 1].sender === 'customer' && (
                  <div className="flex items-center justify-center gap-1.5 py-1 text-[10px] text-slate-400 font-medium animate-in fade-in">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span>Danışman yanıtı bekleniyor...</span>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Alt Mesaj Yazma Girişi */}
              <div className="p-3 bg-white border-t border-slate-200/80 shrink-0 space-y-2">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSendMessage();
                  }}
                  className="flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    placeholder="Danışmana mesajınızı yazın..."
                    className="flex-1 px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-50 focus:bg-white text-xs font-semibold text-slate-800 placeholder:text-slate-400 border border-transparent focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
                  />
                  <button
                    type="submit"
                    disabled={!inputMessage.trim() || isSendingMessage}
                    className="w-10 h-10 rounded-2xl bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white flex items-center justify-center shadow-md shadow-blue-500/20 transition-all cursor-pointer shrink-0"
                    title="Gönder"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>

                <div className="flex items-center justify-between text-[10px] text-slate-400 px-1 pt-0.5">
                  <a href="tel:08503000000" className="hover:text-blue-600 font-bold flex items-center gap-1 transition-colors">
                    <PhoneCall className="w-3 h-3 text-emerald-600" />
                    <span>0850 300 00 00</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="text-slate-400 hover:text-rose-600 flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-2.5 h-2.5" />
                    <span>Görüşmeyi Sıfırla</span>
                  </button>
                </div>
              </div>

            </div>
          ) : (
            /* =================================================================== */
            /* ÖN GÖRÜŞME VE İZİN ALMA FORMU                                       */
            /* =================================================================== */
            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
              <form onSubmit={handleSubmit} className="space-y-3.5">
                
                {/* 1. AD SOYAD */}
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Adınız Soyadınız <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => handleFullNameChange(e.target.value)}
                      placeholder="Örn: Ahmet Yılmaz"
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-2xl bg-slate-50 hover:bg-slate-50/80 focus:bg-white text-xs font-semibold text-slate-800 placeholder:text-slate-400 border border-slate-200/80 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all"
                    />
                  </div>
                </div>

                {/* 2. TELEFON NUMARASI */}
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Cep Telefonunuz <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative flex items-center">
                    <div className="absolute left-3.5 flex items-center gap-1.5 pointer-events-none">
                      <span className="text-xs font-black text-slate-700">🇹🇷 +90</span>
                    </div>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => handlePhoneChange(e.target.value)}
                      placeholder="5XX XXX XX XX"
                      maxLength={14}
                      className="w-full pl-20 pr-3.5 py-2.5 rounded-2xl bg-slate-50 hover:bg-slate-50/80 focus:bg-white text-xs font-bold tracking-wider text-slate-800 placeholder:text-slate-400 border border-slate-200/80 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all font-mono"
                    />
                  </div>
                </div>

                {/* ----------------------------------------------------------------- */}
                {/* 3. HUKUKİ İZİNLER & İZİNLİ PAZARLAMA BÖLÜMÜ (ETK/İYS & KVKK)       */}
                {/* ----------------------------------------------------------------- */}
                <div className="pt-2 border-t border-slate-100 space-y-2.5">
                  
                  {/* Zorunlu KVKK Aydınlatma Onayı */}
                  <label className="flex items-start gap-2.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={consentKvkk}
                      onChange={(e) => setConsentKvkk(e.target.checked)}
                      className="mt-0.5 w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-slate-300"
                    />
                    <span className="text-[11px] text-slate-600 leading-tight">
                      Canlı yardım talebimin karşılanması için kişisel verilerimin işlenmesine ilişkin{' '}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          setShowKvkkModal(true);
                        }}
                        className="text-blue-600 font-bold underline hover:text-blue-700 cursor-pointer"
                      >
                        KVKK Aydınlatma Metnini
                      </button>{' '}
                      okudum ve kabul ediyorum. <span className="text-rose-500 font-bold">*</span>
                    </span>
                  </label>

                  {/* İSTEĞE BAĞLI İZİNLİ PAZARLAMA (6563 ETK / İYS UYUMLU) */}
                  <div className="p-2.5 rounded-2xl bg-slate-50/90 border border-slate-200/80 transition-colors hover:border-blue-200">
                    <label className="flex items-start gap-2.5 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={consentMarketing}
                        onChange={(e) => setConsentMarketing(e.target.checked)}
                        className="mt-0.5 w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-slate-300"
                      />
                      <div>
                        <span className="text-[11px] font-bold text-slate-800 leading-snug block">
                          İzinli Pazarlama ve Kampanya Bildirimi Onayı (İsteğe Bağlı)
                        </span>
                        <p className="text-[10px] text-slate-500 font-normal leading-normal mt-0.5">
                          ZMN Sigorta’nın avantajlı sigorta teklifleri, indirimler ve bilgilendirmeleri için tarafıma SMS ve arama yoluyla ticari elektronik ileti gönderilmesine onay veriyorum (6563 Sayılı ETK & İYS).
                        </p>
                        <span className="inline-block mt-1 text-[9px] font-bold text-slate-400">
                          *İşaretlemezseniz numaranız yalnızca bu destek görüşmesi için kullanılır.
                        </span>
                      </div>
                    </label>
                  </div>

                </div>

                {/* GÖNDER BUTONU */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 hover:from-blue-700 hover:to-indigo-700 text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-lg shadow-blue-600/30 hover:shadow-blue-600/50 active:scale-[0.99] transition-all cursor-pointer disabled:opacity-70"
                >
                  {isSubmitting ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Danışmana Bağlanıyor...</span>
                    </>
                  ) : (
                    <>
                      <PhoneCall className="w-4 h-4" />
                      <span>Canlı Danışmana Bağlan</span>
                    </>
                  )}
                </button>

                {/* Hızlı Arama Notu */}
                <div className="flex items-center justify-between text-[10px] text-slate-400 font-medium px-1">
                  <span>Doğrudan Danışman Desteği</span>
                  <a href="tel:08503000000" className="text-blue-600 font-bold hover:underline">
                    Acil Hat: 0850 300 00 00
                  </a>
                </div>

              </form>
            </div>
          )}

          {/* KVKK AYDINLATMA METNİ ÇEKMECESİ */}
          {showKvkkModal && (
            <div className="absolute inset-0 bg-white z-50 flex flex-col p-5 animate-in slide-in-from-bottom duration-200">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4.5 h-4.5 text-blue-600" />
                  <span className="font-extrabold text-xs text-slate-900 uppercase tracking-wide">
                    Canlı Destek KVKK Aydınlatma Metni
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowKvkkModal(false)}
                  className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto py-3 text-[11px] text-slate-600 space-y-2.5 leading-relaxed pr-1">
                <p>
                  <strong>6698 Sayılı Kişisel Verilerin Korunması Kanunu (KVKK)</strong> uyarınca, veri sorumlusu sıfatıyla <strong>ZMN Sigorta Aracılık Hizmetleri A.Ş.</strong> tarafından canlı yardım kanalımız aracılığıyla paylaştığınız ad, soyad, telefon numarası ve talep notlarınız:
                </p>
                <ul className="list-disc list-inside space-y-1 text-slate-700">
                  <li>Canlı destek görüşmesinin yürütülmesi ve uzman acente danışmanının sizinle iletişim kurması,</li>
                  <li>Talep ettiğiniz branşa ilişkin en uygun fiyat ve teminat tekliflerinin hazırlanması,</li>
                  <li>Sigortacılık mevzuatı ve Türk Ticaret Kanunu (TTK) Md. 82 uyarınca resmi denetim izlerinin 10 yıl süreyle saklanması amacıyla işlenmektedir.</li>
                </ul>
                <p className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-[10px] text-slate-500">
                  <strong>İzinli Pazarlama (İYS) Notu:</strong> İzinli pazarlama onay kutusunu işaretlemediğiniz sürece numaranız yalnızca bu destek talebinin ifası için kullanılacak olup, tarafınıza tanıtım, kampanya ve reklam amaçlı SMS veya arama yapılmayacaktır.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowKvkkModal(false)}
                className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition-all cursor-pointer shadow-md"
              >
                Okudum, Anladım
              </button>
            </div>
          )}

        </div>
      )}
    </>
  );
}
