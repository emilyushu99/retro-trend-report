import React, { useState, useEffect, useCallback, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { STORY_BEATS } from '../storyBeats';
import { useRetro } from '../context/RetroContext';
import { ClickWheelPlayer } from './ClickWheelPlayer';
import { SideAPhone } from './SideAPhone';
import { SideBVisuals } from './SideBVisuals';
import { EvidenceDrawer } from './EvidenceDrawer';
import { playBootTick, playDialClick, playSnap } from '../utils/sound';

const COVER_MENU_ITEMS = ['파일', '편집', '보기', '이동', '책갈피', '도움말'];

const TRACK_INSIGHTS: Record<string, string> = {
  'b1-fit-checker': '레트로의 정도는 상황이 정한다. 효율이 중요할수록 덜, 경험이 중요할수록 더.',
  'b2-tactile-dial':
    '딸깍하는 단계감은 화면을 보지 않아도 상태를 알려 준다. 단, 숫자 직접 입력 같은 대안도 함께 둔다.',
  'b2-polaroid': '기다림은 기대가 되고, 한 장은 특별해진다. 단, 짧게·보이게·건너뛸 수 있게.',
  'b2-grain-slider': '분위기는 팔레트가, 가독성은 대비가 지킨다.',
  'b3-ux-ab': '같은 레트로라도, 상황에 따라 즐거움이 되기도 방해가 되기도 한다.',
  'b3-safeguards':
    '레트로는 과거 UI의 전체 복제가 아니라, 현대적 UX 기반 위에 얹는 선택적 경험 레이어다.',
};
// The story beats use these visual ids — map them to the same INSIGHT sentences
TRACK_INSIGHTS['b1-console'] = TRACK_INSIGHTS['b1-fit-checker'];
TRACK_INSIGHTS['b2-dial'] = TRACK_INSIGHTS['b2-tactile-dial'];
TRACK_INSIGHTS['b2-polaroid-wait'] = TRACK_INSIGHTS['b2-polaroid'];
TRACK_INSIGHTS['b3-phone-demo'] = TRACK_INSIGHTS['b3-ux-ab'];
TRACK_INSIGHTS['b3-breakers'] = TRACK_INSIGHTS['b3-safeguards'];

// 24 uneven old-system step delays (~75ms avg, summing to 1800ms) + 200ms pause when full
const BOOT_BLOCK_DELAYS_MS = [
  55, 60, 75, 50, 115, 65, 55, 80,
  125, 60, 55, 75, 105, 60, 50, 120,
  65, 70, 90, 55, 60, 110, 70, 75,
] as const;

function SideBBootDialog({
  soundEnabled,
  onComplete,
}: {
  soundEnabled: boolean;
  onComplete: () => void;
}) {
  const [filledBlocks, setFilledBlocks] = useState(0);
  const soundRef = useRef(soundEnabled);
  soundRef.current = soundEnabled;
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    const timers: number[] = [];
    let elapsed = 0;

    BOOT_BLOCK_DELAYS_MS.forEach((delay, idx) => {
      elapsed += delay;
      const stepNum = idx + 1;
      const id = window.setTimeout(() => {
        setFilledBlocks(stepNum);
        playBootTick(soundRef.current);
      }, elapsed);
      timers.push(id);
    });

    // 200ms pause once all 24 blocks are full, then open the cover window
    const finishId = window.setTimeout(() => {
      onCompleteRef.current();
    }, elapsed + 200);
    timers.push(finishId);

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  return (
    <div
      aria-live="polite"
      onClick={(e) => {
        e.stopPropagation();
        onComplete();
      }}
      className="fixed inset-0 z-[900] flex cursor-pointer items-center justify-center bg-[#3E6B6A]/85"
    >
      <div className="win90-bevel-out w-[min(90vw,440px)] bg-[#E4E1DA] text-[#1E1E1E] shadow-[0_18px_42px_rgba(0,0,0,0.38)]">
        <div className="flex h-10 items-center justify-between bg-[#1F2A6B] px-3 text-[1.14rem] font-bold text-[#FFFFFF]">
          <span>RETRO REPORT</span>
          <span className="font-pixel text-[0.875rem]">SIDE B</span>
        </div>
        <div className="space-y-3 p-5 text-left">
          <p className="text-[1.25rem] font-bold text-[#1E1E1E]">
            Retro Report 불러오는 중…
          </p>
          <div
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={24}
            aria-valuenow={filledBlocks}
            className="win90-bevel-in grid h-7 w-full grid-cols-[repeat(24,minmax(0,1fr))] gap-[2px] bg-[#FFFFFF] p-1"
          >
            {BOOT_BLOCK_DELAYS_MS.map((_, i) => (
              <span
                key={i}
                className={i < filledBlocks ? 'h-full w-full bg-[#1F2A6B]' : 'h-full w-full bg-transparent'}
              />
            ))}
          </div>
          <p className="text-[1rem] font-semibold text-[#4A4640]">
            클릭 또는 Enter · Space로 바로 건너뛰기
          </p>
        </div>
      </div>
    </div>
  );
}

/**
 * REVISION 13 — Old-System Windowed SIDE B + Pure White SIDE A
 * - SIDE A (beats 0..12): Minimal pure white stage + persistent smartphone.
 *   Beat 12 ("flip-end-a") has a real clickable z-40 button "SIDE B · 레트로 환경으로 넘어가기 ▶"
 *   (plus Enter/Space) triggering the 1.5s beveled loading dialog -> SIDE B Cover Window.
 * - SIDE B Cover Window (beat 13 / #/side-b): FULL classic retro-OS window (title bar, menu bar,
 *   beveled body, inset panel, decorative teal-checker scrollbar, status bar with green lamp).
 *   Stays open until the user picks a track.
 * - SIDE B Track Pages (beats 14..20): Simplified window (94vw × 84vh, 2px bevel, navy title bar
 *   with ▾ ▴ ✕, NO menu bar / scrollbar / status bar) + bottom-right [◀ 플레이리스트] [다음 트랙 ▶▶].
 * - Docked "Now Playing" ClickWheelPlayer sits on the desktop outside the window (bottom-left).
 */
export function StoryStage() {
  const {
    beatIndex,
    isSideBTheme,
    sideBPhase,
    enterSideB,
    skipSideBTransition,
    trackSplash,
    skipTrackSplash,
    nextBeat,
    prevBeat,
    goToSideBPlaylist,
    setAutoPlay,
    soundEnabled,
    reducedMotion,
    b3RetroOn,
  } = useRetro();

  const beat = STORY_BEATS[beatIndex] ?? STORY_BEATS[0];

  /* Track 3-1: RETRO OFF → modern browser window skin, RETRO ON → classic retro window */
  const isModernSkin = beat.visual === 'b3-phone-demo' && !b3RetroOn;
  const [skinFlickerKey, setSkinFlickerKey] = useState(0);
  const prevRetroOnRef = useRef(b3RetroOn);

  useEffect(() => {
    document.body.classList.toggle('b3-modern-skin', isModernSkin);
    return () => document.body.classList.remove('b3-modern-skin');
  }, [isModernSkin]);

  useEffect(() => {
    if (beat.visual === 'b3-phone-demo' && b3RetroOn !== prevRetroOnRef.current) {
      setSkinFlickerKey((k) => k + 1);
    }
    prevRetroOnRef.current = b3RetroOn;
  }, [b3RetroOn, beat.visual]);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    setDrawerOpen(false);
  }, [beatIndex]);

  const handleOpenEvidence = useCallback(() => {
    playDialClick(soundEnabled);
    setDrawerOpen(true);
  }, [soundEnabled]);

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (sideBPhase === 'transition') {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape' || e.key === 'ArrowRight') {
          e.preventDefault();
          skipSideBTransition();
        }
        return;
      }

      if (trackSplash) {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
          e.preventDefault();
          skipTrackSplash();
        }
        return;
      }

      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLButtonElement
      ) {
        if (e.key === 'Escape' && drawerOpen) {
          e.preventDefault();
          setDrawerOpen(false);
        }
        return;
      }

      if (e.key === 'Escape') {
        if (drawerOpen) {
          e.preventDefault();
          setDrawerOpen(false);
        }
      } else if (beat.visual === 'flip-end-a' && (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight')) {
        e.preventDefault();
        playSnap(soundEnabled);
        enterSideB();
      } else if (e.key === 'ArrowRight' || (e.key === ' ' && !isSideBTheme)) {
        e.preventDefault();
        setAutoPlay(false);
        playDialClick(soundEnabled);
        nextBeat();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setAutoPlay(false);
        playDialClick(soundEnabled);
        prevBeat();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    beat.visual,
    isSideBTheme,
    drawerOpen,
    sideBPhase,
    enterSideB,
    skipSideBTransition,
    trackSplash,
    skipTrackSplash,
    nextBeat,
    prevBeat,
    setAutoPlay,
    soundEnabled,
  ]);

  const isPhoneBeat = beat.side === 'SIDE A' || beat.visual === 'flip-end-a';
  const isLandscapePhoneBeat =
    beat.visual === 'a3-compare' || beat.visual === 'a3-design-split';
  const isSideBCover = beat.visual === 'flip-to-b';
  const isPureWhiteEnding = beat.visual === 'b4-receipt';
  const showSideBStage = !isPhoneBeat && (sideBPhase === 'sideB' || isPureWhiteEnding);
  const hasNextTrack = beatIndex >= 14 && beatIndex < STORY_BEATS.length - 1;

  return (
    <div
      onClick={() => {
        if (sideBPhase === 'transition') {
          skipSideBTransition();
          return;
        }
        if (trackSplash) {
          skipTrackSplash();
          return;
        }
        if (drawerOpen) return;
        // On SIDE A (except flip-end-a where the button handles entry), clicking empty stage advances
        if (isPhoneBeat && beat.visual !== 'flip-end-a') {
          setAutoPlay(false);
          playDialClick(soundEnabled);
          nextBeat();
        }
      }}
      style={
        isSideBTheme
          ? { backgroundColor: 'var(--sb-desktop)', color: 'var(--sb-ink)' }
          : undefined
      }
      className={`relative flex h-screen w-screen flex-col items-center ${
        isSideBTheme
          ? 'sideb-theme-transition retro-os-dither justify-start overflow-hidden pt-[44px] pb-[96px]'
          : isPureWhiteEnding
            ? 'justify-center overflow-visible bg-[#FFFFFF] text-[#111111] transition-colors duration-700'
            : isLandscapePhoneBeat
              ? 'cursor-pointer justify-center overflow-hidden bg-[#FFFFFF] px-6 pt-3 pb-[108px] text-[#111111] transition-colors duration-300 sm:px-10'
              : 'cursor-pointer justify-center overflow-hidden bg-[#FFFFFF] px-6 pt-5 pb-[108px] text-[#111111] transition-colors duration-300 sm:px-10'
      }`}
    >
      {/* ─── MAIN STAGE BODY ─── */}
      {isPhoneBeat ? (
        /* SIDE A + THE TURN: Pure white minimal stage with persistent large simulated smartphone */
        <div className="relative z-20 flex h-full min-h-0 w-full items-center justify-center">
          <AnimatePresence initial={false}>
            <motion.div
              key={isLandscapePhoneBeat ? 'sidea-landscape' : 'sidea-portrait'}
              initial={reducedMotion ? { opacity: 1 } : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={reducedMotion ? { opacity: 1 } : { opacity: 0 }}
              transition={{ duration: reducedMotion ? 0 : 0.25, ease: 'easeInOut' }}
              className={`absolute inset-0 flex h-full w-full items-center justify-center ${
                isLandscapePhoneBeat
                  ? 'mx-auto max-w-[1360px] flex-col justify-center gap-3.5'
                  : 'mx-auto max-w-[1260px] flex-col gap-4 lg:flex-row lg:items-center lg:justify-center lg:gap-12'
              }`}
            >
              <div
                className={`relative z-30 grid w-full shrink-0 items-center text-center ${
                  isLandscapePhoneBeat
                    ? 'max-w-[980px]'
                    : 'max-w-[540px] lg:text-left'
                }`}
              >
                <AnimatePresence initial={false}>
                  <motion.div
                    key={`phone-narr-${beat.index}`}
                    initial={reducedMotion ? { opacity: 1 } : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={reducedMotion ? { opacity: 1 } : { opacity: 0 }}
                    transition={{ duration: reducedMotion ? 0 : 0.25, ease: 'easeInOut' }}
                    className={`col-start-1 row-start-1 flex w-full flex-col items-center ${
                      isLandscapePhoneBeat ? '' : 'lg:items-start'
                    }`}
                  >
                    <h1
                      className={`font-bold tracking-[-0.02em] text-[#111111] ${
                        isLandscapePhoneBeat
                          ? 'text-[clamp(22px,2.8vh,36px)] leading-[1.18]'
                          : 'text-[clamp(2rem,4.2vw,3.375rem)] leading-[1.16]'
                      }`}
                    >
                      {beat.narrationLines.slice(0, 2).map((line, i) => (
                        <span key={i} className="block">
                          {line}
                        </span>
                      ))}
                    </h1>

                    {beat.visual === 'flip-end-a' && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="relative z-40 mt-6 flex flex-col items-center gap-3 lg:items-start"
                      >
                        <p className="text-[1.25rem] font-semibold text-[#4A4A4A]">
                          화면이 꺼졌습니다. 이제 레트로를 직접 조작하러 갑니다.
                        </p>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            playSnap(soundEnabled);
                            enterSideB();
                          }}
                          className="relative z-40 cursor-pointer rounded-full border-2 border-[#C36E3F] bg-[#C36E3F] px-7 py-3.5 text-[1.14rem] font-bold text-[#FFFFFF] shadow-[0_6px_18px_rgba(195,110,63,0.32)] transition-colors hover:border-[#111111] hover:bg-[#111111]"
                        >
                          SIDE B · 레트로 환경으로 넘어가기 ▶
                        </button>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>

              <SideAPhone visual={beat.visual} />
            </motion.div>
          </AnimatePresence>
        </div>
      ) : isPureWhiteEnding ? (
        /* ════════ TRACK 4 ENDING: PURE WHITE (#FFFFFF), NO WINDOW FRAME, NO DESKTOP ════════ */
        <div
          key="pure-white-ending"
          onClick={(e) => e.stopPropagation()}
          className="relative flex h-full w-full flex-col items-center justify-center bg-transparent text-[#111111]"
        >
          <SideBVisuals key="b4-receipt" visual="b4-receipt" />
        </div>
      ) : showSideBStage ? (
        isSideBCover ? (
          /* ════════ SIDE B COVER = FULL CLASSIC OLD-SYSTEM WINDOW (≥92vw × 88vh, zoom-from-center) ════════ */
          <motion.div
            key="sideb-cover-window"
            initial={reducedMotion ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.88 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: reducedMotion ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            style={{ backgroundColor: 'var(--sb-window)', color: 'var(--sb-ink)' }}
            className="win90-bevel-out sideb-theme-transition relative z-20 flex h-[calc(100vh-140px)] w-[92vw] max-w-[1520px] origin-center flex-col shadow-[0_22px_54px_rgba(0,0,0,0.34)]"
          >
            {/* Classic Navy Title Bar (20px) with ▾ ▴ boxes */}
            <div
              style={{
                backgroundColor: 'var(--sb-titlebar)',
                color: 'var(--sb-titlebar-ink)',
              }}
              className="sideb-theme-transition flex h-11 shrink-0 items-center justify-between px-3.5 select-none"
            >
              <div className="flex items-center gap-2.5">
                <span className="inline-block h-3.5 w-3.5 border-2 border-current/75 bg-current/20" />
                <span className="text-[1.25rem] font-bold tracking-tight">
                  Retro Report — SIDE B
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span
                  style={{ backgroundColor: 'var(--sb-btn)', color: 'var(--sb-btn-ink)' }}
                  className="win90-bevel-out flex h-7 w-7 items-center justify-center font-pixel text-[0.875rem] font-bold"
                  aria-hidden="true"
                >
                  ▾
                </span>
                <span
                  style={{ backgroundColor: 'var(--sb-btn)', color: 'var(--sb-btn-ink)' }}
                  className="win90-bevel-out flex h-7 w-7 items-center justify-center font-pixel text-[0.875rem] font-bold"
                  aria-hidden="true"
                >
                  ▴
                </span>
              </div>
            </div>

            {/* Classic Menu Bar (16px) */}
            <div
              style={{ backgroundColor: 'var(--sb-window)', color: 'var(--sb-ink)' }}
              className="flex h-10 shrink-0 items-center gap-5 border-b border-black/20 px-4 text-[1rem] font-semibold"
            >
              {COVER_MENU_ITEMS.map((m) => (
                <span key={m} className="cursor-default">
                  {m}
                </span>
              ))}
            </div>

            {/* Beveled Body with Inset Content Panel + Decorative Teal-Checker Scrollbar */}
            <div className="flex min-h-0 flex-1 p-2.5">
              <div
                style={{ backgroundColor: 'var(--sb-surface)', color: 'var(--sb-ink)' }}
                className="win90-bevel-in sideb-theme-transition flex min-h-0 flex-1 overflow-hidden"
              >
                <div className="flex min-h-0 flex-1 flex-col overflow-y-auto p-5 sm:p-6">
                  <SideBVisuals key="flip-to-b" visual="flip-to-b" />
                </div>

                {/* Decorative Classic Teal-Checker Scrollbar on the Right */}
                <div
                  aria-hidden="true"
                  className="retro-checker-track hidden w-6 shrink-0 flex-col justify-between border-l border-black/25 sm:flex"
                >
                  <div
                    style={{ backgroundColor: 'var(--sb-btn)', color: 'var(--sb-btn-ink)' }}
                    className="win90-bevel-out flex h-6 items-center justify-center font-pixel text-[0.6875rem]"
                  >
                    ▲
                  </div>
                  <div
                    style={{ backgroundColor: 'var(--sb-btn)' }}
                    className="win90-bevel-out mx-0.5 my-2 h-24"
                  />
                  <div
                    style={{ backgroundColor: 'var(--sb-btn)', color: 'var(--sb-btn-ink)' }}
                    className="win90-bevel-out flex h-6 items-center justify-center font-pixel text-[0.6875rem]"
                  >
                    ▼
                  </div>
                </div>
              </div>
            </div>

            {/* Classic Status Bar at Bottom (16px) */}
            <div
              style={{ backgroundColor: 'var(--sb-window)', color: 'var(--sb-ink)' }}
              className="flex h-11 shrink-0 items-center justify-between gap-3 border-t border-black/20 px-3 text-[1rem] font-semibold"
            >
              <div className="win90-bevel-in truncate bg-white/70 px-3 py-0.5 font-pixel text-[0.875rem] text-[#1E1E1E]">
                http://www.retro-report.kr/side-b
              </div>
              <div className="flex items-center gap-2.5">
                <span className="hidden sm:inline">트랙을 선택하면 해당 페이지로 이동합니다</span>
                <span
                  title="READY"
                  className="inline-block h-3 w-3 rounded-full border border-black/30 bg-[#3E7B4F]"
                />
              </div>
            </div>
          </motion.div>
        ) : (
          /* ════════ TRACK PAGES = FIXED 3-ROW CSS GRID WINDOW (88vh, NO SCROLL, UNIFIED INSIGHT + NAV FOOTER) ════════ */
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ backgroundColor: 'var(--sb-window)', color: 'var(--sb-ink)' }}
            className={`win90-bevel-out skin-window sideb-theme-transition relative z-20 grid h-[calc(100vh-140px)] w-[92vw] max-w-[1560px] grid-rows-[auto_minmax(0,1fr)_auto] overflow-hidden shadow-[0_22px_54px_rgba(0,0,0,0.34)] ${
              isModernSkin ? 'skin-modern' : ''
            }`}
          >
            {/* Track 3-1 skin switch: one-shot CRT scanline flicker over the whole window */}
            {beat.visual === 'b3-phone-demo' && skinFlickerKey > 0 && !reducedMotion && (
              <div
                key={skinFlickerKey}
                aria-hidden="true"
                className="skin-crt-flicker pointer-events-none absolute inset-0 z-40"
              />
            )}

            {isModernSkin ? (
              /* Row 1 (auto) — MODERN skin: compact browser chrome (traffic lights · nav · address bar · tab title) */
              <div className="modern-chrome flex h-10 items-center gap-3 border-b border-[#D9D9DE] bg-[#E9E9EB] px-4 select-none">
                <div className="flex shrink-0 items-center gap-2" aria-hidden="true">
                  <span className="h-3 w-3 rounded-full bg-[#FF5F57]" />
                  <span className="h-3 w-3 rounded-full bg-[#FEBC2E]" />
                  <span className="h-3 w-3 rounded-full bg-[#28C840]" />
                </div>
                <div className="flex shrink-0 items-center gap-2.5 text-[16px] text-[#8A8A90]" aria-hidden="true">
                  <span>←</span>
                  <span>→</span>
                  <span>↻</span>
                </div>
                <div className="flex h-7 min-w-0 flex-1 items-center justify-center rounded-lg border border-[#A9C8F5] bg-[#FFFFFF] px-3 text-[14px] text-[#3A3A3F] shadow-[0_0_0_2px_rgba(64,140,255,0.15)]">
                  <span className="truncate">https://retro-report.kr/side-b/3-1</span>
                </div>
                <span className="hidden max-w-[34%] shrink-0 truncate rounded-t-lg border border-b-0 border-[#D9D9DE] bg-[#FFFFFF] px-3 py-1 text-[14px] font-semibold text-[#111111] lg:inline-block">
                  {beat.windowTitle}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    playDialClick(soundEnabled);
                    goToSideBPlaylist();
                  }}
                  aria-label="커버 창(플레이리스트)으로 돌아가기"
                  title="커버 창으로 돌아가기"
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[16px] text-[#55555A] hover:bg-black/5"
                >
                  ✕
                </button>
              </div>
            ) : (
            /* Row 1 (auto): Navy Title Bar with ▾ ▴ ✕ (✕ returns to Cover Window) */
            <div
              style={{
                backgroundColor: 'var(--sb-titlebar)',
                color: 'var(--sb-titlebar-ink)',
              }}
              className="sideb-theme-transition flex h-10 items-center justify-between px-4 select-none"
            >
              <span className="truncate text-[clamp(18px,2.1vh,22px)] font-bold tracking-tight">
                {beat.windowTitle}
              </span>
              <div className="flex items-center gap-1.5">
                <span
                  style={{ backgroundColor: 'var(--sb-btn)', color: 'var(--sb-btn-ink)' }}
                  className="win90-bevel-out flex h-7 w-7 items-center justify-center font-pixel text-[0.875rem] font-bold"
                  aria-hidden="true"
                >
                  ▾
                </span>
                <span
                  style={{ backgroundColor: 'var(--sb-btn)', color: 'var(--sb-btn-ink)' }}
                  className="win90-bevel-out flex h-7 w-7 items-center justify-center font-pixel text-[0.875rem] font-bold"
                  aria-hidden="true"
                >
                  ▴
                </span>
                <button
                  type="button"
                  onClick={() => {
                    playDialClick(soundEnabled);
                    goToSideBPlaylist();
                  }}
                  aria-label="커버 창(플레이리스트)으로 돌아가기"
                  title="커버 창으로 돌아가기"
                  style={{ backgroundColor: 'var(--sb-btn)', color: 'var(--sb-btn-ink)' }}
                  className="win90-btn flex h-7 w-7 items-center justify-center font-pixel text-[0.875rem] font-bold"
                >
                  ✕
                </button>
              </div>
            </div>
            )}

            {/* Row 2 (minmax(0, 1fr)): Single-Screen Window Content — Zero Vertical Scroll */}
            <div className="min-h-0 overflow-hidden p-3 sm:p-3.5">
              <motion.div
                key={beat.visual}
                initial={reducedMotion ? { opacity: 1 } : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: reducedMotion ? 0 : 0.25, ease: 'easeInOut' }}
                className="h-full min-h-0 w-full overflow-hidden"
              >
                <SideBVisuals visual={beat.visual} />
              </motion.div>
            </div>

            {/* Row 3 (auto): Unified Footer Row — INSIGHT on left + Nav Buttons on right */}
            <div className="flex items-center justify-between gap-3 border-t border-black/15 px-3.5 py-2">
              {TRACK_INSIGHTS[beat.visual] ? (
                <div
                  style={{
                    borderColor: 'var(--sb-accent)',
                    backgroundColor: 'var(--sb-surface)',
                    color: 'var(--sb-ink)',
                  }}
                  className="sideb-theme-transition flex min-w-0 flex-1 items-center gap-2.5 border-2 px-3 py-1.5 text-left"
                >
                  <span
                    style={{ backgroundColor: 'var(--sb-accent)', color: 'var(--sb-accent-ink)' }}
                    className="shrink-0 px-2 py-0.5 font-pixel text-[12px] font-bold tracking-wider"
                  >
                    INSIGHT
                  </span>
                  <p className="min-w-0 flex-1 text-[clamp(18px,2.2vh,24px)] font-bold leading-snug">
                    {TRACK_INSIGHTS[beat.visual]}
                  </p>
                </div>
              ) : (
                <div className="flex-1" />
              )}

              <div className="flex shrink-0 items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    playDialClick(soundEnabled);
                    goToSideBPlaylist();
                  }}
                  style={{ backgroundColor: 'var(--sb-btn)', color: 'var(--sb-btn-ink)' }}
                  className="win90-btn whitespace-nowrap px-4 py-1.5 text-[clamp(16px,2vh,20px)] font-bold"
                >
                  ◀ 플레이리스트
                </button>
                {hasNextTrack && (
                  <button
                    type="button"
                    onClick={() => {
                      playSnap(soundEnabled);
                      nextBeat();
                    }}
                    style={{ backgroundColor: 'var(--sb-accent)', color: 'var(--sb-accent-ink)' }}
                    className="win90-btn whitespace-nowrap px-4 py-1.5 text-[clamp(16px,2vh,20px)] font-bold"
                  >
                    다음 트랙 ▶▶
                  </button>
                )}
              </div>
            </div>
          </div>
        )
      ) : null}

      {/* ─── ONE-TIME 90s BOOT POP-UP DIALOG (24 discrete navy blocks, ~1.8s + 200ms pause, click/Enter/Space skips) ─── */}
      {sideBPhase === 'transition' && (
        <SideBBootDialog soundEnabled={soundEnabled} onComplete={skipSideBTransition} />
      )}

      {/* ─── QUICK SKIPPABLE "NOW PLAYING" SPLASH WHEN LAUNCHING A TRACK FROM COVER ─── */}
      {trackSplash && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="pointer-events-none fixed inset-0 z-[880] flex items-center justify-center bg-[#181B22]/88 text-[#FFFFFF]"
        >
          <div className="px-6 text-center">
            <p className="font-pixel text-[1rem] tracking-widest text-[#F4A94B]">
              NOW PLAYING · {trackSplash.trackCode}
            </p>
            <p className="mt-2 text-[clamp(1.625rem,3.45vw,2.625rem)] font-bold text-[#FFFFFF]">
              {trackSplash.title}
            </p>
          </div>
        </motion.div>
      )}

      {/* Desktop Bottom-Right (SIDE B) or Bottom-Left (SIDE A): "근거 보기 +" (hidden on pure white ending) */}
      {!isPureWhiteEnding && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleOpenEvidence();
          }}
          style={
            isSideBTheme
              ? { backgroundColor: 'var(--sb-btn)', color: 'var(--sb-btn-ink)' }
              : undefined
          }
          className={`fixed bottom-4 z-[520] px-4 py-1.5 text-[1rem] font-bold transition-all ${
            isSideBTheme
              ? 'win90-btn right-4 sm:right-6'
              : 'left-4 border border-[#111111]/25 bg-[#FFFFFF] py-2 text-[1rem] text-[#111111] hover:border-[#C36E3F] hover:text-[#C36E3F] sm:left-6'
          }`}
        >
          근거 보기 +
        </button>
      )}

      {/* Docked Click-Wheel Player: always fixed bottom-center (same size on SIDE A & SIDE B; hidden on Cover & Pure White Ending) */}
      {!isSideBCover && !isPureWhiteEnding && <ClickWheelPlayer mode="docked" />}

      {/* Side Drawer with max 3 key points & clickable superscript citations */}
      <EvidenceDrawer
        open={drawerOpen}
        title={beat.drawerTitle}
        points={beat.drawerPoints}
        onClose={() => setDrawerOpen(false)}
      />
    </div>
  );
}
