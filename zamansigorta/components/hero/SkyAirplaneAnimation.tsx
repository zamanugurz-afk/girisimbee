'use client';

import React from 'react';

export function SkyAirplaneAnimation() {
  return (
    <div className="absolute top-[calc(0.5rem+1cm)] sm:top-[calc(1rem+1cm)] lg:top-[calc(1.75rem+1cm)] inset-x-0 h-32 pointer-events-none overflow-hidden z-15 select-none">
      <style>{`
        /* UÇAĞIN GÖKYÜZÜ UÇUŞ ROTASI (Akıcı, Sakin ve Kesintisiz) */
        @keyframes airplaneFlightCycle {
          0% {
            transform: translate3d(-340px, 12px, 0) rotate(-1deg);
            opacity: 0;
          }
          2% {
            opacity: 1;
          }
          96% {
            opacity: 1;
          }
          100% {
            transform: translate3d(calc(100vw + 340px), -10px, 0) rotate(-0.5deg);
            opacity: 0;
          }
        }

        /* Kuyruk Flaşör Işığı (Kırmızı Strobe / Beacon) */
        @keyframes planeBeaconBlink {
          0%, 100% { opacity: 0.25; transform: scale(0.85); }
          50% { opacity: 1; transform: scale(1.4); filter: drop-shadow(0 0 5px #EF4444); }
        }

        /* Jet Dumanı Puf Yayılım Animasyonları (Geriye Dalgalanan Buhar) */
        @keyframes jetSmokePuffAnim1 {
          0% { transform: scale(0.7) translate(0, 0); opacity: 0.85; }
          50% { transform: scale(1.15) translate(-15px, -1px); opacity: 0.6; }
          100% { transform: scale(1.5) translate(-35px, -2px); opacity: 0.1; }
        }

        @keyframes jetSmokePuffAnim2 {
          0% { transform: scale(0.6) translate(0, 0); opacity: 0.9; }
          50% { transform: scale(1.1) translate(-18px, 1px); opacity: 0.55; }
          100% { transform: scale(1.6) translate(-40px, 2px); opacity: 0.05; }
        }

        @keyframes jetLinePulse {
          0%, 100% { opacity: 0.7; }
          50% { opacity: 0.95; }
        }

        .airplane-flight-track {
          animation: airplaneFlightCycle 22s linear -5s infinite;
          will-change: transform;
        }

        .beacon-blinker {
          animation: planeBeaconBlink 1.2s ease-in-out infinite;
        }

        .smoke-puff-1 {
          animation: jetSmokePuffAnim1 2s ease-out infinite;
          transform-origin: center center;
        }

        .smoke-puff-2 {
          animation: jetSmokePuffAnim2 2.4s ease-out infinite 0.5s;
          transform-origin: center center;
        }

        .smoke-line-pulse {
          animation: jetLinePulse 3s ease-in-out infinite;
        }
      `}</style>

      {/* SÜZÜLEN KIRMIZI-BEYAZ YOLCU UÇAĞI VE JET DUMANI (KÜÇÜLTÜLMÜŞ & ZARİF YÜKSEK İRTİFA) */}
      <div className="airplane-flight-track absolute top-0 left-0 flex items-center transform scale-[0.38] origin-left opacity-80">
        <svg
          width="400"
          height="100"
          viewBox="0 0 400 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="overflow-visible"
        >
          <defs>
            {/* Gövde 3D Degrade */}
            <linearGradient id="fuselage3D" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="55%" stopColor="#FFFFFF" />
              <stop offset="85%" stopColor="#F8FAFC" />
              <stop offset="100%" stopColor="#E2E8F0" />
            </linearGradient>

            {/* Türk Bayrağı Kırmızı Kuyruk Degradesi (UÇAKTA TEK RENKLİ ALAN) */}
            <linearGradient id="planeTailTurkishRedGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#EF4444" />
              <stop offset="50%" stopColor="#DC2626" />
              <stop offset="100%" stopColor="#991B1B" />
            </linearGradient>

            {/* Gövde Çizgisi Monokrom Koyu Füme Degrade */}
            <linearGradient id="planeCheatlineSlateGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#475569" />
              <stop offset="50%" stopColor="#334155" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>

            {/* Kanat Metalik Degradesi */}
            <linearGradient id="wingGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="60%" stopColor="#F1F5F9" />
              <stop offset="100%" stopColor="#CBD5E1" />
            </linearGradient>

            {/* Puf Duman Radyal Degrade */}
            <radialGradient id="smokePuffGrad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
              <stop offset="50%" stopColor="#F1F5F9" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#E0F2FE" stopOpacity="0" />
            </radialGradient>

            {/* Contrail Çizgisel Buhar Degradesi */}
            <linearGradient id="smokeLineGrad" x1="1" y1="0" x2="0" y2="0">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
              <stop offset="30%" stopColor="#FFFFFF" stopOpacity="0.75" />
              <stop offset="70%" stopColor="#E0F2FE" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#E0F2FE" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* 1. JET MOTORU DUMANI VE BUHAR İZİ (MOTOR ÇIKIŞINA DOĞRUDAN BAĞLI) */}
          <g id="jetSmokeGroup" transform="translate(332, 63.5)">
            {/* Sürekli Çizgisel Buhar Hattı (Contrail) */}
            <g className="smoke-line-pulse">
              <line
                x1="0"
                y1="0"
                x2="-240"
                y2="0"
                stroke="url(#smokeLineGrad)"
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeDasharray="24 8"
              />
              <line
                x1="-10"
                y1="3"
                x2="-190"
                y2="3"
                stroke="url(#smokeLineGrad)"
                strokeWidth="3"
                strokeLinecap="round"
                strokeDasharray="16 10"
                opacity="0.6"
              />
            </g>

            {/* Canlı Puf Duman Kabarcıkları (Geriye doğru büyüyen ve yayılan bulutlar) */}
            <g className="smoke-puff-1">
              <circle cx="-10" cy="0" r="6" fill="url(#smokePuffGrad)" />
              <circle cx="-42" cy="1.5" r="10.5" fill="url(#smokePuffGrad)" />
              <circle cx="-88" cy="1.5" r="16" fill="url(#smokePuffGrad)" />
              <circle cx="-150" cy="1" r="23" fill="url(#smokePuffGrad)" />
            </g>
            <g className="smoke-puff-2">
              <circle cx="-24" cy="-1.5" r="8" fill="url(#smokePuffGrad)" />
              <circle cx="-62" cy="-2.5" r="13" fill="url(#smokePuffGrad)" />
              <circle cx="-115" cy="-1.5" r="19" fill="url(#smokePuffGrad)" />
              <circle cx="-185" cy="0" r="26" fill="url(#smokePuffGrad)" />
            </g>
          </g>

          {/* 2. ANATOMİK VE BÜTÜNLEŞİK YOLCU UÇAĞI (Yalnızca Kuyruk Türk Bayrağı Kırmızı-Beyaz) */}
          <g id="airlinerPlane" transform="translate(225, 20)">
            {/* A) ARKA YATAY STABİLİZATÖR KANATÇIĞI (TAILPLANE - KUYRUK KONİSİ ALTINDA) */}
            <polygon
              points="28,29 8,24 16,24 35,28"
              fill="#E2E8F0"
              stroke="#334155"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />

            {/* B) DİKEY KUYRUK KANADI (UÇAĞIN TEK RENKLİ ALANI: TÜRK BAYRAĞI KIRMIZI-BEYAZ) */}
            <path
              d="M 22,27.5 L 36,4.5 L 48,4.5 L 66,22 C 72,24.5 78,25.5 84,25.5 L 22,27.5 Z"
              fill="url(#planeTailTurkishRedGrad)"
              stroke="#991B1B"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            {/* Kuyrukta Beyaz Ay-Yıldız Motifi (Kırmızı Zemin Üzerinde) */}
            <g transform="translate(42, 13)">
              <circle cx="0" cy="0" r="3.4" fill="#FFFFFF" />
              <circle cx="1.0" cy="0" r="2.7" fill="#DC2626" />
              <polygon
                points="2.2,-1.1 3.0,0 2.0,0.4 3.2,0.9 2.2,1.9 3.8,1.1 4.7,2.0 4.5,0.5 5.8,0 4.5,-0.5 4.7,-2.0 3.8,-1.1"
                fill="#FFFFFF"
              />
            </g>
            {/* Kuyruk Tepe Flaşör Işığı */}
            <circle cx="37" cy="4.5" r="1.6" fill="#FFFFFF" className="beacon-blinker" />

            {/* C) ANA GÖVDE (FUSELAGE) - AKICI, AERODİNAMİK VE DOLGUN YOLCU UÇAĞI FORMU */}
            <path
              d="M 18,28 C 30,27 125,24 154,24 C 166,24 173,27 171,31 C 167,37 152,41 125,41 C 80,41 38,39 24,31 C 18,29 18,28 18,28 Z"
              fill="url(#fuselage3D)"
              stroke="#334155"
              strokeWidth="1.7"
              strokeLinejoin="round"
            />

            {/* Kurumsal Gövde Şeridi (Monokrom Koyu Çizgi) */}
            <path
              d="M 20,30 C 60,30 120,28 158,30 C 166,31 169,33 165,34 C 152,35 120,34 20,31.5 Z"
              fill="url(#planeCheatlineSlateGrad)"
            />

            {/* Kokpit Ön Camı */}
            <path
              d="M 159,26 C 165,27 168,29 165,31 C 159,31 155,30 153,28 Z"
              fill="#1E293B"
              stroke="#0F172A"
              strokeWidth="0.9"
              strokeLinejoin="round"
            />
            <line
              x1="157"
              y1="27.5"
              x2="163"
              y2="29.5"
              stroke="#FFFFFF"
              strokeWidth="0.8"
              strokeLinecap="round"
            />

            {/* Yolcu Pencereleri (Siyah-Beyaz Çizgi Sanatına Uygun Koyu Antrasit Tonu) */}
            <g fill="#1E293B" opacity="0.85">
              <rect x="146" y="28" width="2.4" height="3.2" rx="1.2" />
              <rect x="138" y="28" width="2.4" height="3.2" rx="1.2" />
              <rect x="130" y="28" width="2.4" height="3.2" rx="1.2" />
              <rect x="122" y="28" width="2.4" height="3.2" rx="1.2" />
              <rect x="114" y="28" width="2.4" height="3.2" rx="1.2" />
              <rect x="106" y="28" width="2.4" height="3.2" rx="1.2" />
              <rect x="98" y="28" width="2.4" height="3.2" rx="1.2" />
              <rect x="90" y="28" width="2.4" height="3.2" rx="1.2" />
              <rect x="82" y="28" width="2.4" height="3.2" rx="1.2" />
              <rect x="74" y="28" width="2.4" height="3.2" rx="1.2" />
            </g>

            {/* D) ANA KANAT (GÖVDEYLE KUSURSUZ ENTEGRE) */}
            <g id="mainWingGroup">
              <path
                d="M 132,36 C 122,36 100,38 78,56 C 76,57 73,56 73,54 L 76,45 L 102,36 L 148,34 Z"
                fill="url(#wingGrad)"
                stroke="#334155"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              {/* Kanat Ucu Dikmesi (Monokrom Açık Gri / Çizgi Sanatı) */}
              <polygon
                points="78,56 73,47 77,47 81,56"
                fill="#CBD5E1"
                stroke="#334155"
                strokeWidth="1"
                strokeLinejoin="round"
              />
              {/* Kanat Ucu Işığı (Beyaz Strobe) */}
              <circle cx="75" cy="52" r="1.6" fill="#E2E8F0" />
            </g>

            {/* E) JET TURBOFAN MOTORU (Siyah-Beyaz Çizgi Sanatı) */}
            <g id="turbofanEngine" transform="translate(106, 34)">
              {/* Motor Pylon Askısı */}
              <polygon points="6,0 13,0 11,5 5,5" fill="#64748B" stroke="#334155" strokeWidth="0.8" />
              {/* Motor Dış Kaportası */}
              <rect
                x="0"
                y="4"
                width="23"
                height="11"
                rx="4"
                fill="url(#fuselage3D)"
                stroke="#334155"
                strokeWidth="1.4"
              />
              {/* Koyu Çizgi Motor Şeridi */}
              <line x1="2" y1="8.5" x2="21" y2="8.5" stroke="#334155" strokeWidth="1.6" />
              {/* Ön Hava Girişi */}
              <ellipse cx="21.5" cy="9.5" rx="2" ry="4.5" fill="#E2E8F0" stroke="#334155" strokeWidth="1.1" />
              <ellipse cx="21.5" cy="9.5" rx="0.9" ry="2.2" fill="#0F172A" />
              <circle cx="21.5" cy="9.5" r="0.6" fill="#FFFFFF" />
              {/* Arka Egzoz Çıkışı */}
              <ellipse cx="1.2" cy="9.5" rx="1.3" ry="3.5" fill="#1E293B" stroke="#0F172A" strokeWidth="1" />
              <ellipse cx="0" cy="9.5" rx="0.8" ry="1.8" fill="#475569" opacity="0.6" />
            </g>
          </g>
        </svg>
      </div>
    </div>
  );
}
