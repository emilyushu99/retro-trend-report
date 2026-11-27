import React from 'react';

/**
 * Drawn 2D SVG vector fallbacks for all 8 SIDE B hero objects.
 * Rendered ONLY when WebGL is genuinely unavailable on the user's device.
 * Zero placeholder text boxes.
 */
export function SvgObjectFallback({
  slug,
  className = 'h-full w-full max-h-[360px] max-w-[360px]',
}: {
  slug: string;
  className?: string;
}) {
  switch (slug) {
    case 'sideb-mp3-cover':
      return (
        <svg viewBox="0 0 240 320" className={className} role="img" aria-label="클릭 휠 MP3 플레이어">
          <rect x="40" y="16" width="160" height="288" rx="22" fill="#F2F0EB" stroke="#2B2620" strokeWidth="3" />
          <rect x="56" y="34" width="128" height="96" rx="8" fill="#1F2A6B" stroke="#2B2620" strokeWidth="2.5" />
          <rect x="64" y="44" width="112" height="14" rx="2" fill="#FFFFFF" opacity="0.18" />
          <rect x="64" y="66" width="90" height="10" rx="2" fill="#C36E3F" />
          <rect x="64" y="84" width="104" height="8" rx="2" fill="#E8E4DC" opacity="0.65" />
          <rect x="64" y="98" width="84" height="8" rx="2" fill="#E8E4DC" opacity="0.45" />
          <circle cx="120" cy="218" r="56" fill="#E2DFD7" stroke="#2B2620" strokeWidth="2.5" />
          <circle cx="120" cy="218" r="21" fill="#C36E3F" stroke="#2B2620" strokeWidth="2" />
          <text x="120" y="178" textAnchor="middle" fill="#4A4640" fontSize="10" fontWeight="700">MENU</text>
          <text x="120" y="264" textAnchor="middle" fill="#4A4640" fontSize="11" fontWeight="700">▶❚❚</text>
        </svg>
      );

    case 'sideb-retro-meter':
      return (
        <svg viewBox="0 0 320 220" className={className} role="img" aria-label="레트로 적합도 아날로그 VU 미터">
          <rect x="18" y="20" width="284" height="180" rx="18" fill="#EFEBE2" stroke="#2B2620" strokeWidth="3" />
          <rect x="34" y="36" width="252" height="122" rx="10" fill="#FAF4E4" stroke="#2B2620" strokeWidth="2.5" />
          <path d="M 66 132 A 96 96 0 0 1 254 132" fill="none" stroke="#B84A39" strokeWidth="8" strokeLinecap="round" opacity="0.85" />
          <path d="M 118 82 A 96 96 0 0 1 202 82" fill="none" stroke="#C58A28" strokeWidth="8" />
          <path d="M 202 82 A 96 96 0 0 1 254 132" fill="none" stroke="#3E7B4F" strokeWidth="8" strokeLinecap="round" />
          <line x1="160" y1="146" x2="212" y2="74" stroke="#B84A39" strokeWidth="4" strokeLinecap="round" />
          <circle cx="160" cy="146" r="11" fill="#2B2620" />
          <circle cx="52" cy="176" r="6" fill="#C36E3F" />
          <rect x="234" y="170" width="44" height="12" rx="6" fill="#C7C2B8" />
        </svg>
      );

    case 'sideb-tactile-dial':
      return (
        <svg viewBox="0 0 320 220" className={className} role="img" aria-label="촉각 볼륨 다이얼과 스피커">
          <rect x="16" y="22" width="288" height="176" rx="18" fill="#E8E4DC" stroke="#2B2620" strokeWidth="3" />
          <circle cx="106" cy="110" r="62" fill="#D5D7DA" stroke="#2B2620" strokeWidth="3" />
          <circle cx="106" cy="110" r="46" fill="#ECEEEB" stroke="#7A7D82" strokeWidth="2" />
          <line x1="106" y1="110" x2="132" y2="76" stroke="#C36E3F" strokeWidth="5" strokeLinecap="round" />
          <circle cx="234" cy="110" r="48" fill="#262628" stroke="#5A5D64" strokeWidth="3" />
          <circle cx="234" cy="110" r="30" fill="#3B3D42" />
          <circle cx="234" cy="110" r="12" fill="#18191B" />
        </svg>
      );

    case 'sideb-instant-camera':
      return (
        <svg viewBox="0 0 280 280" className={className} role="img" aria-label="즉석 카메라와 폴라로이드">
          <rect x="44" y="34" width="192" height="132" rx="18" fill="#F2EFE8" stroke="#2B2620" strokeWidth="3" />
          <rect x="44" y="96" width="192" height="70" rx="12" fill="#2A2927" />
          <circle cx="140" cy="112" r="38" fill="#18181A" stroke="#D5D7DA" strokeWidth="5" />
          <circle cx="140" cy="112" r="22" fill="#263A4E" />
          <circle cx="132" cy="104" r="6" fill="#A6D4E8" opacity="0.8" />
          <circle cx="198" cy="64" r="12" fill="#C36E3F" stroke="#2B2620" strokeWidth="2" />
          <rect x="66" y="54" width="32" height="20" rx="4" fill="#3A3A3D" />
          {/* Emerging Polaroid */}
          <rect x="82" y="162" width="116" height="102" rx="4" fill="#FAF8F2" stroke="#2B2620" strokeWidth="2.5" />
          <rect x="94" y="172" width="92" height="72" fill="#E6BBA4" />
          <rect x="94" y="172" width="92" height="24" fill="#91A8AB" />
          <circle cx="156" cy="196" r="10" fill="#F9D08B" />
        </svg>
      );

    case 'sideb-palette-fan':
      return (
        <svg viewBox="0 0 300 240" className={className} role="img" aria-label="레트로 팔레트 색상 견본 부채">
          <g transform="translate(150, 195)">
            {[
              { rot: -38, fill: '#3E6B6A' },
              { rot: -19, fill: '#91A8AB' },
              { rot: 0, fill: '#E4C590' },
              { rot: 19, fill: '#C36E3F' },
              { rot: 38, fill: '#2B3A67' },
            ].map((chip) => (
              <g key={chip.rot} transform={`rotate(${chip.rot})`}>
                <rect x="-26" y="-156" width="52" height="162" rx="8" fill="#FAF8F2" stroke="#2B2620" strokeWidth="2.5" />
                <rect x="-20" y="-150" width="40" height="110" rx="4" fill={chip.fill} />
              </g>
            ))}
            <circle cx="0" cy="-12" r="10" fill="#C7A15A" stroke="#2B2620" strokeWidth="2.5" />
          </g>
        </svg>
      );

    case 'sideb-slide-switch':
      return (
        <svg viewBox="0 0 220 196" className={className} role="img" aria-label="레트로 모드 슬라이드 스위치">
          {/* Cream Rounded Outer Frame */}
          <rect x="10" y="12" width="200" height="172" rx="22" fill="#F3ECE0" stroke="#46423C" strokeWidth="2.5" />
          {/* Brushed-Metal Inner Plate */}
          <rect x="24" y="24" width="172" height="148" rx="14" fill="#DCDAD5" stroke="#8C8982" strokeWidth="2" />
          {/* 4 Corner Screws */}
          {[
            [38, 38],
            [182, 38],
            [38, 158],
            [182, 158],
          ].map(([cx, cy], i) => (
            <g key={i}>
              <circle cx={cx} cy={cy} r="5" fill="#B5B2AA" stroke="#6E6B64" strokeWidth="1.2" />
              <line x1={cx - 3} y1={cy - 1.5} x2={cx + 3} y2={cy + 1.5} stroke="#52504A" strokeWidth="1.2" />
            </g>
          ))}
          <text x="110" y="45" textAnchor="middle" fill="#4E4A44" fontSize="11" fontWeight="800" letterSpacing="1">
            RETRO MODE
          </text>
          {/* Round Amber LED */}
          <circle cx="110" cy="68" r="8" fill="#FF8B3D" stroke="#6E6B64" strokeWidth="2" />
          {/* Recessed Black Track + Orange Fill Line */}
          <rect x="46" y="92" width="128" height="36" rx="10" fill="#1A1A1D" />
          <rect x="54" y="107" width="112" height="6" rx="3" fill="#D96831" />
          {/* Chunky Orange Knob with 3 Vertical Grip Ridges */}
          <rect x="116" y="86" width="52" height="48" rx="9" fill="#D96831" stroke="#8A3B16" strokeWidth="2" />
          <rect x="132" y="96" width="3.5" height="28" rx="1.5" fill="#A44519" />
          <rect x="140.5" y="96" width="3.5" height="28" rx="1.5" fill="#A44519" />
          <rect x="149" y="96" width="3.5" height="28" rx="1.5" fill="#A44519" />
          <text x="58" y="154" textAnchor="middle" fill="#4E4A44" fontSize="13" fontWeight="800">OFF</text>
          <text x="162" y="154" textAnchor="middle" fill="#C95820" fontSize="13" fontWeight="800">ON</text>
        </svg>
      );

    case 'sideb-throttle-lever':
      return (
        <svg viewBox="0 0 240 280" className={className} role="img" aria-label="레트로 강도 조절 스로틀 레버">
          <rect x="40" y="20" width="160" height="240" rx="18" fill="#E8E4DC" stroke="#2B2620" strokeWidth="3" />
          <rect x="106" y="48" width="28" height="184" rx="12" fill="#1D1D20" />
          <line x1="68" y1="120" x2="172" y2="120" stroke="#B84A39" strokeWidth="4" strokeDasharray="6 4" />
          <rect x="76" y="138" width="88" height="32" rx="8" fill="#C36E3F" stroke="#2B2620" strokeWidth="2.5" />
          <line x1="90" y1="150" x2="150" y2="150" stroke="#8C3F19" strokeWidth="3" strokeLinecap="round" />
          <line x1="90" y1="158" x2="150" y2="158" stroke="#8C3F19" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'sideb-receipt-printer':
    default:
      return (
        <svg viewBox="0 0 280 260" className={className} role="img" aria-label="영수증 프린터">
          <rect x="86" y="22" width="108" height="114" fill="#FAF8F1" stroke="#2B2620" strokeWidth="2.5" />
          <line x1="102" y1="48" x2="178" y2="48" stroke="#4A4640" strokeWidth="3" />
          <line x1="102" y1="68" x2="168" y2="68" stroke="#8A847A" strokeWidth="2.5" />
          <line x1="102" y1="86" x2="174" y2="86" stroke="#8A847A" strokeWidth="2.5" />
          <rect x="38" y="124" width="204" height="106" rx="18" fill="#EFEBE2" stroke="#2B2620" strokeWidth="3" />
          <rect x="72" y="124" width="136" height="12" rx="4" fill="#1E1E1E" />
          <circle cx="212" cy="156" r="7" fill="#3E7B4F" />
          <rect x="58" y="196" width="164" height="14" rx="5" fill="#D5D0C6" />
        </svg>
      );
  }
}
