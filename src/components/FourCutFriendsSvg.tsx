import React from 'react';

export type FourCutPose = 1 | 2 | 3 | 4;

export const FOURCUT_POSE_BG: Record<FourCutPose, string> = {
  1: '#F3D9D2',
  2: '#DCE6E4',
  3: '#F0E5D2',
  4: '#E7D9C3',
};

/**
 * Simple flat geometric SVG photo-booth bust shots of 2 friends (no real faces, no text).
 *   - Fixed portrait 3:4 viewBox (0 0 300 400) with preserveAspectRatio="xMidYMid meet".
 *   - Both people stand side by side, centered horizontally (~80% width, generous margins).
 *   - Whole heads (including Friend B's top bun & Pose 3 heart arms/ribbon) sit in upper half;
 *     shoulders and upper bodies crop cleanly ONLY at the bottom edge (y = 400).
 *   - 4 poses:
 *       1) 둘이 나란히 정면, 웃는 얼굴
 *       2) 둘이 손으로 브이(V)
 *       3) 머리를 맞대고 팔로 하트 (ribbon headband on left friend)
 *       4) 한 명은 볼 부풀리기, 한 명은 윙크
 */
export function FourCutFriendsSvg({
  pose,
  className = 'h-full w-full',
}: {
  pose: FourCutPose;
  className?: string;
}) {
  const bg = FOURCUT_POSE_BG[pose];

  return (
    <svg
      viewBox="0 0 300 400"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      aria-hidden="true"
    >
      {/* Plain pastel photo-booth backdrop */}
      <rect width="300" height="400" fill={bg} />
      {/* Subtle photo-booth floor/bottom tone */}
      <rect x="0" y="346" width="300" height="54" fill="rgba(43,38,32,0.035)" />

      {pose === 1 && (
        <g>
          {/* ── POSE 1: Side-by-side front smiling ── */}
          {/* Friend A (Left): Short bob, #F2C9A5 skin, #91A8AB top */}
          <path d="M 32 400 L 42 292 Q 92 272 142 292 L 150 400 Z" fill="#91A8AB" />
          {/* Collar accent */}
          <path d="M 74 282 Q 92 302 110 282" fill="none" stroke="#F8F5EE" strokeWidth="5" strokeLinecap="round" />
          {/* Short bob hair back */}
          <path d="M 46 198 C 42 124, 142 124, 138 198 L 143 254 L 41 254 Z" fill="#3A2D28" />
          {/* Neck & Head */}
          <rect x="81" y="242" width="22" height="42" rx="10" fill="#F2C9A5" />
          <circle cx="92" cy="196" r="44" fill="#F2C9A5" />
          {/* Bob bangs */}
          <path d="M 49 186 C 54 142, 130 142, 135 186 C 116 171, 68 171, 49 186 Z" fill="#3A2D28" />
          {/* Cheeks, Eyes, Smile */}
          <circle cx="67" cy="208" r="7" fill="#E99A8D" opacity="0.52" />
          <circle cx="117" cy="208" r="7" fill="#E99A8D" opacity="0.52" />
          <circle cx="77" cy="196" r="4.8" fill="#2B221D" />
          <circle cx="107" cy="196" r="4.8" fill="#2B221D" />
          <path d="M 81 214 Q 92 225 103 214" fill="none" stroke="#2B221D" strokeWidth="4.2" strokeLinecap="round" />

          {/* Friend B (Right): Round bun, #D9A27C skin, #C36E3F top */}
          <path d="M 150 400 L 158 292 Q 208 272 258 292 L 268 400 Z" fill="#C36E3F" />
          <path d="M 190 282 Q 208 302 226 282" fill="none" stroke="#FAF2E4" strokeWidth="5" strokeLinecap="round" />
          {/* Round top bun (fully inside frame with generous top margin!) */}
          <circle cx="208" cy="126" r="24" fill="#2E2521" />
          <path d="M 188 144 Q 208 136 228 144" fill="none" stroke="#E7C27A" strokeWidth="4" strokeLinecap="round" />
          {/* Hair back */}
          <circle cx="208" cy="190" r="49" fill="#2E2521" />
          {/* Neck & Head */}
          <rect x="197" y="242" width="22" height="42" rx="10" fill="#D9A27C" />
          <circle cx="208" cy="196" r="44" fill="#D9A27C" />
          {/* Parted fringe */}
          <path d="M 165 186 C 172 142, 244 142, 251 186 C 230 168, 186 168, 165 186 Z" fill="#2E2521" />
          {/* Cheeks, Eyes, Smile */}
          <circle cx="183" cy="208" r="7" fill="#D97E6A" opacity="0.48" />
          <circle cx="233" cy="208" r="7" fill="#D97E6A" opacity="0.48" />
          <circle cx="193" cy="196" r="4.8" fill="#2B221D" />
          <circle cx="223" cy="196" r="4.8" fill="#2B221D" />
          <path d="M 197 214 Q 208 225 219 214" fill="none" stroke="#2B221D" strokeWidth="4.2" strokeLinecap="round" />
        </g>
      )}

      {pose === 2 && (
        <g>
          {/* ── POSE 2: Both holding V-sign hands ── */}
          {/* Friend A (Left) */}
          <path d="M 32 400 L 42 292 Q 92 272 142 292 L 150 400 Z" fill="#91A8AB" />
          <path d="M 46 198 C 42 124, 142 124, 138 198 L 143 254 L 41 254 Z" fill="#3A2D28" />
          <rect x="81" y="242" width="22" height="42" rx="10" fill="#F2C9A5" />
          <circle cx="92" cy="196" r="44" fill="#F2C9A5" />
          <path d="M 49 186 C 54 142, 130 142, 135 186 C 116 171, 68 171, 49 186 Z" fill="#3A2D28" />
          <circle cx="67" cy="208" r="7" fill="#E99A8D" opacity="0.52" />
          <circle cx="117" cy="208" r="7" fill="#E99A8D" opacity="0.52" />
          <circle cx="77" cy="196" r="4.8" fill="#2B221D" />
          <circle cx="107" cy="196" r="4.8" fill="#2B221D" />
          <path d="M 80 213 Q 92 226 104 213" fill="none" stroke="#2B221D" strokeWidth="4.2" strokeLinecap="round" />

          {/* Friend A raised arm + V-sign hand (fully inside left margin!) */}
          <path d="M 52 326 L 44 274" stroke="#91A8AB" strokeWidth="18" strokeLinecap="round" />
          <g transform="translate(30, 224)">
            <rect x="4" y="26" width="24" height="26" rx="10" fill="#F2C9A5" />
            <line x1="11" y1="30" x2="2" y2="2" stroke="#F2C9A5" strokeWidth="8.5" strokeLinecap="round" />
            <line x1="21" y1="30" x2="31" y2="4" stroke="#F2C9A5" strokeWidth="8.5" strokeLinecap="round" />
          </g>

          {/* Friend B (Right) */}
          <path d="M 150 400 L 158 292 Q 208 272 258 292 L 268 400 Z" fill="#C36E3F" />
          <circle cx="208" cy="126" r="24" fill="#2E2521" />
          <circle cx="208" cy="190" r="49" fill="#2E2521" />
          <rect x="197" y="242" width="22" height="42" rx="10" fill="#D9A27C" />
          <circle cx="208" cy="196" r="44" fill="#D9A27C" />
          <path d="M 165 186 C 172 142, 244 142, 251 186 C 230 168, 186 168, 165 186 Z" fill="#2E2521" />
          <circle cx="183" cy="208" r="7" fill="#D97E6A" opacity="0.48" />
          <circle cx="233" cy="208" r="7" fill="#D97E6A" opacity="0.48" />
          <circle cx="193" cy="196" r="4.8" fill="#2B221D" />
          <circle cx="223" cy="196" r="4.8" fill="#2B221D" />
          <path d="M 196 213 Q 208 226 220 213" fill="none" stroke="#2B221D" strokeWidth="4.2" strokeLinecap="round" />

          {/* Friend B raised arm + V-sign hand (fully inside right margin!) */}
          <path d="M 248 326 L 256 274" stroke="#C36E3F" strokeWidth="18" strokeLinecap="round" />
          <g transform="translate(238, 224)">
            <rect x="4" y="26" width="24" height="26" rx="10" fill="#D9A27C" />
            <line x1="11" y1="30" x2="1" y2="4" stroke="#D9A27C" strokeWidth="8.5" strokeLinecap="round" />
            <line x1="21" y1="30" x2="30" y2="2" stroke="#D9A27C" strokeWidth="8.5" strokeLinecap="round" />
          </g>
        </g>
      )}

      {pose === 3 && (
        <g>
          {/* ── POSE 3: Heads leaning together + arms raised forming big heart + ribbon headband ── */}
          {/* Big Heart Arms Arc (well inside x=30..270 and y=62..310) */}
          <path
            d="M 66 306 C 18 190, 68 62, 150 112"
            fill="none"
            stroke="#91A8AB"
            strokeWidth="22"
            strokeLinecap="round"
          />
          <path
            d="M 234 306 C 282 190, 232 62, 150 112"
            fill="none"
            stroke="#C36E3F"
            strokeWidth="22"
            strokeLinecap="round"
          />
          {/* Hands meeting at heart center dip */}
          <circle cx="143" cy="111" r="11" fill="#F2C9A5" />
          <circle cx="157" cy="111" r="11" fill="#D9A27C" />

          {/* Bodies */}
          <path d="M 44 400 L 54 294 Q 102 276 146 296 L 152 400 Z" fill="#91A8AB" />
          <path d="M 148 400 L 154 296 Q 198 276 246 294 L 256 400 Z" fill="#C36E3F" />

          {/* Friend A leaning gently right + red ribbon headband */}
          <g transform="rotate(8 106 218)">
            <path d="M 62 214 C 58 148, 152 148, 148 214 L 152 266 L 58 266 Z" fill="#3A2D28" />
            <rect x="96" y="250" width="20" height="36" rx="9" fill="#F2C9A5" />
            <circle cx="106" cy="212" r="41" fill="#F2C9A5" />
            <path d="M 66 203 C 71 162, 141 162, 146 203 C 128 189, 84 189, 66 203 Z" fill="#3A2D28" />
            {/* Ribbon Headband */}
            <path d="M 70 180 Q 106 160 142 180" fill="none" stroke="#D95D52" strokeWidth="7" strokeLinecap="round" />
            <polygon points="106,168 88,154 88,176" fill="#D95D52" />
            <polygon points="106,168 124,154 124,176" fill="#D95D52" />
            <circle cx="106" cy="168" r="5.5" fill="#F9D5CE" />
            <circle cx="83" cy="222" r="6.5" fill="#E99A8D" opacity="0.55" />
            <circle cx="129" cy="222" r="6.5" fill="#E99A8D" opacity="0.55" />
            <circle cx="92" cy="212" r="4.5" fill="#2B221D" />
            <circle cx="120" cy="212" r="4.5" fill="#2B221D" />
            <path d="M 96 228 Q 106 238 116 228" fill="none" stroke="#2B221D" strokeWidth="4" strokeLinecap="round" />
          </g>

          {/* Friend B leaning gently left */}
          <g transform="rotate(-8 194 218)">
            <circle cx="194" cy="148" r="21" fill="#2E2521" />
            <circle cx="194" cy="206" r="46" fill="#2E2521" />
            <rect x="184" y="250" width="20" height="36" rx="9" fill="#D9A27C" />
            <circle cx="194" cy="212" r="41" fill="#D9A27C" />
            <path d="M 154 202 C 160 162, 228 162, 234 202 C 214 186, 174 186, 154 202 Z" fill="#2E2521" />
            <circle cx="171" cy="222" r="6.5" fill="#D97E6A" opacity="0.5" />
            <circle cx="217" cy="222" r="6.5" fill="#D97E6A" opacity="0.5" />
            <circle cx="180" cy="212" r="4.5" fill="#2B221D" />
            <circle cx="208" cy="212" r="4.5" fill="#2B221D" />
            <path d="M 184 228 Q 194 238 204 228" fill="none" stroke="#2B221D" strokeWidth="4" strokeLinecap="round" />
          </g>
        </g>
      )}

      {pose === 4 && (
        <g>
          {/* ── POSE 4: Left friend puffing cheeks, Right friend winking ── */}
          {/* Friend A (puffed cheeks) */}
          <path d="M 32 400 L 42 292 Q 92 272 142 292 L 150 400 Z" fill="#91A8AB" />
          <path d="M 46 198 C 42 124, 142 124, 138 198 L 143 254 L 41 254 Z" fill="#3A2D28" />
          <rect x="81" y="242" width="22" height="42" rx="10" fill="#F2C9A5" />
          <circle cx="92" cy="196" r="45" fill="#F2C9A5" />
          <path d="M 49 186 C 54 142, 130 142, 135 186 C 116 171, 68 171, 49 186 Z" fill="#3A2D28" />
          {/* Big puffed cheeks + tiny puckered mouth */}
          <circle cx="62" cy="210" r="12" fill="#E88F82" opacity="0.72" />
          <circle cx="122" cy="210" r="12" fill="#E88F82" opacity="0.72" />
          <circle cx="77" cy="194" r="4.8" fill="#2B221D" />
          <circle cx="107" cy="194" r="4.8" fill="#2B221D" />
          <circle cx="92" cy="216" r="4.8" fill="#2B221D" />

          {/* Friend B (winking: left eye dot, right eye crisp horizontal line) */}
          <path d="M 150 400 L 158 292 Q 208 272 258 292 L 268 400 Z" fill="#C36E3F" />
          <circle cx="208" cy="126" r="24" fill="#2E2521" />
          <circle cx="208" cy="190" r="49" fill="#2E2521" />
          <rect x="197" y="242" width="22" height="42" rx="10" fill="#D9A27C" />
          <circle cx="208" cy="196" r="44" fill="#D9A27C" />
          <path d="M 165 186 C 172 142, 244 142, 251 186 C 230 168, 186 168, 165 186 Z" fill="#2E2521" />
          <circle cx="183" cy="208" r="7" fill="#D97E6A" opacity="0.48" />
          <circle cx="233" cy="208" r="7" fill="#D97E6A" opacity="0.48" />
          {/* Open dot eye + wink short line */}
          <circle cx="193" cy="196" r="4.8" fill="#2B221D" />
          <line x1="215" y1="196" x2="231" y2="196" stroke="#2B221D" strokeWidth="5" strokeLinecap="round" />
          <path d="M 197 214 Q 208 226 219 214" fill="none" stroke="#2B221D" strokeWidth="4.2" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
}
