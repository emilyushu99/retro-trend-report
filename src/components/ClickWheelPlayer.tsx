import React, { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { STORY_BEATS } from '../storyBeats';
import { useRetro } from '../context/RetroContext';
import { playDialClick, playSnap } from '../utils/sound';

interface ClickWheelPlayerProps {
  mode: 'home' | 'docked';
  onStart?: () => void;
}

type WheelZone = 'menu' | 'next' | 'play' | 'prev';

/**
 * Generates an SVG annular sector (quarter ring arc) centered at (50, 50)
 * startDeg / endDeg in standard screen degrees (0 = right, 90 = bottom, -90 = top)
 */
function describeRingSector(
  cx: number,
  cy: number,
  innerR: number,
  outerR: number,
  startDeg: number,
  endDeg: number
): string {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const x1 = cx + outerR * Math.cos(toRad(startDeg));
  const y1 = cy + outerR * Math.sin(toRad(startDeg));
  const x2 = cx + outerR * Math.cos(toRad(endDeg));
  const y2 = cy + outerR * Math.sin(toRad(endDeg));
  const x3 = cx + innerR * Math.cos(toRad(endDeg));
  const y3 = cy + innerR * Math.sin(toRad(endDeg));
  const x4 = cx + innerR * Math.cos(toRad(startDeg));
  const y4 = cy + innerR * Math.sin(toRad(startDeg));

  return [
    `M ${x1.toFixed(2)} ${y1.toFixed(2)}`,
    `A ${outerR} ${outerR} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`,
    `L ${x3.toFixed(2)} ${y3.toFixed(2)}`,
    `A ${innerR} ${innerR} 0 0 0 ${x4.toFixed(2)} ${y4.toFixed(2)}`,
    'Z',
  ].join(' ');
}

const WHEEL_SECTORS: Array<{
  zone: WheelZone;
  label: string;
  ariaLabel: string;
  startDeg: number;
  endDeg: number;
  textX: number;
  textY: number;
}> = [
  {
    zone: 'menu',
    label: 'MENU',
    ariaLabel: '트랙 목록 열기 (MENU)',
    startDeg: -134,
    endDeg: -46,
    textX: 50,
    textY: 16.5,
  },
  {
    zone: 'next',
    label: '▶▶',
    ariaLabel: '다음 단계로 이동',
    startDeg: -44,
    endDeg: 44,
    textX: 84,
    textY: 51,
  },
  {
    zone: 'play',
    label: '▶II',
    ariaLabel: '자동 내레이션 재생 또는 일시정지',
    startDeg: 46,
    endDeg: 134,
    textX: 50,
    textY: 85.5,
  },
  {
    zone: 'prev',
    label: '◀◀',
    ariaLabel: '이전 단계로 이동',
    startDeg: 136,
    endDeg: 224,
    textX: 16,
    textY: 51,
  },
];

function angleToZone(deg: number): WheelZone {
  // Normalize to [-180, 180]
  const norm = ((deg + 540) % 360) - 180;
  if (norm >= -135 && norm < -45) return 'menu';
  if (norm >= -45 && norm < 45) return 'next';
  if (norm >= 45 && norm < 135) return 'play';
  return 'prev';
}

/**
 * Generic classic click-wheel digital music player (NO brand names or logos).
 * - 4 real interactive SVG arc segments covering each quarter of the ring:
 *   MENU (top) -> opens TRACKS · ◀◀ (left) -> prev beat · ▶▶ (right) -> next beat · ▶II (bottom) -> play/pause narration
 * - Center button -> select / continue.
 * - Circular drag on the ring scrolls beats clockwise/counter-clockwise.
 * - SIDE B switches the LCD to a warm amber backlight.
 */
export function ClickWheelPlayer({ mode, onStart }: ClickWheelPlayerProps) {
  const {
    beatIndex,
    direction,
    isSideBTheme,
    nextBeat,
    prevBeat,
    setTracksOpen,
    autoPlay,
    toggleAutoPlay,
    setAutoPlay,
    incrementWheelTurn,
    soundEnabled,
    reducedMotion,
  } = useRetro();

  const wheelRef = useRef<HTMLDivElement | null>(null);
  const lastAngleRef = useRef<number | null>(null);
  const totalDragRef = useRef<number>(0);
  const accumDegRef = useRef<number>(0);
  const draggingRef = useRef<boolean>(false);
  const didRotateRef = useRef<boolean>(false);
  const pressedZoneRef = useRef<WheelZone | null>(null);

  const [hoveredZone, setHoveredZone] = useState<WheelZone | null>(null);
  const [pressedZone, setPressedZone] = useState<WheelZone | null>(null);
  const [wheelFeedbackDeg, setWheelFeedbackDeg] = useState<number>(0);

  const currentBeat = STORY_BEATS[beatIndex] ?? STORY_BEATS[0];
  const progressPct = ((beatIndex + 1) / STORY_BEATS.length) * 100;

  const triggerZoneAction = (zone: WheelZone) => {
    playDialClick(soundEnabled);
    incrementWheelTurn(1);
    if (zone === 'menu') {
      setTracksOpen(true);
    } else if (zone === 'prev') {
      setAutoPlay(false);
      if (mode === 'docked') prevBeat();
    } else if (zone === 'next') {
      setAutoPlay(false);
      if (mode === 'home') onStart?.();
      else nextBeat();
    } else if (zone === 'play') {
      toggleAutoPlay();
    }
  };

  const getPointerInfo = (clientX: number, clientY: number) => {
    const el = wheelRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = clientX - cx;
    const dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    const radius = rect.width / 2;
    // Ignore center button core
    if (dist < radius * 0.36) return null;
    const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
    return { angle, zone: angleToZone(angle) };
  };

  const handleWheelPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const info = getPointerInfo(e.clientX, e.clientY);
    if (!info) return;
    e.stopPropagation();
    draggingRef.current = true;
    didRotateRef.current = false;
    totalDragRef.current = 0;
    accumDegRef.current = 0;
    lastAngleRef.current = info.angle;
    pressedZoneRef.current = info.zone;
    setPressedZone(info.zone);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleWheelPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const info = getPointerInfo(e.clientX, e.clientY);
    if (!draggingRef.current) {
      setHoveredZone(info ? info.zone : null);
      return;
    }
    if (!info || lastAngleRef.current === null) return;

    let delta = info.angle - lastAngleRef.current;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    lastAngleRef.current = info.angle;

    totalDragRef.current += Math.abs(delta);
    accumDegRef.current += delta;

    if (totalDragRef.current > 12) {
      didRotateRef.current = true;
      setPressedZone(null);
      setWheelFeedbackDeg((d) => d + delta);
    }

    const STEP_DEG = 32;
    if (accumDegRef.current >= STEP_DEG) {
      accumDegRef.current -= STEP_DEG;
      didRotateRef.current = true;
      setAutoPlay(false);
      playDialClick(soundEnabled);
      incrementWheelTurn(1);
      if (mode === 'home') onStart?.();
      else nextBeat();
    } else if (accumDegRef.current <= -STEP_DEG) {
      accumDegRef.current += STEP_DEG;
      didRotateRef.current = true;
      setAutoPlay(false);
      playDialClick(soundEnabled);
      incrementWheelTurn(1);
      if (mode === 'docked') prevBeat();
    }
  };

  const handleWheelPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const zoneToFire = !didRotateRef.current ? pressedZoneRef.current : null;
    draggingRef.current = false;
    lastAngleRef.current = null;
    accumDegRef.current = 0;
    totalDragRef.current = 0;
    pressedZoneRef.current = null;
    setPressedZone(null);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    if (zoneToFire) {
      triggerZoneAction(zoneToFire);
    }
  };

  const handleWheelPointerLeave = () => {
    if (!draggingRef.current) {
      setHoveredZone(null);
      setPressedZone(null);
    }
  };

  const renderInteractiveWheelSvg = (isRetro: boolean, compact: boolean) => {
    const baseFill = isRetro ? '#E9DFC9' : '#ECEAE3';
    const hoverFill = isRetro ? '#DFCFAE' : '#DFDCD2';
    const pressedFill = isRetro ? '#D4BA90' : '#D0CCC0';
    const activePlayFill = isRetro ? '#E7CEAC' : '#F3E3D9';
    const strokeCol = isRetro ? 'rgba(43,38,32,0.16)' : 'rgba(17,17,17,0.12)';
    const textCol = isRetro ? '#2B2620' : '#444444';

    return (
      <svg
        viewBox="0 0 100 100"
        className="h-full w-full overflow-visible"
        aria-hidden="false"
      >
        {/* Subtle rotating detent ring indicator */}
        <circle
          cx="50"
          cy="50"
          r="48.5"
          fill="none"
          stroke={strokeCol}
          strokeWidth="0.8"
          strokeDasharray="2 3"
          style={{
            transformOrigin: '50px 50px',
            transform: `rotate(${wheelFeedbackDeg}deg)`,
          }}
        />

        {WHEEL_SECTORS.map((sec) => {
          const isHovered = hoveredZone === sec.zone;
          const isPressed = pressedZone === sec.zone;
          const isPlayLit = sec.zone === 'play' && autoPlay;
          const fill = isPressed
            ? pressedFill
            : isHovered
              ? hoverFill
              : isPlayLit
                ? activePlayFill
                : baseFill;

          const sectorPath = describeRingSector(50, 50, 21.5, 48.5, sec.startDeg, sec.endDeg);

          return (
            <g
              key={sec.zone}
              role="button"
              tabIndex={0}
              aria-label={sec.ariaLabel}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  e.stopPropagation();
                  triggerZoneAction(sec.zone);
                }
              }}
              style={{
                transformOrigin: '50px 50px',
                transform: isPressed ? 'translateY(1.2px) scale(0.985)' : 'none',
                transition: 'transform 80ms ease, fill 120ms ease',
              }}
              className="cursor-pointer outline-none focus-visible:stroke-[#C36E3F]"
            >
              <path
                d={sectorPath}
                fill={fill}
                stroke={isHovered || isPressed ? '#C36E3F' : strokeCol}
                strokeWidth={isHovered || isPressed ? '1.2' : '0.7'}
              />
              <text
                x={sec.textX}
                y={sec.textY}
                textAnchor="middle"
                dominantBaseline="middle"
                fill={isHovered || isPressed || isPlayLit ? '#C36E3F' : textCol}
                fontSize={compact ? (sec.zone === 'menu' ? '7.8' : '8.8') : sec.zone === 'menu' ? '7.2' : '8.2'}
                fontWeight="700"
                className="pointer-events-none select-none"
              >
                {sec.zone === 'play' && autoPlay ? '⏸' : sec.label}
              </text>
            </g>
          );
        })}
      </svg>
    );
  };

  /* ──────────────────────────────────────────────────────────────────────────
   * HOME MODE — Large upright classic Click-Wheel Player in center
   * ────────────────────────────────────────────────────────────────────────── */
  if (mode === 'home') {
    return (
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative flex h-[372px] w-[242px] flex-col items-center justify-between rounded-[28px] border border-[#111111]/16 bg-gradient-to-b from-[#FFFFFF] via-[#FAF9F6] to-[#EFECE6] p-5 shadow-[0_24px_56px_rgba(17,17,17,0.12),inset_0_2px_0_rgba(255,255,255,0.95)] sm:h-[400px] sm:w-[258px]"
      >
        {/* Top Recessed Pixel LCD Screen */}
        <div className="flex h-[138px] w-full flex-col justify-between overflow-hidden rounded-[10px] border-2 border-[#111111]/80 bg-[#1B1D1A] p-3.5 text-[#F4F2EC] shadow-[inset_0_3px_10px_rgba(0,0,0,0.45)] sm:h-[146px]">
          <div className="flex items-center justify-between border-b border-[#F4F2EC]/20 pb-1.5 font-pixel text-[0.75rem] text-[#C36E3F]">
            <span>MUSIC</span>
            <span>2026</span>
          </div>

          <div className="flex flex-1 flex-col items-center justify-center text-center">
            <p className="font-pixel text-[1.25rem] font-bold tracking-tight text-[#FFFFFF]">
              RETRO TREND <span className="text-[#C36E3F]">▶</span>
            </p>
          </div>

          <div className="h-[3px] w-full bg-[#F4F2EC]/20">
            <div className="h-full w-1/4 bg-[#C36E3F]" />
          </div>
        </div>

        {/* Classic Round Click Wheel with 4 SVG Quarter-Ring Buttons + Center Button */}
        <div
          ref={wheelRef}
          onPointerDown={handleWheelPointerDown}
          onPointerMove={handleWheelPointerMove}
          onPointerUp={handleWheelPointerUp}
          onPointerCancel={handleWheelPointerUp}
          onPointerLeave={handleWheelPointerLeave}
          role="group"
          aria-label="클릭 휠 조작부"
          className="relative flex h-[184px] w-[184px] touch-none items-center justify-center rounded-full shadow-[inset_0_2px_6px_rgba(0,0,0,0.06)] sm:h-[192px] sm:w-[192px]"
        >
          {renderInteractiveWheelSvg(false, false)}

          {/* Center Start Button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              playSnap(soundEnabled);
              onStart?.();
            }}
            aria-label="리포트 시작하기"
            className="group absolute z-10 flex h-[68px] w-[68px] items-center justify-center rounded-full border border-[#111111]/18 bg-[#FFFFFF] shadow-[0_3px_10px_rgba(0,0,0,0.09)] transition-all hover:scale-105 hover:border-[#C36E3F] active:translate-y-[2px] active:scale-95"
          >
            <span className="h-3 w-3 rounded-full bg-[#C36E3F] transition-transform group-hover:scale-125" />
          </button>
        </div>
      </div>
    );
  }

  /* ──────────────────────────────────────────────────────────────────────────
   * DOCKED MODE — ALWAYS BOTTOM CENTER, SAME SIZE ON EVERY PAGE (SIDE A & SIDE B)
   *   position: fixed; left: 50%; bottom: 16px; transform: translateX(-50%)
   *   Unified footprint: 464px × 76px (top edge at 92px from bottom, clearing
   *   calc(100vh - 140px) SIDE B windows cleanly with zero overlap).
   * ────────────────────────────────────────────────────────────────────────── */
  const retroMode = isSideBTheme;

  if (retroMode) {
    return (
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: 'var(--sb-window)',
          color: 'var(--sb-ink)',
        }}
        className="win90-bevel-out sideb-theme-transition fixed bottom-4 left-1/2 z-[500] flex h-[76px] w-[min(92vw,464px)] -translate-x-1/2 items-center justify-between gap-3 px-3 py-1.5 shadow-[0_10px_26px_rgba(0,0,0,0.32)]"
      >
        {/* Warm Amber Mini LCD */}
        <div className="win90-bevel-in flex h-full min-w-0 flex-1 flex-col justify-between overflow-hidden bg-[#261A0E] px-3 py-1 text-[#F9D08B]">
          <div className="flex items-center justify-between font-pixel text-[0.625rem] text-[#F4A94B]">
            <span>{autoPlay ? 'PLAYING ▶' : currentBeat.trackTag}</span>
            <span className="tabular-nums text-[#F9D08B]/80">
              {String(beatIndex + 1).padStart(2, '0')} / {STORY_BEATS.length}
            </span>
          </div>

          <div className="relative my-auto grid overflow-hidden">
            <AnimatePresence initial={false}>
              <motion.p
                key={`${currentBeat.chapter}-${currentBeat.nowPlaying}`}
                initial={reducedMotion ? { opacity: 1 } : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={reducedMotion ? { opacity: 1 } : { opacity: 0 }}
                transition={{ duration: reducedMotion ? 0 : 0.25, ease: 'easeInOut' }}
                className="col-start-1 row-start-1 truncate text-[0.8125rem] font-bold leading-snug text-[#FFE2AD]"
              >
                {currentBeat.nowPlaying}
              </motion.p>
            </AnimatePresence>
          </div>

          <div className="h-[3px] w-full overflow-hidden bg-[#F9D08B]/20">
            <motion.div
              className="h-full bg-[#F4A94B]"
              animate={{ width: `${progressPct}%` }}
              transition={{ duration: reducedMotion ? 0 : 0.24 }}
            />
          </div>
        </div>

        {/* Compact Interactive Click Wheel */}
        <div
          ref={wheelRef}
          onPointerDown={handleWheelPointerDown}
          onPointerMove={handleWheelPointerMove}
          onPointerUp={handleWheelPointerUp}
          onPointerCancel={handleWheelPointerUp}
          onPointerLeave={handleWheelPointerLeave}
          role="group"
          aria-label="미니 클릭 휠 — 4방향 버튼 또는 회전"
          title="MENU(트랙) · ◀◀(이전) · ▶▶(다음) · ▶II(자동재생)"
          className="relative flex h-[58px] w-[58px] shrink-0 touch-none items-center justify-center rounded-full"
        >
          {renderInteractiveWheelSvg(true, true)}

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setAutoPlay(false);
              playSnap(soundEnabled);
              incrementWheelTurn(1);
              nextBeat();
            }}
            aria-label="다음 단계로 진행"
            className="absolute z-10 flex h-[22px] w-[22px] items-center justify-center rounded-full border border-[#2B2620]/30 bg-[#FBF8F1] shadow-sm transition-transform hover:scale-105 active:translate-y-[1px]"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#C36E3F]" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="fixed bottom-4 left-1/2 z-[500] flex h-[76px] w-[min(92vw,464px)] -translate-x-1/2 items-center justify-between gap-3 rounded-[20px] border border-[#111111]/16 bg-gradient-to-b from-[#FFFFFF] via-[#FAF9F6] to-[#EFECE6] px-3 py-1.5 shadow-[0_12px_32px_rgba(17,17,17,0.12),inset_0_2px_0_rgba(255,255,255,0.95)]"
    >
      {/* Left: Recessed Pixel LCD Screen */}
      <div className="flex h-full min-w-0 flex-1 flex-col justify-between overflow-hidden rounded-[9px] border-2 border-[#111111]/80 bg-[#1B1D1A] px-3 py-1 text-[#F4F2EC] shadow-[inset_0_2px_6px_rgba(0,0,0,0.45)]">
        <div className="flex items-center justify-between font-pixel text-[0.625rem] text-[#C36E3F]">
          <span>{autoPlay ? 'PLAYING ▶' : 'Now Playing'}</span>
          <span className="tabular-nums text-[#F4F2EC]/80">
            {String(beatIndex + 1).padStart(2, '0')} / {STORY_BEATS.length}
          </span>
        </div>

        {/* Animated LCD Track Line */}
        <div className="relative my-auto grid overflow-hidden">
          <AnimatePresence initial={false}>
            <motion.p
              key={`${currentBeat.chapter}-${currentBeat.nowPlaying}`}
              initial={reducedMotion ? { opacity: 1 } : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={reducedMotion ? { opacity: 1 } : { opacity: 0 }}
              transition={{ duration: reducedMotion ? 0 : 0.25, ease: 'easeInOut' }}
              className="col-start-1 row-start-1 truncate font-pixel text-[0.78rem] leading-snug text-[#F4F2EC]"
            >
              {currentBeat.nowPlaying}
            </motion.p>
          </AnimatePresence>
        </div>

        {/* Thin Progress Bar */}
        <div className="h-[3px] w-full overflow-hidden bg-[#F4F2EC]/20">
          <motion.div
            className="h-full bg-[#C36E3F]"
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: reducedMotion ? 0 : 0.24 }}
          />
        </div>
      </div>

      {/* Right: Interactive Click Wheel with 4 Quarter-Ring SVG Arc Buttons + Circular Drag */}
      <div
        ref={wheelRef}
        onPointerDown={handleWheelPointerDown}
        onPointerMove={handleWheelPointerMove}
        onPointerUp={handleWheelPointerUp}
        onPointerCancel={handleWheelPointerUp}
        onPointerLeave={handleWheelPointerLeave}
        role="group"
        aria-label="클릭 휠 — 4방향 버튼 또는 시계/반시계 회전"
        title="MENU(트랙) · ◀◀(이전) · ▶▶(다음) · ▶II(자동재생) · 휠 드래그"
        className="relative flex h-[58px] w-[58px] shrink-0 touch-none items-center justify-center rounded-full"
      >
        {renderInteractiveWheelSvg(false, true)}

        {/* Center Select / Continue Button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setAutoPlay(false);
            playSnap(soundEnabled);
            nextBeat();
          }}
          aria-label="선택 및 다음 단계로 진행"
          className="absolute z-10 flex h-[22px] w-[22px] items-center justify-center rounded-full border border-[#111111]/16 bg-[#FFFFFF] shadow-[0_2px_6px_rgba(0,0,0,0.1)] transition-all hover:scale-105 hover:border-[#C36E3F] active:translate-y-[1px] active:scale-95"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#C36E3F]" />
        </button>
      </div>
    </div>
  );
}
