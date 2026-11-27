/**
 * 5 Flat Illustrated Default Photos encoded as inline SVG data URIs.
 * Zero external URLs, zero network failures, zero text inside illustrations.
 */

function toSvgDataUri(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

export const DEFAULT_PHOTOS = {
  /** 1. 바다 (sea + sun) */
  sea: toSvgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#CBE0EA"/>
          <stop offset="62%" stop-color="#F5DFC6"/>
          <stop offset="100%" stop-color="#F2C7A4"/>
        </linearGradient>
        <linearGradient id="water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#7EA6B8"/>
          <stop offset="100%" stop-color="#4A7387"/>
        </linearGradient>
      </defs>
      <rect width="600" height="270" fill="url(#sky)"/>
      <circle cx="430" cy="128" r="54" fill="#F4A261" opacity="0.92"/>
      <circle cx="430" cy="128" r="78" fill="#F4A261" opacity="0.22"/>
      <ellipse cx="160" cy="96" rx="68" ry="20" fill="#FFF9F0" opacity="0.72"/>
      <ellipse cx="210" cy="108" rx="46" ry="15" fill="#FFF9F0" opacity="0.65"/>
      <rect y="255" width="600" height="195" fill="url(#water)"/>
      <ellipse cx="430" cy="285" rx="74" ry="8" fill="#F7D1A1" opacity="0.55"/>
      <ellipse cx="430" cy="316" rx="52" ry="6" fill="#F7D1A1" opacity="0.45"/>
      <ellipse cx="430" cy="348" rx="34" ry="5" fill="#F7D1A1" opacity="0.35"/>
      <path d="M0 375 Q150 356 300 376 T600 370 L600 450 L0 450 Z" fill="#E8D2B5"/>
      <path d="M0 374 Q150 355 300 375 T600 369 L600 385 Q450 392 300 389 T0 388 Z" fill="#FBF5EB" opacity="0.7"/>
    </svg>
  `),

  /** 2. 산 (mountains + sun) */
  mountain: toSvgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450">
      <defs>
        <linearGradient id="msky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#D7E6EE"/>
          <stop offset="100%" stop-color="#F6E6D2"/>
        </linearGradient>
      </defs>
      <rect width="600" height="450" fill="url(#msky)"/>
      <circle cx="465" cy="108" r="46" fill="#E89A63"/>
      <circle cx="465" cy="108" r="68" fill="#E89A63" opacity="0.18"/>
      <path d="M-20 330 L165 150 L340 330 Z" fill="#9EB3B5"/>
      <path d="M180 340 L370 132 L570 340 Z" fill="#7D9699"/>
      <path d="M370 132 L416 184 L388 194 L370 174 L344 196 L326 182 Z" fill="#FBF7F0" opacity="0.88"/>
      <path d="M-10 370 L125 220 L275 370 Z" fill="#637D73"/>
      <path d="M260 385 L445 208 L620 385 Z" fill="#526B62"/>
      <rect y="352" width="600" height="98" fill="#8D9E7A"/>
      <path d="M0 392 Q200 365 400 395 T600 386 L600 450 L0 450 Z" fill="#6E825E"/>
    </svg>
  `),

  /** 3. 골목 (alley with houses) */
  alley: toSvgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450">
      <rect width="600" height="450" fill="#F0DFC8"/>
      <rect width="600" height="220" fill="#D5E2E8"/>
      <circle cx="305" cy="110" r="34" fill="#F6C88F"/>
      <!-- Left Warm Houses -->
      <polygon points="0,95 190,175 190,360 0,435" fill="#D9A78B"/>
      <polygon points="0,78 196,166 190,180 0,98" fill="#9A5D44"/>
      <rect x="44" y="182" width="46" height="62" fill="#FBF4E6"/>
      <rect x="114" y="210" width="38" height="50" fill="#FBF4E6"/>
      <rect x="48" y="290" width="48" height="96" fill="#6D4B3B"/>
      <!-- Right Cool-Warm Houses -->
      <polygon points="600,82 404,174 404,358 600,435" fill="#E3CEB4"/>
      <polygon points="600,66 398,166 404,178 600,86" fill="#6D7A6E"/>
      <rect x="450" y="198" width="44" height="54" fill="#FFF8EC"/>
      <rect x="512" y="176" width="48" height="60" fill="#FFF8EC"/>
      <rect x="478" y="288" width="52" height="96" fill="#8C5A3C"/>
      <!-- Perspective Alley Road -->
      <polygon points="190,358 404,358 600,450 0,450" fill="#B5A99B"/>
      <polygon points="274,358 320,358 358,450 238,450" fill="#CFC4B6" opacity="0.65"/>
      <!-- Warm Overhead Wire -->
      <path d="M0 120 Q300 205 600 112" fill="none" stroke="#5A524C" stroke-width="2.5" opacity="0.6"/>
      <path d="M0 144 Q300 222 600 136" fill="none" stroke="#5A524C" stroke-width="1.8" opacity="0.45"/>
    </svg>
  `),

  /** 4. 겨울 산책 (snow + trees) */
  winter: toSvgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450">
      <defs>
        <linearGradient id="wsky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#CBD8E3"/>
          <stop offset="100%" stop-color="#EDF2F6"/>
        </linearGradient>
      </defs>
      <rect width="600" height="450" fill="url(#wsky)"/>
      <circle cx="155" cy="108" r="38" fill="#FFFBF2"/>
      <!-- Rolling Snow Hills -->
      <path d="M0 300 Q160 250 320 295 T600 285 L600 450 L0 450 Z" fill="#E3EAF0"/>
      <path d="M0 342 Q200 315 390 352 T600 340 L600 450 L0 450 Z" fill="#F8FAFC"/>
      <!-- Pine Trees -->
      <g fill="#5B746C">
        <polygon points="118,175 74,315 162,315"/>
        <polygon points="118,145 84,245 152,245"/>
        <polygon points="440,160 392,312 488,312"/>
        <polygon points="440,126 404,234 476,234"/>
        <polygon points="518,210 482,320 554,320"/>
      </g>
      <g fill="#7A5E4B">
        <rect x="111" y="315" width="14" height="32"/>
        <rect x="433" y="312" width="14" height="36"/>
        <rect x="513" y="320" width="10" height="24"/>
      </g>
      <!-- Snow Caps & Snowflakes -->
      <polygon points="118,145 103,188 133,188" fill="#FFFFFF" opacity="0.88"/>
      <polygon points="440,126 423,174 457,174" fill="#FFFFFF" opacity="0.88"/>
      <g fill="#FFFFFF" opacity="0.9">
        <circle cx="240" cy="110" r="4"/>
        <circle cx="310" cy="152" r="3.5"/>
        <circle cx="365" cy="96" r="4.5"/>
        <circle cx="275" cy="215" r="3"/>
        <circle cx="205" cy="188" r="3.5"/>
        <circle cx="495" cy="124" r="3.5"/>
        <circle cx="72" cy="148" r="3"/>
      </g>
    </svg>
  `),

  /** 5. 여름 (beach umbrella) */
  summer: toSvgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450">
      <rect width="600" height="215" fill="#C7E4EC"/>
      <circle cx="120" cy="92" r="40" fill="#F8CE7D"/>
      <rect y="205" width="600" height="105" fill="#77B1C2"/>
      <path d="M0 300 Q180 284 360 302 T600 295 L600 450 L0 450 Z" fill="#F0D8B4"/>
      <path d="M0 296 Q180 280 360 298 T600 291 L600 310 Q420 316 240 312 T0 310 Z" fill="#FFFFFF" opacity="0.72"/>
      <!-- Umbrella Shadow -->
      <ellipse cx="365" cy="396" rx="108" ry="20" fill="#D4B58D"/>
      <!-- Umbrella Pole -->
      <line x1="355" y1="168" x2="342" y2="392" stroke="#6E5442" stroke-width="8" stroke-linecap="round"/>
      <!-- Striped Beach Umbrella Canopy -->
      <path d="M206 238 C226 146, 488 148, 502 246 Z" fill="#D96B43"/>
      <path d="M276 241 C286 168, 412 164, 428 244 Z" fill="#FBF5EA"/>
      <path d="M342 243 C348 182, 368 182, 376 243 Z" fill="#E9B45B"/>
      <circle cx="355" cy="164" r="7" fill="#6E5442"/>
      <!-- Beach Towel -->
      <polygon points="150,368 286,356 306,412 164,426" fill="#5D8AA0"/>
      <polygon points="156,386 292,374 297,390 160,402" fill="#FBF5EA"/>
    </svg>
  `),
} as const;

export const SAFE_DEFAULT_PHOTO = DEFAULT_PHOTOS.sea;

export function handleImgFallback(
  e: React.SyntheticEvent<HTMLImageElement>,
  fallback: string = SAFE_DEFAULT_PHOTO
) {
  const img = e.currentTarget;
  if (img.dataset.fallbackApplied === '1') return;
  img.dataset.fallbackApplied = '1';
  img.src = fallback;
}
