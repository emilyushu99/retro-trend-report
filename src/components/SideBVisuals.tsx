import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { toPng } from 'html-to-image';
import { BeatVisualType, NUMBERED_REFERENCES } from '../storyBeats';
import {
  B3ScenarioKey,
  DEFAULT_RETRO_OS_PALETTE,
  useRetro,
} from '../context/RetroContext';
import {
  ReceiptLineItem,
  RESEARCH_PALETTES,
} from './three/ModelsSideB';
import { RetroObjectIllustration } from './RetroObjectIllustrations';
import { FOURCUT_POSE_BG, FourCutFriendsSvg, FourCutPose } from './FourCutFriendsSvg';
import {
  playBreakerClunk,
  playDialClick,
  playMotorEject,
  playNeedleTuk,
  playPaperFwip,
  playPaperTear,
  playRatchetTick,
  playShutter,
  playSnap,
  playStampThunk,
  playSwitch,
  playSwitchClack,
  playThermalTick,
  startTurntableAudio,
  TurntableAudioController,
} from '../utils/sound';
import { DEFAULT_PHOTOS, handleImgFallback } from '../utils/defaultPhotos';

const LazyMp3PlayerScene = lazy(() =>
  import('./three/LazySideBScenes').then((m) => ({ default: m.Mp3PlayerScene }))
);
const LazyRetroMeterScene = lazy(() =>
  import('./three/LazySideBScenes').then((m) => ({ default: m.RetroMeterScene }))
);
const LazyTactileDialScene = lazy(() =>
  import('./three/LazySideBScenes').then((m) => ({ default: m.TactileDialScene }))
);
const LazyInstantCameraScene = lazy(() =>
  import('./three/LazySideBScenes').then((m) => ({ default: m.InstantCameraScene }))
);
const LazyPaletteFanDeckScene = lazy(() =>
  import('./three/LazySideBScenes').then((m) => ({ default: m.PaletteFanDeckScene }))
);
const LazyRetroSlideSwitchScene = lazy(() =>
  import('./three/LazySideBScenes').then((m) => ({ default: m.RetroSlideSwitchScene }))
);
const LazyThrottleLeverScene = lazy(() =>
  import('./three/LazySideBScenes').then((m) => ({ default: m.ThrottleLeverScene }))
);
const LazyReceiptPrinterScene = lazy(() =>
  import('./three/LazySideBScenes').then((m) => ({ default: m.ReceiptPrinterScene }))
);

function SceneFallback({ label }: { label: string }) {
  return (
    <div
      style={{ color: 'var(--sb-muted)' }}
      className="flex h-full min-h-0 w-full items-center justify-center text-[0.9375rem] font-semibold opacity-70"
      aria-label={label}
    >
      <span>3D 오브젝트 준비 중…</span>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
 * COVER WINDOW (beat 13): Left 62% = BIG 3D Click-Wheel MP3 Player
 *                         Right 38% = 40px Headline + Sub + Track List + "▶ 트랙 1 재생"
 * ────────────────────────────────────────────────────────────────────────── */
const SIDE_B_PLAYLIST = [
  {
    num: '1',
    code: 'TRACK 01',
    title: '언제 쓸까 — Fit Checker',
    targetBeat: 14,
  },
  {
    num: '2',
    code: 'TRACK 02',
    title: '3가지 인사이트 — Tangible · Process · Analog',
    targetBeat: 15,
  },
  {
    num: '3',
    code: 'TRACK 03',
    title: '켜야 할 때, 꺼야 할 때 — ON/OFF · 안전장치',
    targetBeat: 18,
  },
  {
    num: '4',
    code: 'TRACK 04',
    title: '영수증 · 결론',
    targetBeat: 20,
  },
];

function SideBCoverWindowContent() {
  const { playSideBTrack, incrementWheelTurn, soundEnabled } = useRetro();
  const [highlightedIdx, setHighlightedIdx] = useState<number>(0);
  const [wheelAngle, setWheelAngle] = useState<number>(0);

  const stepTrack = (delta: number) => {
    setHighlightedIdx((prev) => (prev + delta + SIDE_B_PLAYLIST.length) % SIDE_B_PLAYLIST.length);
    setWheelAngle((a) => a + delta * 36);
    incrementWheelTurn(1);
    playDialClick(soundEnabled);
  };

  const launchTrack = (idx: number) => {
    const item = SIDE_B_PLAYLIST[idx];
    if (!item) return;
    incrementWheelTurn(1);
    playSnap(soundEnabled);
    playSideBTrack(item.targetBeat, item.code, item.title);
  };

  return (
    <div className="grid h-full w-full grid-cols-1 items-center gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(380px,1fr)]">
      {/* LEFT (~62%): BIG 3D Click-Wheel MP3 Player */}
      <div className="flex h-full min-h-[400px] flex-col items-center justify-center overflow-visible">
        <div className="h-full w-full flex-1 overflow-visible">
          <Suspense fallback={<SceneFallback label="MP3 PLAYER 3D" />}>
            <LazyMp3PlayerScene
              highlightedIndex={highlightedIdx}
              wheelAngle={wheelAngle}
              onSelectIndex={(i) => {
                setHighlightedIdx(i);
                incrementWheelTurn(1);
                playDialClick(soundEnabled);
              }}
              onPlayIndex={launchTrack}
              onStepWheel={stepTrack}
            />
          </Suspense>
        </div>
        <div className="mt-2 flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => stepTrack(-1)}
            style={{ backgroundColor: 'var(--sb-btn)', color: 'var(--sb-btn-ink)' }}
            className="win90-btn px-4 py-1.5 font-pixel text-[0.9375rem] font-bold"
          >
            ◀◀
          </button>
          <button
            type="button"
            onClick={() => launchTrack(highlightedIdx)}
            style={{ backgroundColor: 'var(--sb-accent)', color: 'var(--sb-accent-ink)' }}
            className="win90-btn px-5 py-1.5 font-pixel text-[0.9375rem] font-bold"
          >
            ▶II PLAY
          </button>
          <button
            type="button"
            onClick={() => stepTrack(1)}
            style={{ backgroundColor: 'var(--sb-btn)', color: 'var(--sb-btn-ink)' }}
            className="win90-btn px-4 py-1.5 font-pixel text-[0.9375rem] font-bold"
          >
            ▶▶
          </button>
        </div>
      </div>

      {/* RIGHT (~38%): 40px Headline + Sub + Playlist + CTA */}
      <div className="flex flex-col justify-center gap-5 text-left">
        <div>
          <span
            style={{ color: 'var(--sb-accent)' }}
            className="font-pixel text-[0.9375rem] font-bold tracking-widest"
          >
            SIDE B · 4 TRACKS
          </span>
          <h1 className="mt-1.5 text-[clamp(1.875rem,2.88vw,2.5rem)] font-bold leading-[1.2] tracking-[-0.02em]">
            레트로를 언제, 어떻게 디자인에 쓸까?
          </h1>
          <p
            style={{ color: 'var(--sb-muted)' }}
            className="mt-2 text-[1.25rem] font-semibold leading-snug"
          >
            트랙 1부터 순서대로 재생하세요.
          </p>
        </div>

        <div
          style={{ backgroundColor: 'var(--sb-window)' }}
          className="win90-bevel-in divide-y divide-black/15"
          role="listbox"
          aria-label="SIDE B 트랙 목록"
        >
          {SIDE_B_PLAYLIST.map((track, idx) => {
            const active = idx === highlightedIdx;
            return (
              <button
                key={track.num}
                type="button"
                role="option"
                aria-selected={active}
                onMouseEnter={() => setHighlightedIdx(idx)}
                onClick={() => launchTrack(idx)}
                style={
                  active
                    ? { backgroundColor: 'var(--sb-titlebar)', color: 'var(--sb-titlebar-ink)' }
                    : { backgroundColor: 'var(--sb-surface)', color: 'var(--sb-ink)' }
                }
                className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors"
              >
                <div className="flex min-w-0 items-baseline gap-3">
                  <span className="shrink-0 font-pixel text-[1rem] font-bold">{track.num}</span>
                  <span className="text-[1.1875rem] font-bold leading-snug">{track.title}</span>
                </div>
                <span className="shrink-0 font-pixel text-[0.9375rem]">{active ? '▶' : ''}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => launchTrack(0)}
          style={{ backgroundColor: 'var(--sb-accent)', color: 'var(--sb-accent-ink)' }}
          className="win90-btn self-start px-7 py-3 text-[1.25rem] font-bold"
        >
          ▶ 트랙 1 재생
        </button>
      </div>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
 * TRACK 1: FIT CHECKER (Revision 18)
 *   - 3 Relatable Cases:
 *       📸 네컷 사진 앱 (✓ 레트로 권장 — geometric 2-friends SVG, 2×2 vs vertical 1×4 film strip)
 *       ⏰ 알람 앱 (△ 부분 적용 — flip clock + modern dismiss/snooze)
 *       🚌 버스 도착 알림 앱 (✕ 비권장 — modern "7016 · 3분 후 도착" vs forced-retro CRT failure + 0.5s vs 4.2s bus race!)
 *   - Whenever ANY case lands on 비권장, the right phone shows "레트로를 억지로 넣으면?" with real red problem pins — never identical phones.
 * ────────────────────────────────────────────────────────────────────────── */
type FitAppId = 'fourcut' | 'alarm' | 'bus';

interface FitAppPreset {
  id: FitAppId;
  emoji: string;
  name: string;
  icon: string;
  desc: string;
  suggested: [0 | 1, 0 | 1, 0 | 1];
  defaultScore: number;
}

const FIT_APP_PRESETS: FitAppPreset[] = [
  {
    id: 'fourcut',
    emoji: '📸',
    name: '네컷 사진 앱',
    icon: 'app-fourcut',
    desc: '친구랑 찍고 꾸미는 앱',
    suggested: [1, 1, 1],
    defaultScore: 0.9,
  },
  {
    id: 'alarm',
    emoji: '⏰',
    name: '알람 앱',
    icon: 'app-alarm',
    desc: '매일 아침 쓰지만, 끄는 건 빨라야 하는 앱',
    suggested: [1, 1, 0],
    defaultScore: 0.56,
  },
  {
    id: 'bus',
    emoji: '🚌',
    name: '버스 도착 알림 앱',
    icon: 'app-bus',
    desc: '정류장에서 몇 분 남았는지 바로 봐야 하는 앱',
    suggested: [0, 0, 0],
    defaultScore: 0.14,
  },
];

const FIT_QUESTIONS: Array<{
  code: string;
  title: string;
  lowLabel: string;
  highLabel: string;
}> = [
  {
    code: 'Q1',
    title: '이 앱을 쓸 때 더 중요한 것은?',
    lowLabel: '빠르고 정확하게 (효율)',
    highLabel: '즐기며 머무르기 (경험)',
  },
  {
    code: 'Q2',
    title: '급하거나 실수하면 곤란한 순간이 있나요?',
    lowLabel: '자주 있다',
    highLabel: '거의 없다',
  },
  {
    code: 'Q3',
    title: '얼마나 자주 쓰나요?',
    lowLabel: '매일 여러 번',
    highLabel: '가끔',
  },
];

function computeFitScore(answers: Array<0 | 1 | null>, defaultScore: number): number {
  const valid = answers.filter((v): v is 0 | 1 => v !== null);
  if (valid.length === 0) return defaultScore;
  if (valid.length === 3) {
    const [q1, q2, q3] = valid;
    if (q1 === 0 && q2 === 0) return q3 === 0 ? 0.12 : 0.2;
    if (q1 === 1 && q2 === 1 && q3 === 1) return 0.9;
    if (q1 === 0 && q2 === 1 && q3 === 0) return 0.28;
    return 0.56;
  }
  const sum = valid.reduce<number>((acc, v) => acc + v, 0);
  return 0.16 + (sum / valid.length) * 0.72;
}

function computeFitVerdict(score: number): {
  label: '비권장' | '부분 적용' | '권장';
  badgeText: string;
  badgeColor: string;
  why: string;
} {
  if (score < 0.34) {
    return {
      label: '비권장',
      badgeText: '✕ 비권장',
      badgeColor: '#B84A39',
      why: '1초 안에 정보를 봐야 하는 앱에 레트로를 넣으면, 감성이 아니라 불편이 됩니다.',
    };
  }
  if (score < 0.67) {
    return {
      label: '부분 적용',
      badgeText: '△ 부분 적용',
      badgeColor: '#C58A28',
      why: '매일 쓰는 앱이라 분위기만 레트로로, 끄는 동작은 그대로 빠르게.',
    };
  }
  return {
    label: '권장',
    badgeText: '✓ 레트로 권장',
    badgeColor: '#3E7B4F',
    why: '급할 일 없이 즐기는 순간이라, 레트로가 경험 자체가 됩니다.',
  };
}

const FOURCUT_POSES: FourCutPose[] = [1, 2, 3, 4];

function CalloutBadge({ num, text }: { num: string; text?: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded bg-[#1E1E1E]/92 px-1.5 py-0.5 text-[0.6875rem] font-bold leading-none text-[#FFF6E5] shadow-sm">
      <span className="text-[#FFAA5B]">{num}</span>
      {text && <span>{text}</span>}
    </span>
  );
}

function RedProblemPin({ num, text }: { num: string; text: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded border border-[#FF9D94]/60 bg-[#B84A39] px-1.5 py-0.5 text-[0.6563rem] font-extrabold leading-tight text-white shadow-sm">
      <span className="text-[#FFE4A0]">{num}</span>
      <span>{text}</span>
    </span>
  );
}

/* Top animated comparison banner for 비권장 results: 0.5s vs 4.2s + bus driving away */
function BusMissedRaceBanner({ reducedMotion }: { reducedMotion: boolean }) {
  const [elapsed, setElapsed] = useState<number>(reducedMotion ? 4.2 : 0);

  useEffect(() => {
    if (reducedMotion) {
      setElapsed(4.2);
      return;
    }
    let rafId = 0;
    let start = performance.now();
    const cycleMs = 5400;
    const tick = (now: number) => {
      const dt = (now - start) % cycleMs;
      setElapsed(Math.min(4.2, dt / 1000));
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [reducedMotion]);

  const modernSec = Math.min(0.5, elapsed);
  const retroSec = Math.min(4.2, elapsed);
  const busProgress = Math.max(0, Math.min(1, (elapsed - 0.65) / 2.9));
  const busMissed = elapsed >= 2.2;

  return (
    <div className="rounded-lg border-2 border-[#B84A39]/55 bg-[#FFF6F4] px-3 py-2 text-left text-[#1E1E1E]">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[0.875rem] font-extrabold">
        <span>
          도착 시간 확인까지:{' '}
          <span className="text-[#2D6E41] tabular-nums">지금 앱 {modernSec.toFixed(1)}초</span>
          <span className="mx-1 text-[#6A6A6A]">vs</span>
          <span className="text-[#B84A39] tabular-nums">레트로 {retroSec.toFixed(1)}초</span>
        </span>
        <span
          className={`rounded px-2 py-0.5 text-[0.75rem] font-extrabold transition-opacity ${
            busMissed ? 'bg-[#B84A39] text-white opacity-100' : 'bg-[#EADAD7] text-[#5A403C] opacity-85'
          }`}
        >
          {busMissed ? '버스 놓침 🚌💨' : '레트로 로딩 중…'}
        </span>
      </div>

      {/* Tiny road animation: bus drives away while retro screen is still scrolling */}
      <div className="relative mt-1.5 h-6 w-full overflow-hidden rounded bg-[#EFE7E4] px-2">
        <div className="absolute inset-x-2 top-1/2 h-[2px] -translate-y-1/2 border-t-2 border-dashed border-[#B5A8A3]" />
        {/* Bus stop pole on left */}
        <span
          aria-hidden="true"
          className="absolute top-1 left-2 z-10 rounded bg-[#1F2A6B] px-1 py-0.2 text-[0.5625rem] font-bold text-white"
        >
          정류장
        </span>
        {/* Moving bus */}
        <div
          style={{
            left: `${16 + busProgress * 76}%`,
          }}
          className="absolute top-0.5 z-20 flex items-center gap-0.5 text-[0.9375rem] leading-none"
        >
          {busProgress > 0.12 && (
            <span className="text-[0.6875rem] opacity-75" aria-hidden="true">
              💨
            </span>
          )}
          <span aria-hidden="true">🚌</span>
        </div>
      </div>
    </div>
  );
}

function FitComparisonPhone({
  appId,
  mode,
  retroLevel,
  soundEnabled,
  reducedMotion,
}: {
  appId: FitAppId;
  mode: 'base' | 'result';
  retroLevel: 'plain' | 'partial' | 'full';
  soundEnabled: boolean;
  reducedMotion: boolean;
}) {
  const isForcedBroken = mode === 'result' && retroLevel === 'plain';
  const effectiveMode = mode === 'base' ? 'plain' : retroLevel;
  const isRetroFull = effectiveMode === 'full';
  const isRetroPartial = effectiveMode === 'partial';

  // Interactive Four-Cut countdown (3·2·1) + flash + slow developing (with skip)
  const [countdown, setCountdown] = useState<number | null>(null);
  const [flashOn, setFlashOn] = useState<boolean>(false);
  const [devPct, setDevPct] = useState<number>(100);
  const timerIdsRef = useRef<number[]>([]);

  // Animated Flip Clock for Alarm App right phone (07:30 <-> 07:31)
  const [flipMinute, setFlipMinute] = useState<string>('30');
  const [flipping, setFlipping] = useState<boolean>(false);

  // Forced-Retro Bus CRT interactive rotary refresh spin
  const [crtDialSpin, setCrtDialSpin] = useState<number>(0);

  const clearFourcutTimers = useCallback(() => {
    timerIdsRef.current.forEach((id) => {
      window.clearTimeout(id);
      window.clearInterval(id);
    });
    timerIdsRef.current = [];
  }, []);

  useEffect(() => {
    clearFourcutTimers();
    setCountdown(null);
    setFlashOn(false);
    setDevPct(100);
    return clearFourcutTimers;
  }, [appId, mode, retroLevel, clearFourcutTimers]);

  useEffect(() => {
    if (
      appId !== 'alarm' ||
      mode !== 'result' ||
      (!isRetroPartial && !isRetroFull) ||
      reducedMotion
    ) {
      setFlipMinute('30');
      setFlipping(false);
      return;
    }
    const interval = window.setInterval(() => {
      setFlipping(true);
      const t1 = window.setTimeout(() => {
        setFlipMinute((prev) => (prev === '30' ? '31' : '30'));
      }, 170);
      const t2 = window.setTimeout(() => {
        setFlipping(false);
      }, 420);
      timerIdsRef.current.push(t1, t2);
    }, 2600);
    return () => window.clearInterval(interval);
  }, [appId, mode, isRetroPartial, isRetroFull, reducedMotion]);

  const startFourcutShoot = () => {
    clearFourcutTimers();
    playDialClick(soundEnabled);
    if (reducedMotion) {
      setDevPct(100);
      return;
    }
    setCountdown(3);
    const t1 = window.setTimeout(() => {
      playDialClick(soundEnabled);
      setCountdown(2);
    }, 520);
    const t2 = window.setTimeout(() => {
      playDialClick(soundEnabled);
      setCountdown(1);
    }, 1040);
    const t3 = window.setTimeout(() => {
      setCountdown(null);
      playShutter(soundEnabled);
      setFlashOn(true);
      setDevPct(0);
      const tf = window.setTimeout(() => setFlashOn(false), 160);
      let pct = 0;
      const devInt = window.setInterval(() => {
        pct += 4;
        if (pct >= 100) {
          setDevPct(100);
          window.clearInterval(devInt);
        } else {
          setDevPct(pct);
        }
      }, 75);
      timerIdsRef.current.push(tf, devInt);
    }, 1560);
    timerIdsRef.current.push(t1, t2, t3);
  };

  const skipFourcutDevelop = () => {
    clearFourcutTimers();
    playSnap(soundEnabled);
    setCountdown(null);
    setFlashOn(false);
    setDevPct(100);
  };

  const phoneBgClass = isForcedBroken
    ? 'bg-[#091C0E] text-[#66FF8C]'
    : isRetroFull
      ? 'bg-[#221E1A] text-[#F4EBD9]'
      : isRetroPartial
        ? 'bg-[#F6ECDA] text-[#2B2620]'
        : 'bg-[#FFFFFF] text-[#111111]';

  const topTitle =
    mode === 'base'
      ? '지금 앱'
      : isForcedBroken
        ? '레트로를 억지로 넣으면?'
        : '레트로 적용 후';

  return (
    <div className="flex h-full max-h-full min-h-0 flex-1 flex-col items-center justify-center">
      <span
        style={{ color: isForcedBroken ? '#B84A39' : 'var(--sb-ink)' }}
        className="mb-1 shrink-0 text-[0.9375rem] font-bold tracking-tight"
      >
        {topTitle}
      </span>
      <div className="flex min-h-0 w-full flex-1 items-center justify-center overflow-hidden">
        <div
          style={{ aspectRatio: '9 / 19.5' }}
          className={`relative flex h-full max-h-full max-w-full flex-col overflow-hidden rounded-[22px] border-[3px] p-1.5 shadow-md ${
            isForcedBroken ? 'border-[#B84A39] bg-[#2D1412]' : 'border-[#1E1E1E] bg-[#1E1E1E]'
          }`}
        >
          <div
            className={`relative flex h-full w-full flex-1 flex-col justify-between overflow-hidden rounded-[16px] p-2 transition-all duration-300 ${phoneBgClass}`}
          >
          {/* ③ Grain overlay on Four-Cut Retro phone */}
          {appId === 'fourcut' && !isForcedBroken && (isRetroFull || isRetroPartial) && (
            <div
              aria-hidden="true"
              className="retro-grain-layer pointer-events-none absolute inset-0 z-20 opacity-45"
            />
          )}

          {/* Forced-Retro CRT scanlines + glitch flicker overlay for ANY 비권장 outcome */}
          {isForcedBroken && (
            <>
              <div
                aria-hidden="true"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(0deg, rgba(0,0,0,0.34) 0px, rgba(0,0,0,0.34) 2px, transparent 2px, transparent 4px)',
                }}
                className="pointer-events-none absolute inset-0 z-20"
              />
              {!reducedMotion && (
                <motion.div
                  aria-hidden="true"
                  animate={{ opacity: [0.04, 0.2, 0.06, 0.24, 0.05] }}
                  transition={{ repeat: Infinity, duration: 1.9 }}
                  className="pointer-events-none absolute inset-0 z-20 bg-[#3BFF75]/15"
                />
              )}
            </>
          )}

          {/* Camera flash overlay on Four-Cut Retro phone */}
          {flashOn && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-40 bg-white opacity-95"
            />
          )}

          {/* Top Phone Status Bar */}
          <div className="relative z-10 flex items-center justify-between border-b border-current/20 pb-1 text-[0.8125rem] font-bold">
            <span className="truncate">
              {appId === 'fourcut'
                ? isForcedBroken
                  ? 'CRT_CAM.EXE'
                  : isRetroFull || isRetroPartial
                    ? '4-CUT FILM'
                    : '네컷 사진'
                : appId === 'alarm'
                  ? isForcedBroken
                    ? 'CRT_ALARM.SYS'
                    : isRetroPartial || isRetroFull
                      ? 'RETRO ALARM'
                      : '알람'
                  : isForcedBroken
                    ? 'BUS_TERM v1.0'
                    : '버스 도착 알림'}
            </span>
            <span className="font-pixel text-[0.6875rem] opacity-85">
              {appId === 'bus' ? '08:24' : '07:30'}
            </span>
          </div>

          {/* ── FORCED-RETRO BROKEN OVERRIDE FOR NON-BUS APPS WHEN USER FORCES 비권장 ── */}
          {isForcedBroken && appId !== 'bus' ? (
            <div className="relative z-10 my-1.5 flex flex-1 flex-col justify-between gap-2 text-left font-pixel">
              <div className="space-y-1.5 rounded border border-[#4DFF7C]/45 bg-[#061209]/90 p-2">
                <p className="text-[0.75rem] leading-snug text-[#46D96E]/80 blur-[0.45px]">
                  {appId === 'fourcut' ? 'LOADING 4-CUT... 4.2s' : 'ALARM_WAIT... 4.2s'}
                </p>
                <div className="overflow-hidden border border-[#3BFF75]/35 bg-black/50 py-1">
                  <motion.p
                    animate={reducedMotion ? undefined : { x: ['100%', '-120%'] }}
                    transition={{ repeat: Infinity, duration: 4, ease: 'linear' }}
                    className="whitespace-nowrap text-[0.75rem] text-[#7CFF9B]"
                  >
                    ...처리 중...잠시만...기다려...주세요...
                  </motion.p>
                </div>
                <div className="flex flex-wrap gap-1 pt-0.5 font-sans">
                  <RedProblemPin num="①" text="시간·글자 가독성 저하" />
                  <RedProblemPin num="②" text="정보가 4초 늦게 뜸" />
                </div>
              </div>

              <div className="rounded border-2 border-dashed border-[#4DFF7C]/45 bg-[#0D2815] p-2 font-sans">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[0.6875rem] font-bold text-[#9CFFB4]">
                    {appId === 'alarm' ? '알람 끄기 = 다이얼 3회전' : '저장 = 5초 대기'}
                  </span>
                  <RedProblemPin num="③" text="조작 방해" />
                </div>
              </div>

              {/* Bold Red Rubber Stamp */}
              <motion.div
                initial={reducedMotion ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 1.4 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: 'spring', stiffness: 360, damping: 22 }}
                className="pointer-events-none absolute inset-x-1 top-1/2 z-30 -translate-y-1/2 -rotate-6 rounded border-[3px] border-[#FF6B5E] bg-[#1E0806]/92 px-2 py-2 text-center font-sans shadow-lg"
              >
                <p className="text-[0.8125rem] font-extrabold leading-tight text-[#FFE0DC]">
                  ✕ 비권장 — 원래대로 유지
                </p>
              </motion.div>
            </div>
          ) : (
            <>
              {/* ── APP 1: 📸 네컷 사진 앱 (Geometric 2 Friends SVG — 2×2 Modern vs Vertical 1×4 Film Strip) ── */}
              {appId === 'fourcut' && (
                <div className="relative z-10 my-1 flex min-h-0 flex-1 flex-col justify-between gap-1.5 overflow-hidden">
                  {!isRetroFull && !isRetroPartial ? (
                    /* Left Phone ("지금 앱"): Clean 2×2 Grid with exact 3:4 portrait cells & 8px gap */
                    <>
                      <div className="flex min-h-0 flex-1 items-center justify-center">
                        <div className="grid w-full grid-cols-2 gap-2 rounded-lg border border-[#E2E5EA] bg-[#FFFFFF] p-1.5">
                          {FOURCUT_POSES.map((pose) => (
                            <div
                              key={pose}
                              style={{
                                aspectRatio: '3 / 4',
                                backgroundColor: FOURCUT_POSE_BG[pose],
                              }}
                              className="w-full overflow-hidden rounded border border-[#E9ECEF]"
                            >
                              <FourCutFriendsSvg pose={pose} className="block h-full w-full" />
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center justify-center pt-0.5">
                        <span className="flex h-7 w-7 items-center justify-center rounded-full border-4 border-[#111111]/25 bg-[#111111]" />
                      </div>
                    </>
                  ) : (
                    /* Right Phone ("레트로 적용 후"): Vertical 1×4 Film Strip with Sprocket Holes, Grain, Warm Fade, Light Leak, Date Stamp */
                    <>
                      {/* ① Countdown + Trigger Bar */}
                      <div className="flex items-center justify-between gap-1">
                        <button
                          type="button"
                          onClick={startFourcutShoot}
                          className="rounded bg-[#C36E3F] px-2 py-0.5 text-[0.6875rem] font-bold text-white shadow-sm transition-colors hover:bg-[#A7592E]"
                        >
                          ① 3·2·1 촬영
                        </button>
                        {devPct < 100 ? (
                          <button
                            type="button"
                            onClick={skipFourcutDevelop}
                            className="rounded bg-[#F4EBD9] px-2 py-0.5 text-[0.6875rem] font-bold text-[#1E1E1E]"
                          >
                            ④ 바로 보기
                          </button>
                        ) : (
                          <span className="font-pixel text-[0.6563rem] font-bold text-[#FF9D52]">
                            ③ &apos;26 11 26
                          </span>
                        )}
                      </div>

                      {/* ② Vertical 1×4 Black 35mm Film Strip with Sprocket Holes + Warm Light Leak */}
                      <div className="relative mx-auto flex w-[84%] flex-1 items-stretch overflow-hidden rounded bg-[#100F0E] px-2 py-1.5 shadow-inner">
                        {/* Left Sprocket Holes */}
                        <div
                          aria-hidden="true"
                          className="mr-1.5 flex flex-col justify-between py-0.5"
                        >
                          {Array.from({ length: 8 }).map((_, i) => (
                            <span key={i} className="h-2 w-1.5 rounded-[1px] bg-[#E8DFCE]/80" />
                          ))}
                        </div>

                        {/* Vertical 1×4 Strip of the Same 4 Friend Poses */}
                        <div className="relative grid flex-1 grid-cols-1 grid-rows-4 gap-1">
                          {FOURCUT_POSES.map((pose) => (
                            <div
                              key={pose}
                              style={{ backgroundColor: FOURCUT_POSE_BG[pose] }}
                              className="relative flex items-center justify-center overflow-hidden border border-[#F4EBD9]/25"
                            >
                              <div
                                style={{
                                  filter: `brightness(${(0.18 + (devPct / 100) * 0.84).toFixed(2)}) blur(${(
                                    (1 - devPct / 100) *
                                    3.6
                                  ).toFixed(1)}px) sepia(0.24) contrast(1.06) saturate(0.92)`,
                                }}
                                className="flex h-full w-full items-center justify-center transition-[filter] duration-75"
                              >
                                <FourCutFriendsSvg pose={pose} className="h-full w-full" />
                              </div>
                            </div>
                          ))}

                          {/* Subtle Warm Orange Film Light Leak along right edge */}
                          <div
                            aria-hidden="true"
                            style={{
                              background:
                                'linear-gradient(105deg, transparent 58%, rgba(255, 138, 62, 0.26) 86%, rgba(255, 92, 42, 0.36) 100%)',
                            }}
                            className="pointer-events-none absolute inset-0 z-10 mix-blend-screen"
                          />

                          {/* Film Date Stamp on Bottom Frame */}
                          <span className="pointer-events-none absolute right-1 bottom-0.5 z-20 font-pixel text-[0.5625rem] font-bold tracking-wider text-[#FF9942] drop-shadow-[0_1px_1px_rgba(0,0,0,0.9)]">
                            &apos;26 11 26
                          </span>

                          {/* ① Live Countdown Overlay ("3 · 2 · 1") */}
                          {countdown !== null && (
                            <motion.div
                              key={countdown}
                              initial={{ scale: 1.5, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              className="absolute inset-0 z-30 flex items-center justify-center bg-black/55 font-pixel text-[2.375rem] font-bold text-[#FFD584]"
                            >
                              {countdown}
                            </motion.div>
                          )}

                          {/* ④ Developing Progress Pill */}
                          {devPct < 100 && countdown === null && (
                            <div className="pointer-events-none absolute inset-x-1 bottom-1 z-20 rounded bg-black/82 py-0.5 text-center font-pixel text-[0.625rem] font-bold text-[#FFD584]">
                              인화 중 {devPct}%
                            </div>
                          )}
                        </div>

                        {/* Right Sprocket Holes */}
                        <div
                          aria-hidden="true"
                          className="ml-1.5 flex flex-col justify-between py-0.5"
                        >
                          {Array.from({ length: 8 }).map((_, i) => (
                            <span key={i} className="h-2 w-1.5 rounded-[1px] bg-[#E8DFCE]/80" />
                          ))}
                        </div>
                      </div>

                      {/* Callout Summary Strip */}
                      <div className="flex flex-wrap items-center justify-center gap-1 pt-0.5">
                        <CalloutBadge num="②" text="1×4 필름" />
                        <CalloutBadge num="③" text="그레인·날짜" />
                        <CalloutBadge num="④" text="인화+스킵" />
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* ── APP 2: ⏰ 알람 앱 ── */}
              {appId === 'alarm' && (
                <div className="relative z-10 my-1.5 flex flex-1 flex-col justify-between gap-2">
                  {!isRetroPartial && !isRetroFull ? (
                    /* Left Phone: Clean Modern White Alarm */
                    <>
                      <div className="flex flex-1 flex-col items-center justify-center text-center">
                        <span className="text-[0.75rem] font-semibold text-[#5A5A5A]">오전 알람</span>
                        <p className="mt-1 font-sans text-[2.375rem] font-bold leading-none tracking-tight text-[#111111] tabular-nums">
                          07:30
                        </p>
                        <span className="mt-1.5 text-[0.75rem] font-medium text-[#5A5A5A]">
                          출근 준비
                        </span>
                      </div>
                      <div className="space-y-1.5">
                        <div className="rounded-xl bg-[#1F2A6B] py-2.5 text-center text-[0.9375rem] font-bold text-white">
                          끄기
                        </div>
                        <div className="rounded-xl bg-[#EAECEF] py-2 text-center text-[0.875rem] font-bold text-[#1E1E1E]">
                          다시 알림 (5분)
                        </div>
                      </div>
                    </>
                  ) : (
                    /* Right Phone: ① Animated Flip Clock, ② Retro Bell Icon, ③ Big Modern Dismiss/Snooze labeled "조작은 현대식 유지" */
                    <>
                      <div className="flex flex-1 flex-col items-center justify-center gap-2">
                        {/* ② Retro Twin-Bell Ringing Icon */}
                        <div className="flex items-center gap-1.5 rounded-full border border-[#C36E3F]/45 bg-[#FFF7E6] px-2.5 py-0.5 text-[0.6875rem] font-bold text-[#7A3F1D]">
                          <motion.span
                            animate={
                              reducedMotion ? undefined : { rotate: [-12, 12, -10, 10, 0] }
                            }
                            transition={{ repeat: Infinity, repeatDelay: 1.6, duration: 0.45 }}
                            className="inline-block"
                          >
                            ⏰
                          </motion.span>
                          <span>② 레트로 벨소리</span>
                        </div>

                        {/* ① Mechanical Split-Flap Flip Clock */}
                        <div className="flex items-center gap-1" style={{ perspective: '420px' }}>
                          <div className="relative flex h-[54px] w-[52px] items-center justify-center rounded-md border border-[#111111] bg-[#221F1C] font-pixel text-[1.75rem] font-bold text-[#FAF4E4] shadow">
                            <span>07</span>
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-x-0 top-1/2 h-[1.5px] bg-black/75"
                            />
                          </div>
                          <span className="font-pixel text-[1.5rem] font-bold text-[#C36E3F]">:</span>
                          <motion.div
                            animate={flipping ? { rotateX: [0, -78, 0] } : { rotateX: 0 }}
                            transition={{ duration: 0.38, ease: 'easeInOut' }}
                            className="relative flex h-[54px] w-[52px] items-center justify-center rounded-md border border-[#111111] bg-[#221F1C] font-pixel text-[1.75rem] font-bold text-[#FAF4E4] shadow"
                          >
                            <span>{flipMinute}</span>
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-x-0 top-1/2 h-[1.5px] bg-black/75"
                            />
                          </motion.div>
                        </div>
                        <CalloutBadge num="①" text="플립 시계 애니메이션" />
                      </div>

                      {/* ③ Large Modern Dismiss / Snooze Buttons Kept Intact! */}
                      <div className="space-y-1.5 rounded-xl border-2 border-dashed border-[#1F2A6B]/55 bg-white/95 p-1.5">
                        <div className="text-center text-[0.6875rem] font-extrabold text-[#1F2A6B]">
                          ③ 조작은 현대식 유지
                        </div>
                        <div className="rounded-lg bg-[#1F2A6B] py-2 text-center text-[0.9375rem] font-bold text-white">
                          끄기
                        </div>
                        <div className="rounded-lg bg-[#E4E7EC] py-1.5 text-center text-[0.8125rem] font-bold text-[#1E1E1E]">
                          다시 알림
                        </div>
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* ── APP 3: 🚌 버스 도착 알림 앱 (Modern Clean vs Forced-Retro CRT Broken) ── */}
              {appId === 'bus' && (
                <div className="relative z-10 my-1.5 flex flex-1 flex-col justify-between gap-1.5 text-left">
                  {mode === 'base' || !isForcedBroken ? (
                    /* Left Phone ("지금 앱"): Ultra-clear modern Seoul Bus Arrival UI */
                    <>
                      <div className="rounded-xl border border-[#DCE3EE] bg-[#F5F8FD] p-2.5">
                        <div className="flex items-center justify-between">
                          <span className="rounded-md bg-[#2A64C5] px-2 py-0.5 text-[1.0625rem] font-black tracking-tight text-white tabular-nums">
                            7016
                          </span>
                          <span className="rounded bg-[#E6F4EA] px-1.5 py-0.5 text-[0.6875rem] font-bold text-[#256D3B]">
                            여유
                          </span>
                        </div>
                        <p className="mt-1.5 text-[1.375rem] font-black leading-none tracking-tight text-[#111111]">
                          3분 후 도착
                        </p>
                        <p className="mt-1 text-[0.75rem] font-semibold text-[#5A5A5A]">
                          다음 버스 · <strong className="text-[#1F2A6B]">12분 후</strong>
                        </p>
                      </div>

                      {/* Simple Stop List */}
                      <div className="flex-1 space-y-1 rounded-lg border border-[#E6E9EF] bg-white px-2.5 py-2 text-[0.75rem]">
                        <p className="text-[0.6875rem] font-bold text-[#5A5A5A]">실시간 정류장</p>
                        <div className="flex items-center gap-2 font-bold text-[#2A64C5]">
                          <span className="h-2 w-2 rounded-full bg-[#2A64C5]" />
                          <span>홍대입구역 (현재 정류장)</span>
                        </div>
                        <div className="flex items-center gap-2 text-[#444444]">
                          <span className="h-2 w-2 rounded-full bg-[#B9C2D0]" />
                          <span>동교동삼거리 · 2정거장 전</span>
                        </div>
                        <div className="flex items-center gap-2 text-[#5A5A5A]">
                          <span className="h-2 w-2 rounded-full bg-[#D1D7E0]" />
                          <span>신촌오거리 · 다음 버스</span>
                        </div>
                      </div>
                    </>
                  ) : (
                    /* Right Phone ("레트로를 억지로 넣으면?"): Green CRT + Scanlines + Slow 4s Marquee + Rotary Refresh + Clipped Next Bus + 4 Red Pins */
                    <>
                      {/* ① Green CRT + Scanlines + Glitch */}
                      <div className="space-y-1 rounded border border-[#4DFF7C]/45 bg-[#041107]/90 p-1.5">
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-pixel text-[0.8125rem] font-bold text-[#52E87B]/75 blur-[0.45px]">
                            BUS #7016
                          </span>
                          <RedProblemPin num="①" text="시간이 잘 안 보여요" />
                        </div>

                        {/* ② Slow 4s LED Marquee Ticker */}
                        <div className="overflow-hidden rounded border border-[#3BFF75]/40 bg-black/75 py-1">
                          <motion.p
                            animate={reducedMotion ? undefined : { x: ['100%', '-135%'] }}
                            transition={{ repeat: Infinity, duration: 4, ease: 'linear' }}
                            className="whitespace-nowrap font-pixel text-[0.75rem] tracking-widest text-[#70FF96]"
                          >
                            ...7016번...약...3분...후...도착...예정...
                          </motion.p>
                        </div>
                        <div className="flex justify-end">
                          <RedProblemPin num="②" text="정보가 늦게 떠요" />
                        </div>
                      </div>

                      {/* ③ Refresh requires turning a tiny rotary dial */}
                      <div className="flex items-center justify-between gap-1.5 rounded border border-[#4DFF7C]/40 bg-[#0B2212] px-2 py-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            playRatchetTick(soundEnabled);
                            setCrtDialSpin((s) => s + 120);
                          }}
                          className="flex items-center gap-1.5 text-left"
                        >
                          <motion.span
                            animate={{ rotate: crtDialSpin }}
                            transition={{ duration: 0.45 }}
                            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 border-[#6DFF93] bg-[#081A0D] font-pixel text-[0.6875rem] font-bold text-[#7CFF9B]"
                          >
                            ↻
                          </motion.span>
                          <span className="font-pixel text-[0.625rem] leading-tight text-[#8AFFA7]">
                            다이얼 돌려
                            <br />
                            새로고침
                          </span>
                        </button>
                        <RedProblemPin num="③" text="새로고침이 번거로워요" />
                      </div>

                      {/* ④ Ornate Pixel Frame & Oversized Pixel Bus Clipping Next Bus Info */}
                      <div className="relative overflow-hidden rounded border-4 border-double border-[#55E67A]/70 bg-[#07180C] p-1.5">
                        <div className="flex items-center gap-1.5">
                          <RetroObjectIllustration id="app-bus" className="h-9 w-9 shrink-0 opacity-90" />
                          <div className="min-w-0 overflow-hidden font-pixel text-[0.625rem] text-[#7CFF9B]/80">
                            <p className="truncate">다음 버스: 12분…</p>
                            <p className="truncate opacity-55">정류장 목록 잘림…</p>
                          </div>
                        </div>
                        <div className="mt-1 flex justify-end">
                          <RedProblemPin num="④" text="필요한 정보가 가려져요" />
                        </div>
                      </div>

                      {/* Bold Red Angled Rubber Stamp */}
                      <motion.div
                        initial={
                          reducedMotion ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 1.45 }
                        }
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ type: 'spring', stiffness: 360, damping: 22 }}
                        className="pointer-events-none absolute inset-x-1 top-[46%] z-30 -translate-y-1/2 -rotate-6 rounded border-[3px] border-[#FF6B5E] bg-[#1E0806]/92 px-2 py-1.5 text-center shadow-lg"
                      >
                        <p className="text-[0.7813rem] font-extrabold leading-tight text-[#FFE3DF]">
                          ✕ 비권장 — 원래대로 유지
                        </p>
                      </motion.div>
                    </>
                  )}
                </div>
              )}
            </>
          )}

          {/* Bottom Phone Status Pill */}
          {mode === 'base' ? (
            <div
              className={`relative z-10 rounded py-1 text-center text-[0.8125rem] font-bold ${
                retroLevel === 'plain'
                  ? 'bg-[#2D6E41] text-white'
                  : 'bg-[#EAEAEA] text-[#333333]'
              }`}
            >
              {retroLevel === 'plain' ? '✓ 이대로가 정답' : '지금 앱 (현대 UI)'}
            </div>
          ) : isForcedBroken ? (
            <div className="relative z-10 rounded bg-[#B84A39] py-1 text-center text-[0.7813rem] font-bold text-white">
              ✕ 비권장 · 원래대로 유지
            </div>
          ) : retroLevel === 'partial' ? (
            <div className="relative z-10 rounded bg-[#C58A28] py-1 text-center text-[0.8125rem] font-bold text-white">
              △ 부분 적용
            </div>
          ) : (
            <div className="relative z-10 rounded bg-[#3E7B4F] py-1 text-center text-[0.8125rem] font-bold text-white">
              ✓ 레트로 권장
            </div>
          )}
          </div>
        </div>
      </div>
    </div>
  );
}

function FitCheckerInteractive() {
  const { setFitCheckerVerdict, setFitCheckerAppName, soundEnabled, reducedMotion } = useRetro();
  const [step, setStep] = useState<number>(0);
  const [selectedApp, setSelectedApp] = useState<FitAppPreset>(FIT_APP_PRESETS[0]);
  const [answers, setAnswers] = useState<Array<0 | 1 | null>>([null, null, null]);

  const score = useMemo(
    () => computeFitScore(answers, selectedApp.defaultScore),
    [answers, selectedApp.defaultScore]
  );

  const verdict = computeFitVerdict(score);

  const retroLevel: 'plain' | 'partial' | 'full' =
    score < 0.34 ? 'plain' : score < 0.67 ? 'partial' : 'full';

  return (
    <div className="grid h-full min-h-0 w-full grid-cols-1 items-stretch gap-3.5 overflow-hidden lg:grid-cols-[minmax(0,1.35fr)_minmax(440px,1.12fr)]">
      {/* LEFT (~55%): Big 3D VU Meter + STEP ① App Cards / STEP ② Q1..Q3 */}
      <div className="flex h-full min-h-0 flex-col gap-2.5 overflow-hidden">
        <div
          style={{ backgroundColor: 'var(--sb-surface)' }}
          className="win90-bevel-in sideb-theme-transition relative flex min-h-0 flex-1 flex-col items-center justify-center overflow-visible p-1.5"
        >
          <Suspense fallback={<SceneFallback label="RETRO METER 3D" />}>
            <LazyRetroMeterScene score={score} />
          </Suspense>
        </div>

        {/* Bottom Control Deck: 3 Cases or Q1..Q3 */}
        <div
          style={{ backgroundColor: 'var(--sb-surface)', color: 'var(--sb-ink)' }}
          className="win90-bevel-in shrink-0 space-y-2.5 p-3 text-left"
        >
          {step === 0 && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h1 className="text-[clamp(20px,2.5vh,28px)] font-bold leading-snug">
                  어떤 앱에 레트로를 넣어 볼까요?
                </h1>
                <span
                  style={{ backgroundColor: verdict.badgeColor }}
                  className="px-3 py-1 text-[1rem] font-bold text-white"
                >
                  {verdict.badgeText}
                </span>
              </div>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {FIT_APP_PRESETS.map((app) => {
                  const active = app.id === selectedApp.id;
                  return (
                    <button
                      key={app.id}
                      type="button"
                      onClick={() => {
                        playSnap(soundEnabled);
                        setSelectedApp(app);
                        setAnswers([null, null, null]);
                        setFitCheckerAppName(app.name);
                        setFitCheckerVerdict(computeFitVerdict(app.defaultScore).label);
                      }}
                      style={
                        active
                          ? { backgroundColor: 'var(--sb-titlebar)', color: 'var(--sb-titlebar-ink)' }
                          : { backgroundColor: 'var(--sb-btn)', color: 'var(--sb-btn-ink)' }
                      }
                      className={`flex flex-col items-start gap-1 px-3.5 py-3 text-left ${
                        active ? 'win90-btn-pressed' : 'win90-btn'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <RetroObjectIllustration id={app.icon} className="h-8 w-8 shrink-0" />
                        <span className="text-[1.14rem] font-bold leading-tight">
                          {app.emoji} {app.name}
                        </span>
                      </div>
                      <span className="text-[1rem] leading-snug opacity-90">{app.desc}</span>
                    </button>
                  );
                })}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <p className="text-[1.25rem] font-bold leading-snug">{verdict.why}</p>
                <button
                  type="button"
                  onClick={() => {
                    playSwitch(soundEnabled);
                    setStep(1);
                  }}
                  style={{ backgroundColor: 'var(--sb-accent)', color: 'var(--sb-accent-ink)' }}
                  className="win90-btn shrink-0 px-5 py-2 text-[1.14rem] font-bold"
                >
                  3문항 직접 진단 ▶
                </button>
              </div>
            </>
          )}

          {step >= 1 && step <= 3 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-[1.14rem]">
                <strong>
                  {selectedApp.emoji} {selectedApp.name}
                </strong>
                <span style={{ color: 'var(--sb-accent)' }} className="font-pixel text-[0.9375rem] font-bold">
                  STEP {step} / 3
                </span>
              </div>

              <p className="text-[1.375rem] font-bold leading-snug">
                <span className="mr-2 font-pixel text-[1rem] opacity-80">
                  {FIT_QUESTIONS[step - 1].code}
                </span>
                {FIT_QUESTIONS[step - 1].title}
              </p>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {([0, 1] as const).map((val) => {
                  const isSuggested = selectedApp.suggested[step - 1] === val;
                  const label =
                    val === 0
                      ? FIT_QUESTIONS[step - 1].lowLabel
                      : FIT_QUESTIONS[step - 1].highLabel;
                  return (
                    <button
                      key={val}
                      type="button"
                      onClick={() => {
                        playSwitch(soundEnabled);
                        const nextAns = [...answers];
                        nextAns[step - 1] = val;
                        setAnswers(nextAns);
                        const nextScore = computeFitScore(nextAns, selectedApp.defaultScore);
                        setFitCheckerAppName(selectedApp.name);
                        setFitCheckerVerdict(computeFitVerdict(nextScore).label);
                        setStep(step + 1);
                      }}
                      style={
                        isSuggested
                          ? { backgroundColor: 'var(--sb-accent)', color: 'var(--sb-accent-ink)' }
                          : { backgroundColor: 'var(--sb-btn)', color: 'var(--sb-btn-ink)' }
                      }
                      className="win90-btn flex items-center justify-between gap-2 px-4 py-3 text-left"
                    >
                      <span className="text-[1.14rem] font-bold">{label}</span>
                      {isSuggested && (
                        <span className="shrink-0 text-[1rem] font-bold">★ 추천</span>
                      )}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => {
                  playDialClick(soundEnabled);
                  setStep(step - 1);
                }}
                style={{ backgroundColor: 'var(--sb-btn)', color: 'var(--sb-btn-ink)' }}
                className="win90-btn px-4 py-1.5 text-[1rem] font-bold"
              >
                ◀ 이전으로
              </button>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[1.375rem] font-bold">
                  {selectedApp.emoji} {selectedApp.name} 진단 결과
                </span>
                <span
                  style={{ backgroundColor: verdict.badgeColor }}
                  className="px-3.5 py-1 text-[1.14rem] font-bold text-white"
                >
                  {verdict.badgeText}
                </span>
              </div>
              <p className="text-[1.25rem] font-bold leading-snug">{verdict.why}</p>
              <button
                type="button"
                onClick={() => {
                  playDialClick(soundEnabled);
                  setAnswers([null, null, null]);
                  setStep(0);
                }}
                style={{ backgroundColor: 'var(--sb-btn)', color: 'var(--sb-btn-ink)' }}
                className="win90-btn px-4 py-2 text-[1.14rem] font-bold"
              >
                ↻ 다른 앱 선택하기
              </button>
            </div>
          )}
        </div>
      </div>

      {/* RIGHT (~45%): TWO 9:19.5 PHONES SCALED TO FIT HEIGHT + RACE BANNER ON 비권장 */}
      <div className="flex h-full min-h-0 min-w-0 flex-col justify-between gap-2.5 overflow-hidden text-left">
        <div
          style={{ backgroundColor: 'var(--sb-surface)' }}
          className="win90-bevel-in flex min-h-0 flex-1 flex-col justify-between gap-2 overflow-hidden p-3"
        >
          <div className="flex shrink-0 flex-wrap items-center justify-between gap-2">
            <h2 className="text-[clamp(18px,2.2vh,24px)] font-bold">
              {retroLevel === 'plain'
                ? '지금 앱 vs 레트로를 억지로 넣으면?'
                : '지금 앱 vs 레트로 적용 후'}
            </h2>
            <span
              style={{ backgroundColor: verdict.badgeColor }}
              className="px-3 py-0.5 text-[0.9375rem] font-bold text-white"
            >
              {selectedApp.name} · {verdict.badgeText}
            </span>
          </div>

          {/* Animated 0.5s vs 4.2s Bus Missed Race on every 비권장 outcome */}
          {retroLevel === 'plain' && <BusMissedRaceBanner reducedMotion={reducedMotion} />}

          <div className="flex min-h-0 flex-1 items-center justify-center gap-3 overflow-hidden py-0.5">
            <FitComparisonPhone
              appId={selectedApp.id}
              mode="base"
              retroLevel={retroLevel}
              soundEnabled={soundEnabled}
              reducedMotion={reducedMotion}
            />
            <FitComparisonPhone
              appId={selectedApp.id}
              mode="result"
              retroLevel={retroLevel}
              soundEnabled={soundEnabled}
              reducedMotion={reducedMotion}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
 * TRACK 2-1: TANGIBLE INTERACTION (Revision 14)
 *   - 3D knob supports circular pointer drag + click sound + navigator.vibrate(8)
 *   - 10-segment 3D LED ring + pulsing 3D speaker beside it
 *   - "👀 화면 가리고 해보기" frosted blind mode + real measured comparison table (20px+)
 * ────────────────────────────────────────────────────────────────────────── */
function TangibleDialDemo() {
  const { soundEnabled, incrementDialClick } = useRetro();

  const [sliderVal, setSliderVal] = useState<number>(3);
  const [sliderTouches, setSliderTouches] = useState<number>(0);
  const [sliderStartMs, setSliderStartMs] = useState<number | null>(null);
  const [sliderElapsedSec, setSliderElapsedSec] = useState<number | null>(null);
  const [sliderBlindErr, setSliderBlindErr] = useState<number | null>(null);

  const [dialVal, setDialVal] = useState<number>(3);
  const [dialClicks, setDialClicks] = useState<number>(0);
  const [dialStartMs, setDialStartMs] = useState<number | null>(null);
  const [dialElapsedSec, setDialElapsedSec] = useState<number | null>(null);
  const [dialBlindErr, setDialBlindErr] = useState<number | null>(null);

  const [blindMode, setBlindMode] = useState<boolean>(false);
  const [blindRevealed, setBlindRevealed] = useState<boolean>(false);

  const dialValRef = useRef<number>(dialVal);
  dialValRef.current = dialVal;
  const dialStartMsRef = useRef<number | null>(dialStartMs);
  dialStartMsRef.current = dialStartMs;

  const handleDialChange = useCallback(
    (next: number) => {
      const clamped = Math.max(1, Math.min(10, next));
      if (dialValRef.current === clamped) return;
      dialValRef.current = clamped;
      setDialVal(clamped);

      playDialClick(soundEnabled);
      try {
        navigator.vibrate?.(8);
      } catch {
        // ignore
      }
      incrementDialClick(1);
      setDialClicks((c) => c + 1);

      const now = Date.now();
      const base = dialStartMsRef.current ?? now;
      if (dialStartMsRef.current === null) {
        dialStartMsRef.current = base;
        setDialStartMs(base);
      }
      if (!blindMode && clamped === 7) {
        setDialElapsedSec(Number(Math.max(0.2, (now - base) / 1000).toFixed(1)));
      }
    },
    [soundEnabled, incrementDialClick, blindMode]
  );

  const handleSliderChange = (next: number) => {
    setSliderVal(next);
    setSliderTouches((t) => t + 1);
    const now = Date.now();
    const base = sliderStartMs ?? now;
    if (sliderStartMs === null) setSliderStartMs(now);
    if (!blindMode && next === 7) {
      setSliderElapsedSec(Number(Math.max(0.2, (now - base) / 1000).toFixed(1)));
    }
  };

  const toggleBlindMode = () => {
    playSwitch(soundEnabled);
    if (!blindMode) {
      // Start fresh blind test at 2
      setBlindMode(true);
      setBlindRevealed(false);
      setSliderVal(2);
      setDialVal(2);
      setSliderStartMs(Date.now());
      setDialStartMs(Date.now());
    } else {
      setBlindMode(false);
      setBlindRevealed(false);
    }
  };

  const handleRevealBlind = () => {
    playSnap(soundEnabled);
    setBlindRevealed(true);
    setSliderBlindErr(Math.abs(sliderVal - 7));
    setDialBlindErr(Math.abs(dialVal - 7));
    if (sliderStartMs) {
      setSliderElapsedSec(Number(((Date.now() - sliderStartMs) / 1000).toFixed(1)));
    }
    if (dialStartMs) {
      setDialElapsedSec(Number(((Date.now() - dialStartMs) / 1000).toFixed(1)));
    }
  };

  const showNumbers = !blindMode || blindRevealed;

  return (
    <div className="grid h-full min-h-0 w-full grid-cols-1 items-stretch gap-4 overflow-hidden lg:grid-cols-[minmax(0,1.55fr)_minmax(400px,1fr)]">
      {/* LEFT HERO (~61%): BIG 3D Circular-Drag Rotary Dial + 10-LED Ring + Pulsing Speaker */}
      <div
        style={{ backgroundColor: 'var(--sb-surface)' }}
        className="win90-bevel-in sideb-theme-transition relative flex h-full min-h-0 flex-col items-center justify-between overflow-hidden p-3"
      >
        <div className="z-10 flex w-full flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2.5">
            <span style={{ color: 'var(--sb-ink)' }} className="text-[1.14rem] font-bold">
              {blindMode && !blindRevealed
                ? '눈을 감고 딸깍 소리로 7을 맞춰 보세요 (시작: 2)'
                : '노브를 원형으로 드래그해 7을 맞춰 보세요'}
            </span>
            {showNumbers && (
              <span
                className={`font-pixel text-[1.14rem] font-bold tabular-nums ${
                  dialVal === 7 ? 'text-[#255934]' : 'text-[#9E4E24]'
                }`}
              >
                {dialVal} / 10 {dialVal === 7 ? '✓' : ''}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleBlindMode}
              style={
                blindMode
                  ? { backgroundColor: 'var(--sb-titlebar)', color: 'var(--sb-titlebar-ink)' }
                  : { backgroundColor: 'var(--sb-accent)', color: 'var(--sb-accent-ink)' }
              }
              className="win90-btn px-4 py-1.5 text-[1.0625rem] font-bold"
            >
              {blindMode ? '👀 가리기 해제' : '👀 화면 가리고 해보기'}
            </button>
            {blindMode && !blindRevealed && (
              <button
                type="button"
                onClick={handleRevealBlind}
                style={{ backgroundColor: '#3E7B4F', color: '#FFFFFF' }}
                className="win90-btn px-4 py-1.5 text-[1.0625rem] font-bold"
              >
                정답 확인 ✓
              </button>
            )}
          </div>
        </div>

        <div className="h-full min-h-0 w-full flex-1 overflow-visible">
          <Suspense fallback={<SceneFallback label="TACTILE DIAL 3D" />}>
            <LazyTactileDialScene
              value={dialVal}
              blindMode={blindMode && !blindRevealed}
              onChangeValue={handleDialChange}
            />
          </Suspense>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => handleDialChange(dialVal - 1)}
            style={{ backgroundColor: 'var(--sb-btn)', color: 'var(--sb-btn-ink)' }}
            className="win90-btn px-4 py-1.5 text-[1.0625rem] font-bold"
          >
            <span className="font-pixel">−1</span> 클릭
          </button>
          <button
            type="button"
            onClick={() => handleDialChange(dialVal + 1)}
            style={{ backgroundColor: 'var(--sb-btn)', color: 'var(--sb-btn-ink)' }}
            className="win90-btn px-4 py-1.5 text-[1.0625rem] font-bold"
          >
            <span className="font-pixel">+1</span> 클릭
          </button>
          <label className="flex items-center gap-2 text-[1.0625rem] font-bold">
            <span>직접 입력</span>
            <input
              type="number"
              min={1}
              max={10}
              value={dialVal}
              onChange={(e) => handleDialChange(Number(e.target.value) || 1)}
              className="win90-bevel-in w-16 bg-white px-2 py-1 text-center font-pixel text-[1.0625rem] font-bold text-[#1E1E1E]"
            />
          </label>
        </div>
      </div>

      {/* RIGHT COLUMN: Comparison Modern Slider (with frosted cover in blind mode) + Real Comparison Table */}
      <div className="flex h-full min-h-0 min-w-0 flex-col justify-center gap-3 overflow-hidden text-left">
        <div className="space-y-3">
          <div>
            <p style={{ color: 'var(--sb-accent)' }} className="text-[clamp(14px,1.8vh,17px)] font-bold tracking-wide">
              <span className="font-pixel">INSIGHT 1</span> · Tangible Engagement · 촉각적 관여
            </p>
            <h1 className="mt-1 text-[clamp(22px,2.8vh,32px)] font-bold leading-snug">
              물리적 단계감은 화면을 보지 않아도 상태를 전달한다.
            </h1>
            <p style={{ color: 'var(--sb-muted)' }} className="mt-1 text-[clamp(16px,2vh,21px)] font-semibold">
              걸림 없는 평면 슬라이더와 10단계 다이얼을 직접 비교해 보세요.
            </p>
          </div>

          {/* Modern Flat Slider Card */}
          <div className="win90-bevel-in relative space-y-3 bg-[#FFFFFF] p-4 text-[#1E1E1E]">
            <div className="flex items-center justify-between text-[1.0625rem] text-[#4A4640]">
              <span className="font-bold">현대 방식 · 평면 슬라이더</span>
              <span>
                목표 <strong className="font-pixel text-[#1F2A6B]">7</strong>
              </span>
            </div>

            <div className="relative flex items-baseline justify-between">
              <span className="text-[1.1875rem] font-bold">볼륨을 7로 맞춰 보세요</span>
              <span
                className={`font-pixel text-[1.875rem] font-bold tabular-nums transition-all ${
                  !showNumbers
                    ? 'rounded bg-[#E4E0D8] px-3 text-transparent blur-[6px] select-none'
                    : sliderVal === 7
                      ? 'text-[#3E7B4F]'
                      : 'text-[#1E1E1E]'
                }`}
              >
                {sliderVal}
              </span>
            </div>

            <input
              type="range"
              min={1}
              max={10}
              step={1}
              value={sliderVal}
              aria-label="현대 슬라이더 볼륨 조절"
              onChange={(e) => handleSliderChange(Number(e.target.value))}
              className="h-3 w-full cursor-pointer accent-[#1F2A6B]"
            />
          </div>

          {/* Real Measured Comparison Table (20px+ crisp typography) */}
          <div
            style={{ backgroundColor: 'var(--sb-surface)', color: 'var(--sb-ink)' }}
            className="win90-bevel-in overflow-hidden p-3.5"
          >
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b-2 border-black/20 text-[1.14rem] font-bold">
                  <th className="py-2 pr-2">측정 항목</th>
                  <th className="py-2 text-center">슬라이더</th>
                  <th className="py-2 text-center text-[#9E4E24]">3D 다이얼</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/10 text-[1.1875rem] font-bold tabular-nums">
                <tr>
                  <td className="py-2 pr-2 text-[1.14rem]">걸린 시간</td>
                  <td className="py-2 text-center font-pixel">
                    {sliderElapsedSec !== null ? `${sliderElapsedSec}s` : '—'}
                  </td>
                  <td className="py-2 text-center font-pixel text-[#9E4E24]">
                    {dialElapsedSec !== null ? `${dialElapsedSec}s` : '—'}
                  </td>
                </tr>
                <tr>
                  <td className="py-2 pr-2 text-[1.14rem]">조정 횟수</td>
                  <td className="py-2 text-center font-pixel">{sliderTouches}회</td>
                  <td className="py-2 text-center font-pixel text-[#9E4E24]">{dialClicks}회</td>
                </tr>
                <tr>
                  <td className="py-2 pr-2 text-[1.14rem]">가리고 정확도</td>
                  <td className="py-2 text-center">
                    {sliderBlindErr === null
                      ? '미측정'
                      : sliderBlindErr === 0
                        ? '정확 ✓'
                        : `오차 ±${sliderBlindErr}`}
                  </td>
                  <td className="py-2 text-center text-[#3E7B4F]">
                    {dialBlindErr === null
                      ? '미측정'
                      : dialBlindErr === 0
                        ? '정확 ✓'
                        : `오차 ±${dialBlindErr}`}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
 * TRACK 2-2: MEANINGFUL PROCESS — REAL 3D POLAROID PRINT-OUT + DEVELOPING CARD
 * ────────────────────────────────────────────────────────────────────────── */
const GALLERY_TINTS = [
  '#C8D4D8', '#D8C8B8', '#B8C8BA', '#D2C0C8', '#C6C4B8', '#B8C4D4',
  '#DECAB0', '#C4CEBC', '#D4BEC2', '#C2CCD2', '#D6CEB8', '#B8C2C8',
  '#C9C0B6', '#C2D0C8', '#D8C2B4', '#BAC4CE', '#D0C8BC', '#C0C8BA',
  '#CEC0C4', '#B8C8CC', '#D4CCB6', '#C4C0B8', '#BCC8C0',
];

function MeaningfulProcessDemo() {
  const {
    soundEnabled,
    reducedMotion,
    addPolaroidWaitSec,
    incrementPolaroidSkip,
  } = useRetro();

  const [photoSrc, setPhotoSrc] = useState<string>(DEFAULT_PHOTOS.summer);
  const [isCustomPhoto, setIsCustomPhoto] = useState<boolean>(false);
  const objectUrlRef = useRef<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [shotCount, setShotCount] = useState<number>(0);
  const [ejectProgress, setEjectProgress] = useState<number>(0);
  const [floatProgress, setFloatProgress] = useState<number>(0);
  const [devPct, setDevPct] = useState<number>(0);
  const [shakeImpulse, setShakeImpulse] = useState<number>(0);
  const [memorableChoice, setMemorableChoice] = useState<'modern' | 'retro' | null>(null);

  const shotStartMsRef = useRef<number | null>(null);
  const recordedWaitRef = useRef<boolean>(false);

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    };
  }, []);

  useEffect(() => {
    if (shotCount === 0 || (ejectProgress >= 1 && floatProgress >= 1 && devPct >= 100)) return;
    if (reducedMotion) {
      setEjectProgress(1);
      setFloatProgress(1);
      setDevPct(100);
      return;
    }

    const id = window.setInterval(() => {
      setEjectProgress((e) => (e < 1 ? Math.min(1, e + 0.05 / 1.5) : 1));
    }, 50);

    return () => window.clearInterval(id);
  }, [shotCount, ejectProgress >= 1, floatProgress >= 1, devPct >= 100, reducedMotion]);

  useEffect(() => {
    if (shotCount === 0 || ejectProgress < 1 || (floatProgress >= 1 && devPct >= 100)) return;
    if (reducedMotion) return;

    const id = window.setInterval(() => {
      setFloatProgress((f) => Math.min(1, f + 0.05 / 0.65));
      setDevPct((d) => Math.min(100, d + (100 / 3.0) * 0.05));
    }, 50);

    return () => window.clearInterval(id);
  }, [shotCount, ejectProgress, floatProgress >= 1, devPct >= 100, reducedMotion]);

  useEffect(() => {
    if (shotCount > 0 && devPct >= 100 && !recordedWaitRef.current) {
      recordedWaitRef.current = true;
      const elapsed = shotStartMsRef.current
        ? Math.max(0.5, Math.min(8, (Date.now() - shotStartMsRef.current) / 1000))
        : 3.0;
      addPolaroidWaitSec(Number(elapsed.toFixed(1)));
    }
  }, [shotCount, devPct, addPolaroidWaitSec]);

  const handlePressShutter = () => {
    playShutter(soundEnabled);
    window.setTimeout(() => playMotorEject(soundEnabled), 140);
    shotStartMsRef.current = Date.now();
    recordedWaitRef.current = false;
    setShotCount((c) => c + 1);
    setEjectProgress(reducedMotion ? 1 : 0.02);
    setFloatProgress(reducedMotion ? 1 : 0);
    setDevPct(reducedMotion ? 100 : 2);
    setMemorableChoice(null);
  };

  const handleShakePolaroid = () => {
    if (shotCount === 0 || devPct >= 100) return;
    playDialClick(soundEnabled);
    setEjectProgress(1);
    setFloatProgress(1);
    setDevPct((d) => Math.min(100, d + 12));
    setShakeImpulse((s) => s + 1);
    window.setTimeout(() => setShakeImpulse(0), 220);
  };

  const handleSkipDevelop = () => {
    playSnap(soundEnabled);
    incrementPolaroidSkip();
    setEjectProgress(1);
    setFloatProgress(1);
    setDevPct(100);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    const url = URL.createObjectURL(file);
    objectUrlRef.current = url;
    setPhotoSrc(url);
    setIsCustomPhoto(true);
    playSnap(soundEnabled);
  };

  return (
    <div className="grid h-full min-h-0 w-full grid-cols-1 items-stretch gap-4 overflow-hidden lg:grid-cols-[minmax(0,1.6fr)_minmax(380px,1fr)]">
      {/* LEFT HERO (~62%): Big 3D Instant Camera + Real 3D Ejecting Polaroid */}
      <div
        style={{ backgroundColor: 'var(--sb-surface)' }}
        className="win90-bevel-in sideb-theme-transition relative flex h-full min-h-0 flex-col items-center justify-between overflow-hidden p-3"
      >
        <div className="z-10 flex w-full shrink-0 flex-wrap items-center justify-between gap-2 px-1">
          <span style={{ color: 'var(--sb-ink)' }} className="text-[clamp(16px,2vh,21px)] font-bold">
            {shotCount === 0
              ? '3D 카메라 셔터를 눌러 폴라로이드를 출력해 보세요'
              : devPct < 100
                ? '폴라로이드를 좌우로 드래그해 흔들면 현상이 빨라집니다 ↔'
                : "현상 완료 · '26.11.25 오늘의 한 장"}
          </span>
          <div className="flex items-center gap-2">
            {shotCount > 0 && devPct < 100 && (
              <button
                type="button"
                onClick={handleSkipDevelop}
                style={{ backgroundColor: 'var(--sb-btn)', color: 'var(--sb-btn-ink)' }}
                className="win90-btn px-4 py-1.5 text-[1.0625rem] font-bold"
              >
                바로 보기 ⏭
              </button>
            )}
            <button
              type="button"
              onClick={handlePressShutter}
              style={{ backgroundColor: 'var(--sb-accent)', color: 'var(--sb-accent-ink)' }}
              className="win90-btn px-5 py-1.5 text-[1.14rem] font-bold"
            >
              ● 셔터 누르기
            </button>
          </div>
        </div>

        <div className="h-full min-h-0 w-full flex-1 overflow-visible">
          <Suspense fallback={<SceneFallback label="INSTANT CAMERA 3D" />}>
            <LazyInstantCameraScene
              photoSrc={photoSrc}
              shotCount={shotCount}
              ejectProgress={ejectProgress}
              floatProgress={floatProgress}
              developingPct={devPct}
              shakeImpulse={shakeImpulse}
              onShoot={handlePressShutter}
              onShake={handleShakePolaroid}
            />
          </Suspense>
        </div>
      </div>

      {/* RIGHT COLUMN: Photo Swap + Modern 1,248 Gallery + Reflection */}
      <div className="flex h-full min-h-0 min-w-0 flex-col justify-center gap-2.5 overflow-hidden text-left">
        <div className="space-y-2.5">
          <p style={{ color: 'var(--sb-accent)' }} className="text-[clamp(14px,1.8vh,17px)] font-bold tracking-wide">
            <span className="font-pixel">INSIGHT 2</span> · Meaningful Process · 의미 있는 과정
          </p>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h1 className="text-[clamp(22px,2.8vh,32px)] font-bold leading-snug">2-2. Meaningful Process</h1>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              style={{ backgroundColor: 'var(--sb-btn)', color: 'var(--sb-btn-ink)' }}
              className="win90-btn px-3.5 py-1.5 text-[1rem] font-bold"
            >
              📷 내 사진으로 바꾸기
            </button>
          </div>

          <div className="win90-bevel-in space-y-2.5 bg-[#FFFFFF] p-4 text-[#1E1E1E]">
            <div className="flex items-center justify-between border-b border-black/15 pb-1.5">
              <span className="text-[1.14rem] font-bold">현대 스마트폰 갤러리</span>
              <span className="text-[1rem] font-bold text-[#4A4640]">
                {shotCount > 0 ? '저장 완료 · 1,248장' : '1,247장'}
              </span>
            </div>

            <div className="grid grid-cols-6 gap-1.5">
              {GALLERY_TINTS.slice(0, 23).map((tint, idx) => (
                <div
                  key={idx}
                  style={{ backgroundColor: tint }}
                  className="aspect-square w-full opacity-80"
                />
              ))}
              <div className="relative aspect-square w-full overflow-hidden border-2 border-[#1F2A6B] bg-[#F2EFE9]">
                {shotCount > 0 ? (
                  <img
                    src={photoSrc}
                    alt=""
                    onError={handleImgFallback}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center font-pixel text-[0.875rem] text-[#5A5A5A]">
                    +
                  </div>
                )}
              </div>
            </div>

            <p className="text-[1.0625rem] font-semibold leading-snug text-[#4A4640]">
              {shotCount > 0
                ? '0.1초 만에 저장됐지만 1,248장 중 작은 한 칸으로 묻혔습니다.'
                : isCustomPhoto
                  ? '내 사진 선택됨 · 셔터를 눌러 비교해 보세요.'
                  : '기본 일러스트 선택됨 · 셔터를 눌러 비교해 보세요.'}
            </p>
          </div>

          {shotCount > 0 && devPct >= 100 && (
            <div
              style={{ backgroundColor: 'var(--sb-surface)' }}
              className="win90-bevel-in space-y-2.5 p-4"
            >
              <p className="text-[1.1875rem] font-bold">어느 쪽이 더 기억에 남나요?</p>
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    playDialClick(soundEnabled);
                    setMemorableChoice('modern');
                  }}
                  style={
                    memorableChoice === 'modern'
                      ? { backgroundColor: 'var(--sb-accent)', color: 'var(--sb-accent-ink)' }
                      : { backgroundColor: 'var(--sb-btn)', color: 'var(--sb-btn-ink)' }
                  }
                  className="win90-btn flex-1 py-2 text-[1.0625rem] font-bold"
                >
                  1,248장 중 1장
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playSnap(soundEnabled);
                    setMemorableChoice('retro');
                  }}
                  style={
                    memorableChoice === 'retro'
                      ? { backgroundColor: 'var(--sb-accent)', color: 'var(--sb-accent-ink)' }
                      : { backgroundColor: 'var(--sb-btn)', color: 'var(--sb-btn-ink)' }
                  }
                  className="win90-btn flex-1 py-2 text-[1.0625rem] font-bold"
                >
                  기다려 뽑은 1장 ★
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
 * TRACK 2-3: PALETTE LAB — Revision 25 Straight-On Single-Pivot Fan Deck
 *   - Starts CLOSED (all 5 cards stacked at 0°) with hint "부채를 펼쳐 보세요 ↔"
 *   - Click or drag sideways -> cards spread symmetrically (-36°, -18°, 0°, +18°, +36°)
 *     with 60ms stagger & soft paper "fwip" sound
 *   - Click any card, pill, or ←/→ -> chosen card rotates to 0° and pulls UP +18%
 *   - Horizontal drag rotates the entire fan 1:1 like a dial; snaps to nearest on release
 *   - "기본 복원" closes fan back to 0° stack and restores classic SIDE B theme
 *   - All 5 pills fit cleanly in ONE single horizontal row; selected pill uses accent fill
 * ────────────────────────────────────────────────────────────────────────── */
function PaletteLabDemo() {
  const {
    selectedPalette,
    setSelectedPalette,
    sideBTheme,
    effectLevel,
    setEffectLevel,
    soundEnabled,
  } = useRetro();
  const [showOriginal, setShowOriginal] = useState(false);
  const [fanOpen, setFanOpen] = useState(false);
  const [openTimestamp, setOpenTimestamp] = useState(0);
  const [activeCardIndex, setActiveCardIndex] = useState<number | null>(null);
  const [dialDragAngleRad, setDialDragAngleRad] = useState(0);
  const [isDraggingDial, setIsDraggingDial] = useState(false);
  const lastWheelAtRef = useRef<number>(0);

  const fanOpenRef = useRef(fanOpen);
  fanOpenRef.current = fanOpen;
  const activeCardIndexRef = useRef(activeCardIndex);
  activeCardIndexRef.current = activeCardIndex;

  const handleOpenFan = useCallback(() => {
    if (fanOpenRef.current) return;
    fanOpenRef.current = true;
    setFanOpen(true);
    setOpenTimestamp(performance.now());
    playPaperFwip(soundEnabled);
  }, [soundEnabled]);

  const handleSelectPalette = useCallback(
    (idx: number) => {
      const clamped = Math.max(0, Math.min(RESEARCH_PALETTES.length - 1, idx));
      const p = RESEARCH_PALETTES[clamped];
      if (!p) return;
      if (!fanOpenRef.current) {
        fanOpenRef.current = true;
        setFanOpen(true);
        setOpenTimestamp(performance.now());
        playPaperFwip(soundEnabled);
      } else {
        playSnap(soundEnabled);
      }
      setActiveCardIndex(clamped);
      setSelectedPalette({ id: p.id, name: p.name, colors: [...p.colors] });
    },
    [setSelectedPalette, soundEnabled]
  );

  const handleDragDelta = useCallback(
    (dxPx: number, widthPx: number, isRelease: boolean) => {
      if (!fanOpenRef.current) {
        fanOpenRef.current = true;
        setFanOpen(true);
        setOpenTimestamp(performance.now());
        playPaperFwip(soundEnabled);
      }

      const normW = Math.max(260, widthPx);
      if (!isRelease) {
        // Rotate whole fan continuously 1:1 with pointer movement (right drag rotates CW -> negative Z)
        const angle = Math.max(-0.78, Math.min(0.78, -(dxPx / (normW * 0.65)) * 1.15));
        setIsDraggingDial(true);
        setDialDragAngleRad(angle);
        return;
      }

      // On release: spring dial back to 0° and snap to nearest card
      setIsDraggingDial(false);
      setDialDragAngleRad(0);
      const baseIdx = activeCardIndexRef.current ?? 2; // center card (index 2) if none chosen yet
      const stepPx = Math.max(46, normW * 0.13);
      const stepOffset = Math.round(-dxPx / stepPx);
      const targetIdx = Math.max(
        0,
        Math.min(RESEARCH_PALETTES.length - 1, baseIdx + stepOffset)
      );
      handleSelectPalette(targetIdx);
    },
    [handleSelectPalette, soundEnabled]
  );

  const handleWheelStep = useCallback(
    (delta: number) => {
      const now = Date.now();
      if (now - lastWheelAtRef.current < 200) return;
      lastWheelAtRef.current = now;
      const baseIdx = activeCardIndexRef.current ?? 2;
      const next = Math.max(0, Math.min(RESEARCH_PALETTES.length - 1, baseIdx + delta));
      handleSelectPalette(next);
    },
    [handleSelectPalette]
  );

  const handleResetClassic = useCallback(() => {
    if (fanOpenRef.current) {
      playPaperFwip(soundEnabled);
    } else {
      playDialClick(soundEnabled);
    }
    fanOpenRef.current = false;
    setFanOpen(false);
    setActiveCardIndex(null);
    setDialDragAngleRad(0);
    setIsDraggingDial(false);
    setSelectedPalette(DEFAULT_RETRO_OS_PALETTE);
  }, [setSelectedPalette, soundEnabled]);

  // ← / → arrow keys open the fan & step to previous / next palette card
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLButtonElement
      ) {
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        e.stopImmediatePropagation();
        const base = activeCardIndexRef.current ?? 2;
        const prev = (base - 1 + RESEARCH_PALETTES.length) % RESEARCH_PALETTES.length;
        handleSelectPalette(prev);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        e.stopImmediatePropagation();
        const base = activeCardIndexRef.current ?? 2;
        const next = (base + 1) % RESEARCH_PALETTES.length;
        handleSelectPalette(next);
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [handleSelectPalette]);

  return (
    <div className="grid h-full min-h-0 w-full grid-cols-1 items-stretch gap-4 overflow-hidden lg:grid-cols-[minmax(0,1.58fr)_minmax(380px,1fr)]">
      {/* LEFT HERO (~61%): Straight-on 3D Paint-Chip Fan Deck + Single-Row 5 Swatch Pills */}
      <div
        style={{ backgroundColor: 'var(--sb-surface)' }}
        className="win90-bevel-in sideb-theme-transition relative flex h-full min-h-0 flex-col items-center justify-between overflow-hidden p-3"
      >
        <div className="flex w-full shrink-0 items-center justify-between gap-2 px-1">
          <span style={{ color: 'var(--sb-ink)' }} className="text-[clamp(14px,1.75vh,18px)] font-bold">
            {fanOpen
              ? '카드를 클릭·좌우 드래그 또는 ← / → 키로 팔레트를 골라 보세요'
              : '부채를 클릭하거나 옆으로 드래그해 펼쳐 보세요'}
          </span>
          <button
            type="button"
            onClick={handleResetClassic}
            style={{ backgroundColor: 'var(--sb-btn)', color: 'var(--sb-btn-ink)' }}
            className="win90-btn shrink-0 cursor-pointer px-3 py-1 text-[14px] font-bold"
          >
            기본 복원
          </button>
        </div>

        <div className="relative h-full min-h-0 w-full flex-1 cursor-grab overflow-visible active:cursor-grabbing">
          <Suspense fallback={<SceneFallback label="PALETTE FAN 3D" />}>
            <LazyPaletteFanDeckScene
              isOpen={fanOpen}
              selectedIndex={activeCardIndex}
              dialDragAngleRad={dialDragAngleRad}
              isDraggingDial={isDraggingDial}
              openTimestamp={openTimestamp}
              onOpenFan={handleOpenFan}
              onSelectIndex={handleSelectPalette}
              onDragDelta={handleDragDelta}
              onWheelStep={handleWheelStep}
            />
          </Suspense>

          {/* Subtle closed-state hint badge positioned cleanly over the canvas without blocking clicks */}
          {!fanOpen && (
            <div className="pointer-events-none absolute inset-x-0 bottom-3 z-30 flex justify-center">
              <span
                style={{
                  backgroundColor: 'var(--sb-window)',
                  color: 'var(--sb-ink)',
                }}
                className="win90-bevel-out inline-flex items-center gap-1.5 px-3.5 py-1 text-[14px] font-bold shadow-md"
              >
                부채를 펼쳐 보세요 ↔
              </span>
            </div>
          )}
        </div>

        {/* ALL 5 Palette Pills in ONE Single Centered Horizontal Row */}
        <div className="flex w-full shrink-0 flex-nowrap items-center justify-center gap-1.5 overflow-x-auto pt-1">
          {RESEARCH_PALETTES.map((p, idx) => {
            const active = fanOpen && activeCardIndex === idx;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => handleSelectPalette(idx)}
                style={
                  active
                    ? {
                        backgroundColor: 'var(--sb-accent)',
                        color: 'var(--sb-accent-ink)',
                        borderColor: 'var(--sb-accent)',
                      }
                    : {
                        backgroundColor: 'var(--sb-btn)',
                        color: 'var(--sb-btn-ink)',
                        borderColor: 'rgba(0,0,0,0.22)',
                      }
                }
                className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border-2 px-2.5 py-1 text-[13px] font-bold transition-all hover:-translate-y-0.5 ${
                  active ? 'shadow-[0_3px_10px_rgba(0,0,0,0.22)] ring-2 ring-black/15' : ''
                }`}
              >
                <span className="inline-flex shrink-0 items-center gap-[2px]" aria-hidden="true">
                  {p.colors.slice(0, 5).map((hex) => (
                    <span
                      key={hex}
                      style={{ backgroundColor: hex }}
                      className="h-2.5 w-2.5 rounded-[2px] border border-black/25"
                    />
                  ))}
                </span>
                <span className="whitespace-nowrap">{p.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* RIGHT COLUMN: Insight header + Active Palette Swatches + Contrast + Sample Photo */}
      <div className="flex h-full min-h-0 min-w-0 flex-col justify-between gap-2.5 overflow-hidden text-left">
        <div className="shrink-0">
          <p style={{ color: 'var(--sb-accent)' }} className="text-[clamp(14px,1.8vh,17px)] font-bold tracking-wide">
            <span className="font-pixel">INSIGHT 3</span> · Analog-inspired Aesthetics · 아날로그 차용 미학
          </p>
          <h2 className="mt-1 text-[clamp(18px,2.3vh,26px)] font-bold leading-snug">
            사용자가 직접 고른 레트로 미감은 표현이 되고, 대비가 유지될 때 사용성도 지켜진다.
          </h2>
        </div>
        <div
          style={{ backgroundColor: 'var(--sb-surface)', color: 'var(--sb-ink)' }}
          className="win90-bevel-in sideb-theme-transition shrink-0 space-y-2 p-3.5"
        >
          <div className="flex items-center justify-between gap-2">
            <h1 className="text-[clamp(22px,2.8vh,30px)] font-bold leading-tight">
              {selectedPalette.name}
            </h1>
            <span className="shrink-0 rounded border border-[#255934]/25 bg-[#E6F4EA] px-2.5 py-0.5 text-[15px] font-bold text-[#1E5631]">
              대비 <span className="font-pixel">{sideBTheme.contrastRatio.toFixed(1)}:1</span> ✓
            </span>
          </div>

          <div className="grid grid-cols-5 gap-2">
            {selectedPalette.colors.slice(0, 5).map((hex) => (
              <div key={hex} className="space-y-1 text-center">
                <div
                  style={{ backgroundColor: hex }}
                  className="h-8 w-full border border-black/25"
                />
                <span className="block font-pixel text-[11px] font-bold opacity-85">{hex}</span>
              </div>
            ))}
          </div>
        </div>

        <div
          style={{ backgroundColor: 'var(--sb-surface)', color: 'var(--sb-ink)' }}
          className="win90-bevel-in sideb-theme-transition flex min-h-0 flex-1 flex-col justify-between gap-2 p-3.5"
        >
          <div className="flex shrink-0 items-center justify-between gap-2">
            <span className="text-[clamp(16px,2vh,20px)] font-bold">
              질감은 사진에만 · 글자는 선명하게
            </span>
            <button
              type="button"
              onClick={() => {
                playSwitch(soundEnabled);
                setShowOriginal((v) => !v);
              }}
              style={
                showOriginal
                  ? { backgroundColor: 'var(--sb-titlebar)', color: 'var(--sb-titlebar-ink)' }
                  : { backgroundColor: 'var(--sb-btn)', color: 'var(--sb-btn-ink)' }
              }
              className={`px-3 py-1 text-[14px] font-bold ${
                showOriginal ? 'win90-btn-pressed' : 'win90-btn'
              }`}
            >
              {showOriginal ? '원본 ON' : '원본 보기'}
            </button>
          </div>

          <div className="relative min-h-0 w-full flex-1 overflow-hidden border border-black/20">
            <img
              src={DEFAULT_PHOTOS.sea}
              alt=""
              onError={handleImgFallback}
              style={{
                filter: showOriginal
                  ? 'none'
                  : `sepia(${(effectLevel / 240).toFixed(2)}) contrast(${(1 + effectLevel / 450).toFixed(2)})`,
              }}
              className="h-full w-full object-cover"
            />
            {!showOriginal && (
              <div
                aria-hidden="true"
                style={{ opacity: effectLevel / 145 }}
                className="retro-grain-layer pointer-events-none absolute inset-0"
              />
            )}
          </div>

          <label className="block shrink-0 space-y-1">
            <div className="flex justify-between text-[clamp(15px,1.85vh,19px)] font-bold">
              <span>필름 그레인 강도</span>
              <span className="font-pixel tabular-nums">FILM {showOriginal ? 0 : effectLevel}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={showOriginal ? 0 : effectLevel}
              onChange={(e) => {
                setShowOriginal(false);
                setEffectLevel(Number(e.target.value));
              }}
              className="h-2.5 w-full cursor-pointer accent-[#C36E3F]"
            />
          </label>
        </div>
      </div>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
 * REAL ANIMATED ROTARY DIAL COMPONENT (for Track 3-1 ③ 카드 결제 비밀번호 6자리)
 *   - Drag a finger hole clockwise to the metallic finger stop!
 *   - Releasing springs it back counter-clockwise with per-step ratchet ticks
 *     (bigger digits take longer to spring back), entering dot ●!
 *   - Also supports clicking a hole directly for keyboard/accessibility!
 * ────────────────────────────────────────────────────────────────────────── */
const ROTARY_DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0];
// Finger hole angular positions (deg, 0=3 o'clock, positive=clockwise):
// Finger stop sits at +42 deg (bottom-right). Holes run counter-clockwise from -10deg down to -235deg.
function getHoleRestAngle(digit: number): number {
  const idx = ROTARY_DIGITS.indexOf(digit); // 0..9
  return -12 - idx * 24;
}
function getTravelToStop(digit: number): number {
  // Distance clockwise from hole rest angle to finger stop (+42 deg)
  return 42 - getHoleRestAngle(digit); // 1 => 54 deg, 0 => 270 deg
}

function InteractiveRotaryDial({
  disabled,
  soundEnabled,
  onAngleChange,
  onStartTyping,
  onDigitComplete,
  compact = false,
}: {
  disabled: boolean;
  soundEnabled: boolean;
  onAngleChange: (deg: number) => void;
  onStartTyping: () => void;
  onDigitComplete: (digit: string) => void;
  compact?: boolean;
}) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [angle, setAngle] = useState<number>(0);
  const [activeDigit, setActiveDigit] = useState<number | null>(null);
  const [returning, setReturning] = useState<boolean>(false);
  const startPointerAngleRef = useRef<number>(0);
  const animRef = useRef<number | null>(null);

  useEffect(() => {
    onAngleChange(angle);
  }, [angle, onAngleChange]);

  useEffect(() => {
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, []);

  const getPointerAngleDeg = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return 0;
    const rect = svg.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    return (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI;
  };

  // Spring back counter-clockwise with authentic per-step ratchet ticks!
  const springBackFrom = useCallback(
    (startDeg: number, digit: number, commit: boolean) => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
      setReturning(true);
      const pulseCount = digit === 0 ? 10 : digit;
      // Bigger digits take noticeably longer to return (~0.45s for 1, ~2.4s for 0)
      const durationMs = commit ? 320 + pulseCount * 215 : Math.max(180, startDeg * 4);
      const startTime = performance.now();
      let lastTickIdx = pulseCount;

      const step = (now: number) => {
        const t = Math.min(1, (now - startTime) / durationMs);
        // Smooth mechanical governor ease
        const currentDeg = startDeg * (1 - t);
        setAngle(currentDeg);

        if (commit) {
          const remainingTicks = Math.ceil((1 - t) * pulseCount);
          if (remainingTicks < lastTickIdx) {
            lastTickIdx = remainingTicks;
            playRatchetTick(soundEnabled);
          }
        }

        if (t < 1) {
          animRef.current = requestAnimationFrame(step);
        } else {
          setAngle(0);
          setReturning(false);
          setActiveDigit(null);
          if (commit) {
            onDigitComplete(String(digit));
          }
        }
      };

      animRef.current = requestAnimationFrame(step);
    },
    [soundEnabled, onDigitComplete]
  );

  // Accessible click-to-dial animation (winds clockwise to stop, then springs back)
  const triggerClickDial = (digit: number) => {
    if (disabled || returning) return;
    onStartTyping();
    setReturning(true);
    setActiveDigit(digit);
    const targetDeg = getTravelToStop(digit);
    const windMs = Math.max(180, targetDeg * 1.8);
    const startTime = performance.now();

    const wind = (now: number) => {
      const t = Math.min(1, (now - startTime) / windMs);
      setAngle(targetDeg * t);
      if (t < 1) {
        animRef.current = requestAnimationFrame(wind);
      } else {
        springBackFrom(targetDeg, digit, true);
      }
    };
    animRef.current = requestAnimationFrame(wind);
  };

  return (
    <div className={compact ? 'flex flex-col items-center gap-1.5' : 'flex items-center gap-4'}>
      <svg
        ref={svgRef}
        viewBox="-115 -115 230 230"
        style={{ touchAction: 'none' }}
        className={`${compact ? 'h-[214px] w-[214px]' : 'h-[192px] w-[192px]'} shrink-0 select-none`}
        onPointerMove={(e) => {
          if (activeDigit === null || returning || disabled) return;
          e.stopPropagation();
          const curPtr = getPointerAngleDeg(e.clientX, e.clientY);
          let delta = curPtr - startPointerAngleRef.current;
          while (delta < -180) delta += 360;
          while (delta > 180) delta -= 360;
          const maxTravel = getTravelToStop(activeDigit);
          const clamped = Math.max(0, Math.min(maxTravel, delta));
          setAngle(clamped);
        }}
        onPointerUp={(e) => {
          if (activeDigit === null || returning) return;
          try {
            e.currentTarget.releasePointerCapture(e.pointerId);
          } catch {
            // ignore
          }
          const maxTravel = getTravelToStop(activeDigit);
          const reachedStop = angle >= maxTravel * 0.68;
          if (angle < 6) {
            triggerClickDial(activeDigit);
          } else {
            springBackFrom(angle, activeDigit, reachedStop);
          }
        }}
      >
        {/* Outer Bakelite Body */}
        <circle cx={0} cy={0} r={108} fill="#2B2620" />
        <circle cx={0} cy={0} r={98} fill="#EFE2C8" stroke="#1E1E1E" strokeWidth={3} />

        {/* Rotating Clear Finger Wheel */}
        <g transform={`rotate(${angle})`}>
          <circle cx={0} cy={0} r={92} fill="rgba(214, 198, 168, 0.52)" stroke="#5A4C3C" strokeWidth={2} />
          {ROTARY_DIGITS.map((digit) => {
            const restDeg = getHoleRestAngle(digit);
            const rad = (restDeg * Math.PI) / 180;
            const hx = Math.cos(rad) * 68;
            const hy = Math.sin(rad) * 68;
            const isActive = activeDigit === digit;
            return (
              <g
                key={digit}
                className={disabled || returning ? 'cursor-not-allowed' : 'cursor-grab'}
                onPointerDown={(e) => {
                  if (disabled || returning) return;
                  e.stopPropagation();
                  onStartTyping();
                  svgRef.current?.setPointerCapture(e.pointerId);
                  setActiveDigit(digit);
                  startPointerAngleRef.current = getPointerAngleDeg(e.clientX, e.clientY);
                }}
              >
                <circle
                  cx={hx}
                  cy={hy}
                  r={18}
                  fill={isActive ? '#C36E3F' : '#FAF8F3'}
                  stroke="#2B2620"
                  strokeWidth={2.5}
                />
                <text
                  x={hx}
                  y={hy + 6}
                  textAnchor="middle"
                  fill={isActive ? '#FFFFFF' : '#1E1E1E'}
                  fontSize="18"
                  fontWeight="800"
                  transform={`rotate(${-angle} ${hx} ${hy})`}
                >
                  {digit}
                </text>
              </g>
            );
          })}
        </g>

        {/* Center Label Cap */}
        <circle cx={0} cy={0} r={36} fill="#FAF8F3" stroke="#2B2620" strokeWidth={3} />
        <text x={0} y={-2} textAnchor="middle" fill="#1E1E1E" fontSize="12" fontWeight="800">
          CARD PIN
        </text>
        <text x={0} y={14} textAnchor="middle" fill="#B84A39" fontSize="11" fontWeight="800">
          돌려 입력
        </text>

        {/* Metallic Red Finger Stop at +42 deg */}
        <path
          d="M 58 50 L 99 80 L 90 92 L 50 60 Z"
          fill="#B84A39"
          stroke="#1E1E1E"
          strokeWidth={2}
        />
      </svg>

      {compact ? (
        <p className="text-center text-[0.75rem] font-bold leading-snug text-[#B84A39]">
          {returning ? '딸깍딸깍 되감는 중…' : '숫자 구멍을 빨간 걸쇠까지 돌려 놓으세요'}
        </p>
      ) : (
        <div className="min-w-0 flex-1 space-y-2 text-left">
          <p className="text-[1.14rem] font-bold text-[#B84A39]">
            {returning
              ? '딸깍딸깍 되감는 중…'
              : '숫자 구멍을 빨간 걸쇠까지 시계방향으로 돌려 놓으세요 (클릭 가능)'}
          </p>
          <p className="text-[1rem] font-semibold text-[#4A4640]">
            큰 숫자(7·8·9·0)일수록 되감기 시간이 길어집니다.
          </p>
        </div>
      )}
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
 * TRACK 3-1: RETRO ON / OFF (Revision 14)
 *   ① 음악 앱 — animated spinning wobbly LP + swinging tonearm (권장 ✓)
 *   ② 다이어리 앱 — animated page turn with paper curl + modern keyboard (부분 적용 △)
 *   ③ 카드 결제 — 비밀번호 6자리 입력 (OFF keypad ≈2s vs ON real rotary dial ≈15s+ -> 비권장 ✕)
 * ────────────────────────────────────────────────────────────────────────── */
const B3_SCENARIOS: Array<{
  key: B3ScenarioKey;
  tabLabel: string;
  taskTitle: string;
  verdict: '권장 ✓' | '부분 적용 △' | '비권장 ✕';
  verdictColor: string;
  why: string;
}> = [
  {
    key: 'music',
    tabLabel: '① 음악 앱',
    taskTitle: '좋아하는 곡 틀기',
    verdict: '권장 ✓',
    verdictColor: '#3E7B4F',
    why: '여유롭게 즐기는 순간엔 톤암을 올리는 과정 자체가 즐거움이다.',
  },
  {
    key: 'diary',
    tabLabel: '② 다이어리 앱',
    taskTitle: '오늘 일정 적기',
    verdict: '부분 적용 △',
    verdictColor: '#C58A28',
    why: '매일 쓰는 앱은 겉모습만 레트로, 입력은 현대식으로.',
  },
  {
    key: 'payment',
    tabLabel: '③ 카드 결제',
    taskTitle: '비밀번호 6자리 입력',
    verdict: '비권장 ✕',
    verdictColor: '#B84A39',
    why: '빠르고 정확해야 하는 순간, 레트로는 방해가 된다.',
  },
];

interface DiaryItem {
  id: string;
  text: string;
  done: boolean;
  tilt: number;
}

const DIARY_PAGE_PRESETS: Record<number, DiaryItem[]> = {
  0: [
    { id: 'd1', text: '오후 3시 카페에서 필름 사진 정리하기', done: true, tilt: -0.9 },
    { id: 'd2', text: '레트로 전시 도록 빌려오기', done: false, tilt: 0.7 },
    { id: 'd3', text: '저녁에 동네 골목 산책 30분', done: false, tilt: -0.5 },
  ],
  1: [
    { id: 'd4', text: '주말 LP 바 플레이리스트 미리 고르기', done: false, tilt: 0.8 },
    { id: 'd5', text: '친구에게 엽서 한 장 써서 부치기', done: true, tilt: -0.7 },
  ],
};

const WEATHER_OPTIONS = ['☀', '☁', '☂', '❄'] as const;
const MOOD_OPTIONS = ['😊', '😐', '😢'] as const;

function HandDrawnCircleSvg() {
  return (
    <svg
      viewBox="0 0 44 44"
      aria-hidden="true"
      className="pointer-events-none absolute -inset-1.5 h-[calc(100%+12px)] w-[calc(100%+12px)]"
    >
      <path
        d="M 22 4 C 33 3 41 11 40 22 C 39 34 31 41 20 40 C 9 39 3 31 4 20 C 5 10 13 5 24 6"
        fill="none"
        stroke="#B84A39"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function PixelSticker({ kind }: { kind: 'star' | 'heart' | 'cassette' }) {
  if (kind === 'star') {
    return (
      <svg viewBox="0 0 16 16" className="h-7 w-7 drop-shadow-sm" aria-hidden="true">
        <rect x="7" y="1" width="2" height="14" fill="#F2B938" />
        <rect x="1" y="7" width="14" height="2" fill="#F2B938" />
        <rect x="4" y="4" width="8" height="8" fill="#FFD966" />
        <rect x="6" y="6" width="4" height="4" fill="#FFF4CC" />
      </svg>
    );
  }
  if (kind === 'heart') {
    return (
      <svg viewBox="0 0 16 16" className="h-7 w-7 drop-shadow-sm" aria-hidden="true">
        <rect x="3" y="3" width="4" height="3" fill="#E35D5B" />
        <rect x="9" y="3" width="4" height="3" fill="#E35D5B" />
        <rect x="2" y="5" width="12" height="4" fill="#E35D5B" />
        <rect x="4" y="9" width="8" height="3" fill="#E35D5B" />
        <rect x="6" y="12" width="4" height="2" fill="#E35D5B" />
        <rect x="4" y="4" width="2" height="2" fill="#FFAEAC" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 22 14" className="h-6 w-9 drop-shadow-sm" aria-hidden="true">
      <rect x="1" y="1" width="20" height="12" rx="1" fill="#2E3548" />
      <rect x="3" y="2" width="16" height="6" fill="#F4E6C8" />
      <rect x="5" y="4" width="3" height="3" fill="#2E3548" />
      <rect x="14" y="4" width="3" height="3" fill="#2E3548" />
      <rect x="9" y="5" width="4" height="1" fill="#C36E3F" />
      <rect x="4" y="10" width="14" height="2" fill="#4C566E" />
    </svg>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
 * Interactive Premium Overhead Turntable Screen (Track 3-1 ① 음악 앱)
 *   - RETRO OFF: clean modern flat player with one ▶ button (instant start)
 *   - RETRO ON:
 *     * Upper ~60%: walnut wood plinth with thin brass trim, brushed-aluminum
 *       platter rim with strobe dots, black vinyl with concentric grooves +
 *       rotating conic light sheen + geometric cover center label ("SIDE A"),
 *       silver tonearm with round counterweight & orange headshell on rest,
 *       power LED + rotatable "33 · 45" selector knob, looping ghost-hand drag hint.
 *     * Lower ~40%: slide-up "Now Playing" card with mini cover,
 *       "Side A · 01  오후의 산책", thin progress bar, and live bouncing VU meter.
 * ────────────────────────────────────────────────────────────────────────── */
function TurntableCoverArt({ className = 'h-full w-full' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect width="64" height="64" fill="#F2E4CB" />
      <circle cx="32" cy="28" r="15" fill="#C36E3F" />
      <path d="M 0 42 Q 20 30 38 40 T 64 38 L 64 64 L 0 64 Z" fill="#2E5455" />
      <path d="M 0 50 Q 26 42 46 52 T 64 49 L 64 64 L 0 64 Z" fill="#1F3738" />
    </svg>
  );
}

function InteractiveTurntableScreen({
  retroOn,
  soundEnabled,
  reducedMotion,
  offSec,
  onSec,
  onMeasureOff,
  onMeasureOn,
}: {
  retroOn: boolean;
  soundEnabled: boolean;
  reducedMotion: boolean;
  offSec?: number;
  onSec?: number;
  onMeasureOff: (sec: number) => void;
  onMeasureOn: (sec: number) => void;
}) {
  const [offPlaying, setOffPlaying] = useState<boolean>(false);
  const [offProgress, setOffProgress] = useState<number>(14);

  const [rpm, setRpm] = useState<33 | 45>(33);
  const [needleOn, setNeedleOn] = useState<boolean>(false);
  const [hasDraggedOnce, setHasDraggedOnce] = useState<boolean>(false);
  const [armAngle, setArmAngle] = useState<number>(-4); // -4deg = parked on rest, 22deg = snapped on vinyl
  const [draggingArm, setDraggingArm] = useState<boolean>(false);
  const [platterAngle, setPlatterAngle] = useState<number>(0);
  const [spinRatio, setSpinRatio] = useState<number>(0); // 0..1 speed ratio
  const [trackProgress, setTrackProgress] = useState<number>(0);
  const [vuLevels, setVuLevels] = useState<number[]>([0.2, 0.2, 0.2, 0.2, 0.2]);

  const deckSvgRef = useRef<SVGSVGElement | null>(null);
  const audioRef = useRef<TurntableAudioController | null>(null);
  const modeEnterMsRef = useRef<number>(Date.now());
  const spinVelRef = useRef<number>(0); // deg/sec
  const platterAngleRef = useRef<number>(0);
  const dragStartAngleRef = useRef<number>(0);
  const dragStartArmRef = useRef<number>(-4);
  const dragMovedRef = useRef<boolean>(false);

  // Stop audio and reset real timer when toggling OFF/ON or unmounting
  useEffect(() => {
    modeEnterMsRef.current = Date.now();
    audioRef.current?.stopImmediate();
    audioRef.current = null;
    setOffPlaying(false);
    setOffProgress(14);
    setNeedleOn(false);
    setArmAngle(-4);
    setTrackProgress(0);
    setSpinRatio(0);
    spinVelRef.current = 0;
    return () => {
      audioRef.current?.stopImmediate();
      audioRef.current = null;
    };
  }, [retroOn]);

  // React to global sound toggle live
  useEffect(() => {
    if (!retroOn || !needleOn) return;
    if (soundEnabled) {
      if (!audioRef.current) {
        audioRef.current = startTurntableAudio(true, rpm);
      }
    } else {
      audioRef.current?.stopImmediate();
      audioRef.current = null;
    }
  }, [soundEnabled, retroOn, needleOn, rpm]);

  // Smooth platter spin-up (0 -> 33/45 rpm over ~1s) and coast-down physics + VU meter
  useEffect(() => {
    if (!retroOn) return;
    let rafId = 0;
    let last = performance.now();
    let vuTick = 0;

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const targetVel = needleOn ? (rpm === 45 ? 270 : 198) : 0;
      const accelRate = needleOn ? 2.8 : 1.7;
      spinVelRef.current += (targetVel - spinVelRef.current) * Math.min(1, dt * accelRate);
      if (!needleOn && spinVelRef.current < 1.2) spinVelRef.current = 0;

      const maxVel = rpm === 45 ? 270 : 198;
      setSpinRatio(Math.min(1, spinVelRef.current / maxVel));

      if (spinVelRef.current > 0.2 && !reducedMotion) {
        platterAngleRef.current = (platterAngleRef.current + spinVelRef.current * dt) % 360;
        setPlatterAngle(platterAngleRef.current);
      }
      if (needleOn) {
        setTrackProgress((prev) => (prev + dt * (rpm === 45 ? 4.4 : 3.2)) % 100);
      }

      vuTick += dt;
      if (vuTick >= 0.09) {
        vuTick = 0;
        if (needleOn && !reducedMotion) {
          const t = now / (rpm === 45 ? 140 : 190);
          setVuLevels([
            0.28 + Math.abs(Math.sin(t * 1.4 + 0.1)) * 0.68,
            0.32 + Math.abs(Math.sin(t * 2.1 + 1.2)) * 0.66,
            0.35 + Math.abs(Math.sin(t * 1.8 + 2.3)) * 0.63,
            0.25 + Math.abs(Math.sin(t * 2.4 + 3.4)) * 0.7,
            0.22 + Math.abs(Math.sin(t * 1.6 + 4.5)) * 0.62,
          ]);
        } else {
          setVuLevels([0.16, 0.16, 0.16, 0.16, 0.16]);
        }
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [retroOn, needleOn, rpm, reducedMotion]);

  // Modern progress bar when OFF is playing
  useEffect(() => {
    if (retroOn || !offPlaying) return;
    const id = window.setInterval(() => {
      setOffProgress((p) => (p + 1.4) % 100);
    }, 150);
    return () => window.clearInterval(id);
  }, [retroOn, offPlaying]);

  const dropNeedleOnRecord = useCallback(
    (snapDeg = 22) => {
      setHasDraggedOnce(true);
      setArmAngle(Math.max(19, Math.min(34, snapDeg)));
      if (!needleOn) {
        setNeedleOn(true);
        playNeedleTuk(soundEnabled);
        audioRef.current?.stopImmediate();
        audioRef.current = startTurntableAudio(soundEnabled, rpm);
        const sec = Number(
          Math.max(0.2, (Date.now() - modeEnterMsRef.current) / 1000).toFixed(1)
        );
        onMeasureOn(sec);
      }
    },
    [needleOn, soundEnabled, rpm, onMeasureOn]
  );

  const liftNeedleOffRecord = useCallback(() => {
    setArmAngle(-4);
    if (needleOn) {
      setNeedleOn(false);
      audioRef.current?.stopWithWow();
      audioRef.current = null;
    }
  }, [needleOn]);

  const toggleRpmKnob = useCallback(() => {
    playDialClick(soundEnabled);
    setRpm((prev) => {
      const next = prev === 33 ? 45 : 33;
      audioRef.current?.setRpm(next);
      return next;
    });
  }, [soundEnabled]);

  const getAngleFromPivot = (clientX: number, clientY: number) => {
    const svg = deckSvgRef.current;
    if (!svg) return 0;
    const rect = svg.getBoundingClientRect();
    // Pivot sits at viewBox (206, 42) inside 248x258
    const px = rect.left + (206 / 248) * rect.width;
    const py = rect.top + (42 / 258) * rect.height;
    const dx = clientX - px;
    const dy = clientY - py;
    return (Math.atan2(-dx, dy) * 180) / Math.PI;
  };

  if (!retroOn) {
    /* ── RETRO OFF: Clean Modern Flat Music Player (One ▶ Button, Instant Start) ── */
    return (
      <div className="flex h-full w-full flex-col justify-between bg-[#FFFFFF] px-4 pt-9 pb-4 text-left text-[#111111]">
        <div className="flex items-center justify-between border-b border-[#ECEFF4] pb-2">
          <span className="text-[0.7813rem] font-bold text-[#111111]">음악 앱</span>
          <span className="rounded bg-[#F1F3F6] px-2 py-0.5 font-pixel text-[0.625rem] font-bold text-[#5A5A5A]">
            RETRO OFF
          </span>
        </div>

        <div className="flex flex-1 flex-col items-center justify-center gap-4">
          <div className="h-36 w-36 overflow-hidden rounded-2xl border border-black/10 shadow-md">
            <TurntableCoverArt />
          </div>

          <div className="w-full space-y-1.5 text-center">
            <p className="text-[0.875rem] font-bold text-[#111111]">Side A · 01 오후의 산책</p>
            <p className="text-[0.6875rem] font-medium text-[#6B7280]">
              {offPlaying ? '바로 재생 중' : '버튼 하나로 즉시 재생'}
            </p>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E6EAF0]">
              <div
                style={{ width: `${offProgress}%` }}
                className="h-full rounded-full bg-[#1F2A6B] transition-all duration-150"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              playSnap(soundEnabled);
              const next = !offPlaying;
              setOffPlaying(next);
              if (next) {
                const sec = Number(
                  Math.max(0.1, (Date.now() - modeEnterMsRef.current) / 1000).toFixed(1)
                );
                onMeasureOff(sec);
              }
            }}
            aria-label={offPlaying ? '일시 정지' : '바로 재생'}
            className="flex h-14 w-14 items-center justify-center rounded-full bg-[#1F2A6B] text-[1.375rem] font-bold text-white shadow-md transition-transform hover:scale-105 active:scale-95"
          >
            {offPlaying ? '❚❚' : '▶'}
          </button>
        </div>

        <div className="rounded-lg bg-[#F5F7FA] px-2.5 py-1.5 text-center text-[0.6875rem] font-bold text-[#333333] tabular-nums">
          재생까지: OFF {offSec !== undefined ? `${offSec.toFixed(1)}초` : '—'} / ON{' '}
          {onSec !== undefined ? `${onSec.toFixed(1)}초` : '—'}
        </div>
      </div>
    );
  }

  /* ── RETRO ON: Premium Overhead Turntable (Upper ~60%) + Slide-Up Now Playing Card (Lower ~40%) ── */
  const bothTried = offSec !== undefined && onSec !== undefined;
  // Strobe dot visual: appears stationary once spinRatio nears 1.0, drifts softly during spin-up
  const strobeDrift = spinRatio > 0.92 ? 0 : (platterAngle * (1 - spinRatio) * 1.4) % 360;

  return (
    <div className="flex h-full w-full flex-col justify-between overflow-hidden bg-[#191512] px-2.5 pt-8 pb-2.5 text-left text-[#F4E9D6]">
      {/* UPPER ~60%: Walnut Wood Plinth + Brushed-Aluminum Platter + Grooved Vinyl + Silver Tonearm */}
      <div
        style={{
          backgroundImage:
            'repeating-linear-gradient(96deg, rgba(255,214,165,0.06) 0px, rgba(255,214,165,0.06) 2px, transparent 2px, transparent 9px), linear-gradient(145deg, #6E472D 0%, #52321E 48%, #3B2214 100%)',
          boxShadow:
            'inset 0 0 0 1.5px rgba(206, 169, 98, 0.72), inset 0 2px 10px rgba(255, 224, 178, 0.14), 0 8px 18px rgba(0,0,0,0.45)',
        }}
        className="relative flex basis-[61%] flex-col items-center justify-center overflow-hidden rounded-[18px] p-1.5"
      >
        {/* Inner Recessed Plinth Trim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[4px] rounded-[14px] border border-[#D4AF6A]/30"
        />

        {/* Overhead Turntable Platter + Vinyl Disc (CSS Layers for Photoreal Grooves & Rotating Sheen) */}
        <div className="relative h-full w-full select-none">
          {/* Brushed-Aluminum Platter + Strobe Rim */}
          <div
            style={{
              left: '5.5%',
              top: '13%',
              width: '74%',
              aspectRatio: '1 / 1',
              background:
                'conic-gradient(from 30deg, #D5D7DB, #90949C, #E8EAEF, #7D818A, #CFD2D8, #8E929B, #D5D7DB)',
              boxShadow: '0 6px 14px rgba(0,0,0,0.55), inset 0 0 0 2px rgba(255,255,255,0.35)',
            }}
            className="absolute flex items-center justify-center rounded-full p-[5%]"
          >
            {/* Strobe Dots Ring around Aluminum Rim */}
            <svg
              viewBox="0 0 120 120"
              style={{ transform: `rotate(${strobeDrift}deg)` }}
              className="pointer-events-none absolute inset-0 h-full w-full"
              aria-hidden="true"
            >
              {Array.from({ length: 36 }).map((_, i) => {
                const rad = (i * 10 * Math.PI) / 180;
                const x = 60 + Math.cos(rad) * 57.2;
                const y = 60 + Math.sin(rad) * 57.2;
                return (
                  <circle
                    key={i}
                    cx={x}
                    cy={y}
                    r={1.15}
                    fill={needleOn && spinRatio > 0.85 ? '#FFD49B' : '#2E3035'}
                    opacity={needleOn && spinRatio > 0.85 ? 0.9 : 0.65}
                  />
                );
              })}
            </svg>

            {/* Black Vinyl Disc with Real Concentric Grooves */}
            <div
              style={{
                background:
                  'repeating-radial-gradient(circle at center, #121212 0px, #121212 1.6px, #232325 2.1px, #0F0F10 3.2px)',
                boxShadow: 'inset 0 0 10px rgba(0,0,0,0.9)',
              }}
              className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-full"
            >
              {/* Rotating Conic-Gradient Light Sheen across Vinyl Grooves */}
              <div
                aria-hidden="true"
                style={{
                  transform: `rotate(${platterAngle * 0.55}deg)`,
                  background:
                    'conic-gradient(from 0deg, transparent 0deg, rgba(255,255,255,0.22) 22deg, transparent 48deg, transparent 175deg, rgba(255,255,255,0.18) 202deg, transparent 228deg)',
                }}
                className="pointer-events-none absolute inset-0 rounded-full"
              />

              {/* Spinning Center Label with Geometric Cover Art + "SIDE A" */}
              <div
                style={{ transform: `rotate(${platterAngle}deg)` }}
                className="relative flex h-[37%] w-[37%] items-center justify-center overflow-hidden rounded-full border border-[#F3E2C6]/80 shadow-inner"
              >
                <TurntableCoverArt className="h-full w-full" />
                <span className="pointer-events-none absolute top-[14%] font-pixel text-[0.4063rem] font-bold tracking-wider text-[#261A10]">
                  SIDE A
                </span>
                {/* Brushed Metal Center Spindle */}
                <span className="absolute h-2.5 w-2.5 rounded-full border border-[#1E1E1E] bg-gradient-to-br from-[#F4F4F4] to-[#7C7E82] shadow" />
              </div>
            </div>
          </div>

          {/* Interactive SVG Tonearm Assembly + Ghost-Hand Drag Hint */}
          <svg
            ref={deckSvgRef}
            viewBox="0 0 248 258"
            style={{ touchAction: 'none' }}
            className="absolute inset-0 h-full w-full"
            onPointerMove={(e) => {
              if (!draggingArm) return;
              e.stopPropagation();
              const cur = getAngleFromPivot(e.clientX, e.clientY);
              const delta = cur - dragStartAngleRef.current;
              if (Math.abs(delta) > 2.2) dragMovedRef.current = true;
              const next = Math.max(-8, Math.min(36, dragStartArmRef.current + delta));
              setArmAngle(next);
            }}
            onPointerUp={(e) => {
              if (!draggingArm) return;
              setDraggingArm(false);
              try {
                e.currentTarget.releasePointerCapture(e.pointerId);
              } catch {
                // ignore
              }
              if (!dragMovedRef.current) {
                if (needleOn) liftNeedleOffRecord();
                else dropNeedleOnRecord(23);
              } else if (armAngle >= 13) {
                dropNeedleOnRecord(Math.max(21, armAngle));
              } else {
                liftNeedleOffRecord();
              }
            }}
            onPointerCancel={() => setDraggingArm(false)}
          >
            {/* Dashed Guide Arc before First Drag */}
            {!hasDraggedOnce && !needleOn && (
              <path
                d="M 192 178 Q 165 186 144 166"
                fill="none"
                stroke="#F5D39E"
                strokeWidth={1.6}
                strokeDasharray="4 4"
                opacity={0.75}
              />
            )}

            {/* Tonearm Rest Cradle */}
            <rect x={200} y={176} width={15} height={7} rx={3} fill="#2A241E" stroke="#C7A15A" strokeWidth={1} />

            {/* Brushed-Silver Gimbal Pivot Housing */}
            <circle cx={206} cy={42} r={21} fill="#36322E" stroke="#C7A15A" strokeWidth={1.6} />
            <circle cx={206} cy={42} r={14} fill="#C6C9CE" stroke="#221E1A" strokeWidth={1.5} />
            <circle cx={206} cy={42} r={5.5} fill="#464950" />

            {/* Draggable Tonearm Rotating Around Pivot (206, 42) */}
            <g
              transform={`rotate(${armAngle} 206 42)`}
              className="cursor-grab active:cursor-grabbing"
              onPointerDown={(e) => {
                e.stopPropagation();
                setHasDraggedOnce(true);
                deckSvgRef.current?.setPointerCapture(e.pointerId);
                setDraggingArm(true);
                dragMovedRef.current = false;
                dragStartAngleRef.current = getAngleFromPivot(e.clientX, e.clientY);
                dragStartArmRef.current = armAngle;
              }}
            >
              {/* Generous Invisible Hit Target */}
              <rect x={180} y={12} width={52} height={192} fill="transparent" />

              {/* Round Metallic Counterweight */}
              <circle cx={206} cy={17} r={11.5} fill="#252527" stroke="#A7ACB3" strokeWidth={2} />
              <circle cx={206} cy={17} r={4} fill="#8D9299" />

              {/* Silver S-Shaped Arm Tube */}
              <path
                d="M 206 28 L 206 132 Q 206 154 192 170"
                fill="none"
                stroke="#E4E7EC"
                strokeWidth={5.2}
                strokeLinecap="round"
              />
              <path
                d="M 206 28 L 206 132 Q 206 154 192 170"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth={1.3}
                strokeLinecap="round"
                opacity={0.7}
              />

              {/* Headshell with Orange Accent + Finger Lift */}
              <g transform="translate(190 170) rotate(24)">
                <rect
                  x={-7.5}
                  y={-4}
                  width={15}
                  height={25}
                  rx={3}
                  fill="#1C1B1A"
                  stroke="#D8DCE2"
                  strokeWidth={1.2}
                />
                <rect x={-5.5} y={8} width={11} height={10} rx={1.5} fill="#E06D32" />
                <line x1={7.5} y1={5} x2={15.5} y2={7.5} stroke="#E8EBF0" strokeWidth={2} strokeLinecap="round" />
              </g>
            </g>
          </svg>

          {/* Animated Ghost-Hand Drag Hint (Loops until First Drag) */}
          {!hasDraggedOnce && !needleOn && !reducedMotion && (
            <motion.div
              aria-hidden="true"
              animate={{
                x: [0, -34, -42, 0],
                y: [0, 8, -2, 0],
                opacity: [0, 1, 1, 0],
              }}
              transition={{ repeat: Infinity, duration: 2.2, ease: 'easeInOut' }}
              className="pointer-events-none absolute right-[16%] bottom-[22%] z-20 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[1rem] shadow-md"
            >
              👆
            </motion.div>
          )}

          {/* Floating "♪" Notes + Muted Helper when Sound is OFF */}
          {needleOn && !soundEnabled && (
            <>
              <div className="pointer-events-none absolute top-2 left-2 z-20 rounded-full bg-black/75 px-2 py-0.5 text-[0.625rem] font-bold text-[#FFD68A] backdrop-blur-xs">
                ♪ 사운드를 켜면 들려요
              </div>
              {!reducedMotion &&
                [0, 1, 2].map((idx) => (
                  <motion.span
                    key={idx}
                    aria-hidden="true"
                    initial={{ opacity: 0, y: 0, x: 0 }}
                    animate={{
                      opacity: [0, 1, 0],
                      y: [-4, -36 - idx * 8],
                      x: [0, idx % 2 === 0 ? -10 : 10],
                    }}
                    transition={{
                      repeat: Infinity,
                      duration: 1.7,
                      delay: idx * 0.52,
                      ease: 'easeOut',
                    }}
                    className="pointer-events-none absolute right-[32%] bottom-[26%] z-20 text-[0.9375rem] font-bold text-[#FFD68A]"
                  >
                    ♪
                  </motion.span>
                ))}
            </>
          )}

          {/* Plinth Bottom-Left Corner: Power LED + Rotatable "33 · 45" Selector Knob */}
          <div className="absolute bottom-1.5 left-2 z-20 flex items-center gap-2">
            {/* Glowing Power LED */}
            <div className="flex items-center gap-1">
              <span
                style={{
                  boxShadow: needleOn ? '0 0 8px 2px rgba(255, 149, 64, 0.85)' : 'none',
                }}
                className={`h-2 w-2 rounded-full transition-colors ${
                  needleOn ? 'bg-[#FF9C47]' : 'bg-[#3C2B20]'
                }`}
              />
            </div>

            {/* 33 · 45 Selector Knob */}
            <button
              type="button"
              onClick={toggleRpmKnob}
              aria-label={`회전 속도 전환 (현재 ${rpm} RPM)`}
              className="flex items-center gap-1.5 rounded-full border border-[#C7A15A]/55 bg-[#241912]/90 px-2 py-0.5 shadow-sm transition-colors hover:border-[#F0CE8A]"
            >
              <span
                style={{
                  transform: `rotate(${rpm === 33 ? -32 : 32}deg)`,
                }}
                className="relative flex h-4 w-4 items-center justify-center rounded-full border border-[#D4AF6A] bg-gradient-to-b from-[#494643] to-[#1D1B1A] transition-transform duration-200"
              >
                <span className="absolute top-0.5 h-1.5 w-[2px] rounded-full bg-[#FF9C47]" />
              </span>
              <span className="font-pixel text-[0.5625rem] font-bold tracking-tight">
                <span className={rpm === 33 ? 'text-[#FFAE5E]' : 'text-[#9B8B77]'}>33</span>
                <span className="mx-0.5 text-[#7A6B59]">·</span>
                <span className={rpm === 45 ? 'text-[#FFAE5E]' : 'text-[#9B8B77]'}>45</span>
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* LOWER ~39%: Slide-Up "Now Playing" Card + Live Bouncing VU Meter */}
      <div className="relative mt-2 flex basis-[39%] flex-col justify-between overflow-hidden">
        {!needleOn ? (
          <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-[#C7A15A]/25 bg-[#241E19] px-3 py-2 text-center">
            <p className="text-[0.7813rem] font-bold text-[#F5E4C8]">
              톤암을 레코드 위로 옮겨 보세요
            </p>
            <p className="mt-1 text-[0.6563rem] text-[#B7A68E]">
              드래그해서 바늘을 올리면 LP가 회전합니다
            </p>
            {(offSec !== undefined || onSec !== undefined) && (
              <p className="mt-2 font-pixel text-[0.625rem] text-[#D8C29F] tabular-nums">
                재생까지: OFF {offSec !== undefined ? `${offSec.toFixed(1)}초` : '—'} / ON{' '}
                {onSec !== undefined ? `${onSec.toFixed(1)}초` : '—'}
              </p>
            )}
          </div>
        ) : (
          <motion.div
            initial={reducedMotion ? { y: 0, opacity: 1 } : { y: 26, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-1 flex-col justify-between rounded-2xl border border-[#C7A15A]/40 bg-[#27201A] p-2.5 shadow-lg"
          >
            {/* Mini Cover + Title + Bouncing VU Meter */}
            <div className="flex items-center gap-2.5">
              <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-[#F3E2C6]/35 shadow">
                <TurntableCoverArt />
              </div>

              <div className="min-w-0 flex-1">
                <p className="font-pixel text-[0.5625rem] font-bold tracking-wider text-[#E09B5A]">
                  NOW PLAYING · {rpm} RPM
                </p>
                <p className="truncate text-[0.7813rem] font-bold text-[#FFF6E7]">
                  Side A · 01 오후의 산책
                </p>
              </div>

              {/* Tiny Live VU Meter Bouncing to the Beat */}
              <div
                aria-label="오디오 레벨 미터"
                className="flex h-7 items-end gap-[2.5px] rounded bg-black/40 px-1.5 py-1"
              >
                {vuLevels.map((lvl, idx) => (
                  <span
                    key={idx}
                    style={{ height: `${Math.round(lvl * 100)}%` }}
                    className={`w-[3px] rounded-full transition-[height] duration-75 ${
                      lvl > 0.78 ? 'bg-[#FF7847]' : 'bg-[#F2B56B]'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Thin Progress Bar */}
            <div className="space-y-1">
              <div className="h-1 w-full overflow-hidden rounded-full bg-white/15">
                <div
                  style={{ width: `${trackProgress}%` }}
                  className="h-full rounded-full bg-[#E08A48] transition-[width] duration-75"
                />
              </div>
              <div className="flex items-center justify-between text-[0.625rem] font-semibold text-[#C8B79F] tabular-nums">
                <span>
                  재생까지: OFF {offSec !== undefined ? `${offSec.toFixed(1)}초` : '—'} / ON{' '}
                  {onSec !== undefined ? `${onSec.toFixed(1)}초` : '—'}
                </span>
                {bothTried && (
                  <span className="rounded bg-[#3E7B4F] px-1.5 py-0.5 text-[0.5938rem] font-bold text-white">
                    권장 ✓
                  </span>
                )}
              </div>
            </div>

            {bothTried && (
              <p className="text-center text-[0.6563rem] font-bold leading-snug text-[#F5D9B1]">
                &ldquo;여유롭게 즐기는 순간엔 과정 자체가 즐거움이다.&rdquo;
              </p>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}

function RetroOnOffDemo() {
  const {
    b3ActivePreset,
    setB3ActivePreset,
    b3Records,
    updateB3Record,
    soundEnabled,
    reducedMotion,
    b3RetroOn: retroOn,
    setB3RetroOn: setRetroOn,
  } = useRetro();

  // Every visit to Track 3-1 starts in RETRO OFF (modern window skin), as before.
  useEffect(() => {
    setRetroOn(false);
  }, [setRetroOn]);

  const [flickerKey, setFlickerKey] = useState<number>(0);
  const [phoneHovered, setPhoneHovered] = useState<boolean>(false);
  const [phoneFocused, setPhoneFocused] = useState<boolean>(false);

  // Unified real start timestamp whenever scenario opens or switch flips
  const modeStartMsRef = useRef<number>(Date.now());

  // ② Diary (RETRO OFF plain to-do vs RETRO ON 2000s 다꾸 spiral paper diary)
  const [diaryText, setDiaryText] = useState<string>('');
  const [diaryPage, setDiaryPage] = useState<number>(0);
  const [diaryItemsByPage, setDiaryItemsByPage] = useState<Record<number, DiaryItem[]>>(
    DIARY_PAGE_PRESETS
  );
  const [selectedWeather, setSelectedWeather] = useState<number>(0);
  const [selectedMood, setSelectedMood] = useState<number>(0);
  const [pageTurning, setPageTurning] = useState<boolean>(false);
  const [stampAnimKey, setStampAnimKey] = useState<number>(0);
  const diaryStartMsRef = useRef<number | null>(null);

  // ③ Card Payment 6-digit PIN
  const [pin, setPin] = useState<string>('');
  const [paySec, setPaySec] = useState<number>(0);
  const [payRunning, setPayRunning] = useState<boolean>(false);
  const [payDone, setPayDone] = useState<boolean>(false);
  const payStartMsRef = useRef<number | null>(null);

  const scenario =
    B3_SCENARIOS.find((s) => s.key === b3ActivePreset) ?? B3_SCENARIOS[0];
  const record = b3Records[b3ActivePreset];

  useEffect(() => {
    modeStartMsRef.current = Date.now();
    setPageTurning(false);
    setDiaryText('');
    diaryStartMsRef.current = null;
    setPin('');
    setPaySec(0);
    setPayRunning(false);
    setPayDone(false);
    payStartMsRef.current = null;
  }, [b3ActivePreset, retroOn]);

  useEffect(() => {
    if (!payRunning || payDone) return;
    const id = window.setInterval(() => {
      if (payStartMsRef.current) {
        setPaySec(Number(((Date.now() - payStartMsRef.current) / 1000).toFixed(1)));
      }
    }, 100);
    return () => window.clearInterval(id);
  }, [payRunning, payDone]);

  const handleToggleRetro = useCallback(() => {
    setRetroOn((prev) => {
      const next = !prev;
      playSwitchClack(soundEnabled);
      setFlickerKey((k) => k + 1);
      if (next && b3ActivePreset === 'diary') {
        setStampAnimKey((k) => k + 1);
        window.setTimeout(() => playStampThunk(soundEnabled), 140);
      }
      return next;
    });
  }, [soundEnabled, b3ActivePreset]);

  // Keyboard Space / Enter toggles the 3D Retro Slide Switch (unless typing in an input)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (
        el &&
        (el.tagName === 'INPUT' ||
          el.tagName === 'TEXTAREA' ||
          el.tagName === 'BUTTON' ||
          el.isContentEditable)
      ) {
        return;
      }
      if (e.code === 'Space' || e.key === 'Enter') {
        e.preventDefault();
        handleToggleRetro();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleToggleRetro]);

  // ② Diary actions (real measured timer from mode entry / first keystroke until submit)
  const handleDiaryInputChange = (val: string) => {
    if (diaryStartMsRef.current === null && val.trim().length > 0) {
      diaryStartMsRef.current = Date.now();
    }
    setDiaryText(val);
  };

  const handleDiarySave = () => {
    const trimmed = diaryText.trim() || '오늘도 레트로 한 스푼 기록하기';
    const startMs = diaryStartMsRef.current ?? modeStartMsRef.current;
    const elapsed = Number(Math.max(0.2, (Date.now() - startMs) / 1000).toFixed(1));
    diaryStartMsRef.current = null;
    playSnap(soundEnabled);
    setDiaryItemsByPage((prev) => {
      const list = prev[diaryPage] ?? [];
      const tilt = list.length % 2 === 0 ? -0.8 : 0.7;
      return {
        ...prev,
        [diaryPage]: [...list, { id: `u-${Date.now()}`, text: trimmed, done: false, tilt }],
      };
    });
    setDiaryText('');
    updateB3Record('diary', retroOn ? { onSec: elapsed } : { offSec: elapsed });
  };

  const handleToggleDiaryItem = (id: string) => {
    playDialClick(soundEnabled);
    setDiaryItemsByPage((prev) => ({
      ...prev,
      [diaryPage]: (prev[diaryPage] ?? []).map((it) =>
        it.id === id ? { ...it, done: !it.done } : it
      ),
    }));
  };

  const handleFlipDiaryPage = () => {
    playPaperTear(soundEnabled);
    setPageTurning(true);
    window.setTimeout(() => {
      setDiaryPage((p) => (p === 0 ? 1 : 0));
    }, 220);
    window.setTimeout(() => {
      setPageTurning(false);
    }, 560);
  };

  // ③ Card payment digit entry (real measured timer from first digit until 6th digit)
  const ensurePayTimerStarted = useCallback(() => {
    if (!payStartMsRef.current) {
      payStartMsRef.current = Date.now();
      setPayRunning(true);
    }
  }, []);

  const pinRef = useRef<string>(pin);
  pinRef.current = pin;

  const appendPinDigit = useCallback(
    (d: string) => {
      if (payDone) return;
      ensurePayTimerStarted();
      if (!retroOn) playDialClick(soundEnabled);
      const next = (pinRef.current + d).slice(0, 6);
      pinRef.current = next;
      setPin(next);
      if (next.length === 6) {
        const startMs = payStartMsRef.current ?? modeStartMsRef.current;
        const elapsed = Number(Math.max(0.3, (Date.now() - startMs) / 1000).toFixed(1));
        setPaySec(elapsed);
        setPayRunning(false);
        setPayDone(true);
        playStampThunk(soundEnabled);
        updateB3Record('payment', retroOn ? { onSec: elapsed } : { offSec: elapsed });
      }
    },
    [payDone, ensurePayTimerStarted, retroOn, soundEnabled, updateB3Record]
  );

  const currentDiaryItems = diaryItemsByPage[diaryPage] ?? [];
  const phoneStraight = phoneHovered || phoneFocused || reducedMotion;

  /* ── Screen content rendered INSIDE the HTML/CSS phone (never detached!) ── */
  const phoneScreenContent =
    b3ActivePreset === 'music' ? (
      <InteractiveTurntableScreen
        retroOn={retroOn}
        soundEnabled={soundEnabled}
        reducedMotion={reducedMotion}
        offSec={b3Records.music.offSec}
        onSec={b3Records.music.onSec}
        onMeasureOff={(sec) => updateB3Record('music', { offSec: sec })}
        onMeasureOn={(sec) => updateB3Record('music', { onSec: sec })}
      />
    ) : b3ActivePreset === 'diary' ? (
      !retroOn ? (
        /* ── ② DIARY RETRO OFF: Plain White Modern To-Do App ("오늘" + round checkboxes + "+ 새 일정") ── */
        <div className="flex h-full w-full flex-col justify-between bg-[#FFFFFF] px-4 pt-9 pb-4 text-left text-[#111111]">
          <div className="min-h-0 flex-1 overflow-y-auto">
            <h2 className="font-sans text-[1.375rem] font-bold tracking-tight text-[#111111]">오늘</h2>
            <ul className="mt-3 space-y-2.5">
              {currentDiaryItems.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleToggleDiaryItem(item.id)}
                    className="flex w-full items-center gap-2.5 rounded-lg px-1 py-1 text-left transition-colors hover:bg-[#F5F7FA]"
                  >
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 text-[0.6875rem] font-bold ${
                        item.done
                          ? 'border-[#1F2A6B] bg-[#1F2A6B] text-white'
                          : 'border-[#B8C0CC] bg-white text-transparent'
                      }`}
                    >
                      ✓
                    </span>
                    <span
                      className={`text-[0.8438rem] font-medium leading-snug ${
                        item.done ? 'text-[#7A828E] line-through' : 'text-[#1A1A1A]'
                      }`}
                    >
                      {item.text}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleDiarySave();
            }}
            className="mt-3 flex items-center gap-1.5 border-t border-[#EAECEF] pt-3"
          >
            <input
              type="text"
              value={diaryText}
              onChange={(e) => handleDiaryInputChange(e.target.value)}
              placeholder="+ 새 일정"
              aria-label="새 일정 입력"
              className="min-w-0 flex-1 rounded-lg border border-[#D4D8DF] bg-[#F9FAFB] px-2.5 py-1.5 text-[0.7813rem] text-[#111111] placeholder:text-[#6B7280] focus:border-[#1F2A6B] focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              className="shrink-0 rounded-lg bg-[#1F2A6B] px-2.5 py-1.5 text-[0.7813rem] font-bold text-white hover:bg-[#172056]"
            >
              추가
            </button>
          </form>
        </div>
      ) : (
        /* ── ② DIARY RETRO ON: 2000s Paper Diary / 다꾸 Style (preserved) ── */
        <div className="relative flex h-full w-full items-stretch bg-[#E6D7B7] pt-6 pl-2.5" style={{ perspective: '900px' }}>
          {/* Metal Spiral Rings along Left Edge */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-9 bottom-3 left-0 z-30 flex flex-col justify-between py-1"
          >
            {Array.from({ length: 8 }).map((_, idx) => (
              <div key={idx} className="relative flex items-center">
                <span className="h-2.5 w-5 rounded-full border-2 border-[#4A4E54] bg-gradient-to-b from-[#E7EAEE] via-[#A9B0B8] to-[#565B62] shadow-sm" />
                <span className="-ml-1 h-2.5 w-2.5 rounded-full border border-[#8E7D63] bg-[#534636]/80" />
              </div>
            ))}
          </div>

          <motion.div
            animate={
              pageTurning && !reducedMotion
                ? { rotateY: [0, -24, 0], scaleX: [1, 0.94, 1] }
                : { rotateY: 0, scaleX: 1 }
            }
            transition={{ duration: 0.52, ease: 'easeInOut' }}
            style={{ transformOrigin: 'left center' }}
            className="diary-lined-paper relative flex flex-1 flex-col justify-between overflow-hidden rounded-r-xl border-l border-[#C8B28E] pt-3.5 pr-2.5 pb-2.5 pl-6 text-left text-[#2F2418]"
          >
            {/* Thin Vertical Red Margin Line */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 bottom-0 left-4 w-[1.5px] bg-[#D45B56]/55"
            />
            {/* Hanging Red Ribbon Bookmark */}
            <div
              aria-hidden="true"
              style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 80%, 0 100%)' }}
              className="pointer-events-none absolute top-0 right-14 z-20 h-9 w-3.5 bg-gradient-to-b from-[#B83830] to-[#8F241D]"
            />
            {/* Washi Tape Corner Strips */}
            <div
              aria-hidden="true"
              className="washi-tape-striped pointer-events-none absolute -top-1 left-5 z-20 h-3.5 w-14 -rotate-6"
            />
            <div
              aria-hidden="true"
              className="washi-tape-mint pointer-events-none absolute top-1 -right-2 z-20 h-3.5 w-12 rotate-12"
            />
            {/* Faint Coffee-Ring Stain */}
            <svg
              viewBox="0 0 120 120"
              aria-hidden="true"
              className="pointer-events-none absolute right-0 bottom-14 z-0 h-20 w-20 opacity-25"
            >
              <circle
                cx="60"
                cy="60"
                r="44"
                fill="none"
                stroke="#8B5A2B"
                strokeWidth="6"
                strokeDasharray="18 3 28 2 14 4"
              />
            </svg>
            {/* Mini Clipped Polaroid */}
            <div className="pointer-events-none absolute top-3 right-2 z-10 flex rotate-[5deg] flex-col items-center border border-[#D4C7B0] bg-[#FDFBF7] p-0.5 pb-1.5 shadow">
              <img
                src={DEFAULT_PHOTOS.summer}
                alt=""
                onError={handleImgFallback}
                className="h-8 w-8 object-cover"
              />
              <span className="mt-0.5 font-handwriting text-[0.625rem] leading-none text-[#5B4938]">
                여름 ♥
              </span>
            </div>

            {/* Header: Rubber Date Stamp + Page Flip + Weather/Mood Circle Picker */}
            <div className="relative z-10 space-y-1.5 pr-11">
              <div className="flex flex-wrap items-center gap-1.5">
                <motion.div
                  key={`stamp-${stampAnimKey}-${diaryPage}`}
                  initial={
                    reducedMotion
                      ? { scale: 1, opacity: 1, rotate: -3 }
                      : { scale: 1.8, opacity: 0, rotate: -10 }
                  }
                  animate={{ scale: 1, opacity: 1, rotate: -3 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 20 }}
                  className="inline-flex rounded border-2 border-dashed border-[#A4342A]/85 bg-[#A4342A]/[0.06] px-1.5 py-0.5 font-pixel text-[0.625rem] font-bold text-[#9A2D24]"
                >
                  {diaryPage === 0 ? '2026.11.26 THU' : '2026.11.27 FRI'}
                </motion.div>
                <button
                  type="button"
                  onClick={handleFlipDiaryPage}
                  className="rounded border border-[#A68D6A] bg-[#FBF4E4]/90 px-1.5 py-0.5 text-[0.625rem] font-bold text-[#4B3A28] hover:bg-[#EFE0C1]"
                >
                  넘기기 ↷
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <div className="flex items-center gap-0.5">
                  {WEATHER_OPTIONS.map((w, idx) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => {
                        playSnap(soundEnabled);
                        setSelectedWeather(idx);
                      }}
                      className="relative flex h-6 w-6 items-center justify-center rounded-full text-[0.8125rem]"
                    >
                      <span>{w}</span>
                      {selectedWeather === idx && <HandDrawnCircleSvg />}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-0.5">
                  {MOOD_OPTIONS.map((m, idx) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        playSnap(soundEnabled);
                        setSelectedMood(idx);
                      }}
                      className="relative flex h-6 w-6 items-center justify-center rounded-full text-[0.8125rem]"
                    >
                      <span>{m}</span>
                      {selectedMood === idx && <HandDrawnCircleSvg />}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Handwritten Entries ("Nanum Pen Script") */}
            <div className="relative z-10 my-1.5 flex-1 space-y-0.5 overflow-y-auto">
              {currentDiaryItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleToggleDiaryItem(item.id)}
                  style={{ transform: `rotate(${item.tilt}deg)` }}
                  className="flex w-full items-start gap-1.5 text-left"
                >
                  <span className="font-handwriting text-[1.1875rem] leading-[1.4375rem] font-bold text-[#B84A39]">
                    {item.done ? '✔' : '☆'}
                  </span>
                  <span
                    className={`font-handwriting text-[1.3125rem] leading-[1.4375rem] ${
                      item.done
                        ? 'text-[#7C6852] line-through decoration-[#B84A39] decoration-2'
                        : 'text-[#2B2016]'
                    }`}
                  >
                    {item.text}
                  </span>
                </button>
              ))}
            </div>

            {/* Pixel Stickers */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-2 bottom-12 z-10 flex items-center gap-1 opacity-95"
            >
              <PixelSticker kind="star" />
              <PixelSticker kind="heart" />
              <PixelSticker kind="cassette" />
            </div>

            {/* Modern Fast Input Pinned at Bottom */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleDiarySave();
              }}
              className="relative z-20 flex items-center gap-1 rounded-lg border border-[#BFA882] bg-white/96 p-1 shadow-sm"
            >
              <input
                type="text"
                value={diaryText}
                onChange={(e) => handleDiaryInputChange(e.target.value)}
                placeholder="+ 빠른 입력"
                aria-label="다이어리 일정 빠른 입력"
                className="min-w-0 flex-1 bg-transparent px-1.5 py-0.5 font-sans text-[0.75rem] text-[#111111] placeholder:text-[#5A5A5A] focus:outline-none"
              />
              <button
                type="submit"
                className="shrink-0 rounded bg-[#C36E3F] px-2 py-1 font-sans text-[0.7188rem] font-bold text-white"
              >
                추가
              </button>
            </form>
          </motion.div>
        </div>
      )
    ) : (
      /* ── ③ CARD PAYMENT 6-DIGIT PIN (preserved) ── */
      <div
        className={`flex h-full w-full flex-col justify-between px-3.5 pt-9 pb-3.5 text-left ${
          retroOn ? 'bg-[#EFE2C8] text-[#2B2219]' : 'bg-[#FFFFFF] text-[#111111]'
        }`}
      >
        {/* Header + Live Timer */}
        <div className="flex items-center justify-between border-b border-current/15 pb-2">
          <span className="text-[0.8125rem] font-extrabold">결제 비밀번호 6자리</span>
          <div className="flex items-center gap-1.5">
            <span className="font-pixel text-[0.8125rem] font-bold text-[#B84A39] tabular-nums">
              {paySec.toFixed(1)}s
            </span>
            {payDone && (
              <button
                type="button"
                onClick={() => {
                  setPin('');
                  setPaySec(0);
                  setPayDone(false);
                  setPayRunning(false);
                  payStartMsRef.current = null;
                }}
                className="rounded bg-[#1E1E1E] px-2 py-0.5 text-[0.6563rem] font-bold text-white"
              >
                다시 ↺
              </button>
            )}
          </div>
        </div>

        {/* 6 PIN Dots */}
        <div className="my-2 flex items-center justify-center gap-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <span
              key={i}
              className={`flex h-6 w-6 items-center justify-center rounded-full border-2 text-[0.75rem] font-bold ${
                i < pin.length
                  ? retroOn
                    ? 'border-[#2B2219] bg-[#C36E3F] text-white'
                    : 'border-[#1F2A6B] bg-[#1F2A6B] text-white'
                  : 'border-[#8C857A] bg-white text-transparent'
              }`}
            >
              ●
            </span>
          ))}
        </div>

        {/* Keypad (OFF) vs Real Draggable Rotary Dial (ON) */}
        <div className="flex flex-1 flex-col items-center justify-center">
          {!retroOn ? (
            <div className="grid w-full grid-cols-3 gap-2">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9', '←', '0', '✓'].map((k) => (
                <button
                  key={k}
                  type="button"
                  disabled={payDone && k !== '←'}
                  onClick={() => {
                    if (k === '←') {
                      setPin((p) => p.slice(0, -1));
                      playDialClick(soundEnabled);
                    } else if (k === '✓') {
                      if (pin.length < 6) appendPinDigit('0');
                    } else {
                      appendPinDigit(k);
                    }
                  }}
                  className="rounded-xl border border-[#D4D8DF] bg-[#F4F6F9] py-2.5 font-pixel text-[1.0625rem] font-bold text-[#111111] transition-colors hover:bg-[#E5E9F0] active:scale-95 disabled:opacity-45"
                >
                  {k}
                </button>
              ))}
            </div>
          ) : (
            <InteractiveRotaryDial
              compact
              disabled={payDone}
              soundEnabled={soundEnabled}
              onAngleChange={() => {}}
              onStartTyping={ensurePayTimerStarted}
              onDigitComplete={appendPinDigit}
            />
          )}
        </div>

        <div
          className={`rounded-lg py-1.5 text-center text-[0.75rem] font-bold ${
            payDone
              ? retroOn
                ? 'bg-[#B84A39] text-white'
                : 'bg-[#3E7B4F] text-white'
              : 'bg-black/8 text-current'
          }`}
        >
          {payDone
            ? retroOn
              ? `완료 ${paySec.toFixed(1)}초 — 비권장 ✕`
              : `빠른 결제 완료 (${paySec.toFixed(1)}초)`
            : retroOn
              ? '로터리 다이얼로 6자리 입력'
              : '키패드로 6자리를 빠르게 눌러 보세요'}
        </div>
      </div>
    );

  return (
    <div className="grid h-full min-h-0 w-full grid-cols-1 items-stretch gap-4 overflow-hidden lg:grid-cols-[minmax(0,1.5fr)_minmax(400px,1fr)]">
      {/* LEFT HERO (~62%): Pure HTML/CSS 3D-Tilted Smartphone + Dedicated 3D Slide Switch */}
      <div
        style={{ backgroundColor: 'var(--sb-surface)' }}
        className="win90-bevel-in sideb-theme-transition flex h-full min-h-0 flex-col justify-between overflow-hidden px-3 py-2"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <span style={{ color: 'var(--sb-ink)' }} className="text-[1.0625rem] font-bold">
            폰 화면을 직접 조작하고, 오른쪽 3D 스위치를 밀어 RETRO OFF / ON 전환 (Space)
          </span>
          <span
            style={{
              backgroundColor: retroOn ? '#C36E3F' : 'var(--sb-btn)',
              color: retroOn ? '#FFFFFF' : 'var(--sb-btn-ink)',
            }}
            className="px-3 py-1 font-pixel text-[0.8125rem] font-bold"
          >
            {retroOn ? 'RETRO ON' : 'RETRO OFF'}
          </span>
        </div>

        {/* Center Stage: HTML/CSS Phone (~85% window content height) + Standalone 3D RETRO Slide Switch (~40% phone height) */}
        <div className="flex min-h-0 flex-1 items-center justify-center gap-6 px-3 py-1 md:gap-8">
          {/* HTML/CSS 3D-TILTED SMARTPHONE (Screen lives INSIDE phone element — zero detachment!) */}
          <div className="relative flex h-full items-center justify-center py-1">
            {/* Soft Floor Drop Shadow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-1 left-1/2 h-6 w-[84%] -translate-x-1/2 rounded-full bg-black/25 blur-xl"
            />

            <div
              onPointerEnter={() => setPhoneHovered(true)}
              onPointerLeave={() => setPhoneHovered(false)}
              onFocusCapture={() => setPhoneFocused(true)}
              onBlurCapture={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                  setPhoneFocused(false);
                }
              }}
              style={{
                transform: phoneStraight
                  ? 'perspective(1200px) rotateY(0deg) rotateX(0deg)'
                  : 'perspective(1200px) rotateY(-8deg) rotateX(2deg)',
                transition: 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1)',
                boxShadow: phoneStraight
                  ? 'inset 0 0 0 2px rgba(255,255,255,0.22), 0 18px 38px -10px rgba(0,0,0,0.42)'
                  : 'inset 0 0 0 2px rgba(255,255,255,0.24), 2px 1px 0 #4B4E56, 5px 2px 0 #2D2F35, 8px 3px 0 #1A1B1F, 22px 26px 42px -12px rgba(0,0,0,0.45)',
              }}
              className="relative aspect-[9/19.5] h-[min(66vh,680px)] max-h-[97%] shrink-0 rounded-[48px] bg-[#141416] p-[14px]"
            >
              {/* Side Hardware Power & Volume Buttons */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-[23%] -right-[3px] h-12 w-[3px] rounded-r bg-[#4B4E56]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-[19%] -left-[3px] h-8 w-[3px] rounded-l bg-[#4B4E56]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-[29%] -left-[3px] h-8 w-[3px] rounded-l bg-[#4B4E56]"
              />

              {/* Child Screen Container (overflow-hidden + matching rounded corners) */}
              <div className="relative h-full w-full overflow-hidden rounded-[34px] bg-[#111111]">
                {/* Dynamic Island Pill */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-2 left-1/2 z-30 flex h-[18px] w-[76px] -translate-x-1/2 items-center justify-end rounded-full bg-[#09090B] pr-2 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]"
                >
                  <span className="h-2 w-2 rounded-full bg-[#1C2338] ring-1 ring-white/15" />
                </div>

                {/* Live Interactive Scenario Screen with CRT Flicker on Switch Flip */}
                <div
                  key={flickerKey}
                  className={`h-full w-full ${
                    flickerKey > 0 && !reducedMotion ? 'animate-crt-flicker' : ''
                  }`}
                >
                  {phoneScreenContent}
                </div>

                {/* Subtle Diagonal Glass Highlight Overlay */}
                <div
                  aria-hidden="true"
                  style={{
                    background:
                      'linear-gradient(132deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.04) 22%, transparent 45%)',
                  }}
                  className="pointer-events-none absolute inset-0 z-20 rounded-[34px]"
                />
              </div>
            </div>
          </div>

          {/* DEDICATED 3D RETRO SLIDE SWITCH (~30% taller transparent canvas so soft ContactShadows fit completely inside) */}
          <div className="flex shrink-0 flex-col items-center justify-center gap-1.5">
            <div className="flex h-[min(35vh,335px)] w-[min(30vh,295px)] items-center justify-center overflow-visible bg-transparent">
              <Suspense fallback={<SceneFallback label="RETRO SLIDE SWITCH" />}>
                <LazyRetroSlideSwitchScene
                  retroOn={retroOn}
                  reducedMotion={reducedMotion}
                  onToggleRetro={handleToggleRetro}
                />
              </Suspense>
            </div>

            <button
              type="button"
              onClick={handleToggleRetro}
              className="font-pixel text-[1.125rem] font-bold tracking-wider transition-colors hover:opacity-80"
              style={{ color: retroOn ? '#9E4E24' : 'var(--sb-muted)' }}
            >
              {retroOn ? 'RETRO ON' : 'RETRO OFF'}
            </button>
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: 3 Scenario Tabs + Real Measured OFF/ON Timer + Verdict */}
      <div className="flex h-full min-h-0 min-w-0 flex-col justify-center gap-3 overflow-hidden text-left">
        <div className="space-y-3">
          <h1 className="text-[clamp(22px,2.8vh,32px)] font-bold leading-snug">
            3-1. 켜야 할 때, 꺼야 할 때
          </h1>

          <div className="flex flex-col gap-2" role="tablist" aria-label="서비스 시나리오">
            {B3_SCENARIOS.map((sc) => {
              const active = sc.key === b3ActivePreset;
              return (
                <button
                  key={sc.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    playDialClick(soundEnabled);
                    setB3ActivePreset(sc.key);
                  }}
                  style={
                    active
                      ? { backgroundColor: 'var(--sb-titlebar)', color: 'var(--sb-titlebar-ink)' }
                      : { backgroundColor: 'var(--sb-btn)', color: 'var(--sb-btn-ink)' }
                  }
                  className={`flex items-center justify-between px-4 py-3 text-left text-[1.14rem] font-bold ${
                    active ? 'win90-btn-pressed' : 'win90-btn'
                  }`}
                >
                  <span>
                    {sc.tabLabel} — {sc.taskTitle}
                  </span>
                  <span className="shrink-0 text-[1rem]">{sc.verdict}</span>
                </button>
              );
            })}
          </div>

          <div
            style={{ backgroundColor: 'var(--sb-surface)', color: 'var(--sb-ink)' }}
            className="win90-bevel-in space-y-3 p-4"
          >
            <div className="flex items-center justify-between">
              <span className="font-pixel text-[0.875rem] font-bold opacity-85">
                {b3ActivePreset === 'music' ? '재생까지: OFF vs ON' : '입력까지: OFF vs ON'}
              </span>
              <span
                style={{ borderColor: scenario.verdictColor, color: scenario.verdictColor }}
                className="border-2 px-3 py-0.5 text-[1.0625rem] font-bold"
              >
                {scenario.verdict}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="win90-bevel-in bg-white p-3 text-[#1E1E1E]">
                <p className="font-pixel text-[0.8125rem] font-bold text-[#4A4640]">RETRO OFF</p>
                <p className="mt-1 font-pixel text-[1.375rem] font-bold tabular-nums">
                  {record.offSec !== undefined ? `${record.offSec.toFixed(1)}초` : '—'}
                </p>
              </div>
              <div className="win90-bevel-in bg-[#EFE2C8] p-3 text-[#2B2620]">
                <p className="font-pixel text-[0.8125rem] font-bold text-[#7A4A28]">RETRO ON</p>
                <p className="mt-1 font-pixel text-[1.375rem] font-bold tabular-nums">
                  {record.onSec !== undefined ? `${record.onSec.toFixed(1)}초` : '—'}
                </p>
              </div>
            </div>

            <p className="text-[1.25rem] font-bold leading-snug">{scenario.why}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
 * TRACK 3-2: UX 안전장치 (Revision 23)
 *   - Fits cleanly in 1 screen (no scroll) at 1280x800 and 1440x900
 *   - Big 3D throttle lever "RETRO LEVEL" (0 -> 100) + red "안전선" at 60
 *   - Right column flex-1 live photo app preview, max-2-line sticky notes inside preview,
 *     slim 40px decorative orange banner inside preview
 * ────────────────────────────────────────────────────────────────────────── */
const UX_BREAKPOINTS = [
  {
    key: 'accessibility',
    label: '접근성',
    threshold: 65,
    note: '글자가 배경에 묻혀 안 읽혀요 · 접근성 ✕',
    posClass: 'top-2 left-2',
  },
  {
    key: 'clarity',
    label: '명확성',
    threshold: 75,
    note: '아이콘만 남아 뜻을 몰라요 · 명확성 ✕',
    posClass: 'top-2 right-2',
  },
  {
    key: 'control',
    label: '통제권',
    threshold: 85,
    note: "'바로 보기'가 사라졌어요 · 통제권 ✕",
    posClass: 'bottom-10 left-2',
  },
  {
    key: 'usability',
    label: '사용성',
    threshold: 92,
    note: '장식에 버튼이 가려졌어요 · 사용성 ✕',
    posClass: 'bottom-2 right-2',
  },
  {
    key: 'stability',
    label: '안정성',
    threshold: 100,
    note: '글리치가 오류를 덮어요 · 안정성 ✕',
    posClass: 'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2',
  },
] as const;

const CHECKLIST_ORDER = [
  { key: 'usability', label: '사용성', threshold: 92 },
  { key: 'accessibility', label: '접근성', threshold: 65 },
  { key: 'clarity', label: '명확성', threshold: 75 },
  { key: 'control', label: '통제권', threshold: 85 },
  { key: 'stability', label: '안정성', threshold: 100 },
] as const;

const FILM_ROLL_PHOTOS = [
  DEFAULT_PHOTOS.alley,
  DEFAULT_PHOTOS.sea,
  DEFAULT_PHOTOS.mountain,
  DEFAULT_PHOTOS.winter,
  DEFAULT_PHOTOS.summer,
];

function UxSafetyThrottleDemo() {
  const { soundEnabled, reducedMotion } = useRetro();
  const [level, setLevel] = useState<number>(30);
  const [safetyOn, setSafetyOn] = useState<boolean>(false);
  const lastBucketRef = useRef<number>(3);

  // Live "레트로 필름 사진 앱" state
  const [filmLeft, setFilmLeft] = useState<number>(24);
  const [photoIdx, setPhotoIdx] = useState<number>(0);
  const [flashing, setFlashing] = useState<boolean>(false);
  const [devPct, setDevPct] = useState<number>(100);
  const [isDeveloping, setIsDeveloping] = useState<boolean>(false);
  const devTimerRef = useRef<number | null>(null);

  const handleChangeLevel = useCallback(
    (next: number) => {
      const clamped = Math.max(0, Math.min(100, Math.round(next)));
      setLevel(clamped);
      const bucket = Math.floor(clamped / 10);
      if (bucket !== lastBucketRef.current) {
        lastBucketRef.current = bucket;
        playDialClick(soundEnabled);
      }
    },
    [soundEnabled]
  );

  // Keyboard arrow keys (±5) control RETRO LEVEL smoothly
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return;
      }
      if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {
        e.preventDefault();
        setLevel((prev) => {
          const next = Math.min(100, prev + 5);
          if (next !== prev) playDialClick(soundEnabled);
          return next;
        });
      } else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') {
        e.preventDefault();
        setLevel((prev) => {
          const next = Math.max(0, prev - 5);
          if (next !== prev) playDialClick(soundEnabled);
          return next;
        });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [soundEnabled]);

  useEffect(() => {
    return () => {
      if (devTimerRef.current !== null) window.clearInterval(devTimerRef.current);
    };
  }, []);

  const broken = useMemo(
    () => ({
      accessibility: !safetyOn && level >= 65,
      clarity: !safetyOn && level >= 75,
      control: !safetyOn && level >= 85,
      usability: !safetyOn && level >= 92,
      stability: !safetyOn && level >= 100,
    }),
    [level, safetyOn]
  );

  const handleTakePhoto = () => {
    if (broken.usability) return;
    playShutter(soundEnabled);
    setFlashing(true);
    window.setTimeout(() => setFlashing(false), 150);

    setFilmLeft((prev) => (prev > 1 ? prev - 1 : 24));
    setPhotoIdx((prev) => (prev + 1) % FILM_ROLL_PHOTOS.length);

    if (devTimerRef.current !== null) {
      window.clearInterval(devTimerRef.current);
      devTimerRef.current = null;
    }

    if (reducedMotion) {
      setDevPct(100);
      setIsDeveloping(false);
      return;
    }

    // Blink dark -> smoothly develop back to 100% over 2.0s (50 ticks x 40ms)
    setDevPct(0);
    setIsDeveloping(true);
    let pct = 0;
    devTimerRef.current = window.setInterval(() => {
      pct += 2;
      if (pct >= 100) {
        setDevPct(100);
        setIsDeveloping(false);
        if (devTimerRef.current !== null) {
          window.clearInterval(devTimerRef.current);
          devTimerRef.current = null;
        }
      } else {
        setDevPct(pct);
      }
    }, 40);
  };

  const handleSkipDevelop = () => {
    if (broken.control) return;
    playSnap(soundEnabled);
    if (devTimerRef.current !== null) {
      window.clearInterval(devTimerRef.current);
      devTimerRef.current = null;
    }
    setDevPct(100);
    setIsDeveloping(false);
  };

  const activeNotes = UX_BREAKPOINTS.filter((bp) => !safetyOn && level >= bp.threshold);
  const developRatio = devPct / 100;
  const photoBrightness = (0.12 + developRatio * 0.88).toFixed(2);
  const photoBlur = ((1 - developRatio) * 6).toFixed(1);

  return (
    <div className="grid h-full min-h-0 w-full grid-cols-1 items-stretch gap-3.5 overflow-hidden lg:grid-cols-[minmax(0,1.05fr)_minmax(440px,1.25fr)]">
      {/* LEFT: Big 3D Throttle Lever "RETRO LEVEL" (0 -> 100) + Synced Slider + Big Safety Switch */}
      <div
        style={{ backgroundColor: 'var(--sb-surface)' }}
        className="win90-bevel-in sideb-theme-transition flex h-full min-h-0 flex-col justify-between overflow-hidden p-3"
      >
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2">
          <span style={{ color: 'var(--sb-ink)' }} className="text-[clamp(16px,2vh,20px)] font-bold">
            레버를 위아래로 드래그하거나 ←/→ 키로 조절해 보세요
          </span>
          <span
            className={`px-2.5 py-0.5 font-pixel text-[clamp(15px,1.85vh,19px)] font-bold ${
              safetyOn
                ? 'bg-[#2B623B] text-white'
                : level > 60
                  ? 'bg-[#B84A39] text-white'
                  : 'bg-[#1F2A6B] text-white'
            }`}
          >
            LEVEL {level}
          </span>
        </div>

        <div className="h-full min-h-0 w-full flex-1 overflow-visible">
          <Suspense fallback={<SceneFallback label="RETRO LEVEL THROTTLE 3D" />}>
            <LazyThrottleLeverScene
              level={level}
              safetyOn={safetyOn}
              onChangeLevel={handleChangeLevel}
            />
          </Suspense>
        </div>

        {/* Synced HTML Range Slider "RETRO LEVEL 0-100" + Preset + BIG "🛡 UX 안전장치 ON" Switch */}
        <div className="shrink-0 space-y-2 pt-1">
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[15px] font-bold">
              <label htmlFor="retro-level-range" className="font-pixel tracking-wide">
                RETRO LEVEL 0–100
              </label>
              <span style={{ color: 'var(--sb-muted)' }} className="text-[14px]">
                방향키 ←/→ ±5
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <input
                id="retro-level-range"
                type="range"
                min={0}
                max={100}
                step={1}
                value={level}
                aria-label="RETRO LEVEL 0–100"
                onKeyDown={(e) => {
                  if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
                    e.preventDefault();
                    handleChangeLevel(level - 5);
                  } else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
                    e.preventDefault();
                    handleChangeLevel(level + 5);
                  }
                }}
                onChange={(e) => handleChangeLevel(Number(e.target.value))}
                className="h-3 flex-1 cursor-pointer accent-[#C36E3F]"
              />
              <button
                type="button"
                onClick={() => {
                  playBreakerClunk(soundEnabled, true);
                  setSafetyOn(false);
                  setLevel(100);
                }}
                style={{ backgroundColor: 'var(--sb-btn)', color: 'var(--sb-btn-ink)' }}
                className="win90-btn shrink-0 px-3 py-1 text-[14px] font-bold"
              >
                100까지 올리기
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              const next = !safetyOn;
              playBreakerClunk(soundEnabled, !next);
              setSafetyOn(next);
              if (next && level < 100) setLevel(100);
            }}
            style={
              safetyOn
                ? { backgroundColor: '#2B623B', color: '#FFFFFF' }
                : { backgroundColor: '#1F2A6B', color: '#FFFFFF' }
            }
            className={`w-full py-2.5 text-[clamp(16px,2vh,21px)] font-bold tracking-tight ${
              safetyOn ? 'win90-btn-pressed' : 'win90-btn'
            }`}
          >
            {safetyOn ? '🛡 UX 안전장치 ON (레트로 100 유지 · UX 모두 복구 ✓)' : '🛡 UX 안전장치 ON 켜기'}
          </button>
        </div>
      </div>

      {/* RIGHT: Live 5-Value Checklist + Flex-1 Photo App Preview (fits remaining space, zero overflow) */}
      <div className="flex h-full min-h-0 min-w-0 flex-col gap-2.5 overflow-hidden text-left">
        {/* Live 5-Value Checklist Strip */}
        <div
          style={{ backgroundColor: 'var(--sb-surface)', color: 'var(--sb-ink)' }}
          className="win90-bevel-in flex shrink-0 flex-wrap items-center justify-between gap-1.5 px-3 py-2"
        >
          {CHECKLIST_ORDER.map((item) => {
            const isBroken = !safetyOn && level >= item.threshold;
            return (
              <span
                key={item.key}
                className={`inline-flex items-center gap-1 rounded px-2.5 py-0.5 text-[clamp(14px,1.75vh,18px)] font-bold ${
                  isBroken
                    ? 'bg-[#B84A39] text-white'
                    : 'bg-[#2B623B] text-white'
                }`}
              >
                <span>{item.label}</span>
                <span className="font-pixel">{isBroken ? '✕' : '✓'}</span>
              </span>
            );
          })}
        </div>

        {/* Live Working "레트로 필름 사진 앱" taking remaining vertical height (flex-1 min-h-0) */}
        <motion.div
          animate={
            level >= 55 && !reducedMotion
              ? { x: [0, -0.8, 0.8, -0.4, 0], skewX: [0, -0.35, 0.35, 0] }
              : { x: 0, skewX: 0 }
          }
          transition={
            level >= 55 && !reducedMotion
              ? { repeat: Infinity, duration: 2.6, ease: 'easeInOut' }
              : undefined
          }
          className={`win90-bevel-in relative flex min-h-0 flex-1 flex-col justify-between overflow-hidden p-3.5 transition-colors duration-300 ${
            broken.accessibility
              ? 'bg-[#EFE7D6] text-[#DCD2BC]'
              : level > 40
                ? 'bg-[#F5EBD8] text-[#1E1E1E]'
                : 'bg-[#FFFFFF] text-[#111111]'
          }`}
        >
          {/* Subtle aged paper texture layer when level >= 45 */}
          {level >= 45 && (
            <div
              aria-hidden="true"
              style={{
                opacity: Math.min(0.45, (level - 35) / 140),
                backgroundImage:
                  'repeating-linear-gradient(0deg, rgba(130,96,55,0.06) 0px, rgba(130,96,55,0.06) 2px, transparent 2px, transparent 6px)',
              }}
              className="pointer-events-none absolute inset-0 z-0"
            />
          )}

          {/* App Header with Live Film Counter */}
          <div className="relative z-10 flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-current/20 pb-2">
            <span className="text-[clamp(18px,2.2vh,23px)] font-bold">
              {broken.clarity ? '□□□' : '📷 레트로 필름 사진 앱'}
            </span>
            <div className="flex items-center gap-2">
              <span
                className={`px-2 py-0.5 font-pixel text-[13px] font-bold ${
                  broken.accessibility
                    ? 'bg-[#EAE0C8] text-[#D7CCB4]'
                    : 'bg-[#1E1E1E] text-[#FAF6EC]'
                }`}
              >
                {filmLeft}장 남음
              </span>
              <span
                className={`px-2 py-0.5 font-pixel text-[13px] font-bold ${
                  broken.accessibility
                    ? 'bg-[#EAE0C8] text-[#D7CCB4]'
                    : 'bg-[#2B623B] text-white'
                }`}
              >
                {broken.accessibility ? '대비 1.3:1 ✕' : '대비 12.1:1 ✓'}
              </span>
            </div>
          </div>

          {/* Photo Canvas Area (min-h-0 flex-1) — Sticky notes stay strictly inside */}
          <div className="relative my-2 min-h-0 flex-1 overflow-hidden border-2 border-black/20 bg-[#141210] p-1.5">
            <img
              src={FILM_ROLL_PHOTOS[photoIdx]}
              alt=""
              onError={handleImgFallback}
              style={{
                filter: `brightness(${photoBrightness}) blur(${photoBlur}px) sepia(${(
                  level / 145
                ).toFixed(2)}) saturate(${(1 - level / 300).toFixed(2)}) contrast(${(
                  1 +
                  level / 240
                ).toFixed(2)})`,
              }}
              className="h-full w-full object-cover transition-[filter] duration-75"
            />

            {/* Bright Camera Flash Overlay */}
            {flashing && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-30 bg-white opacity-95"
              />
            )}

            {/* Live Developing Progress Badge */}
            {isDeveloping && (
              <div className="pointer-events-none absolute top-2.5 left-1/2 z-20 -translate-x-1/2 rounded bg-[#1E1E1E]/90 px-3 py-0.5 font-pixel text-[14px] font-bold text-[#FFD584] shadow">
                현상 중… {devPct}%
              </div>
            )}

            {/* Film grain scales smoothly with level */}
            {level >= 10 && (
              <div
                aria-hidden="true"
                style={{ opacity: Math.min(0.72, level / 115) }}
                className="retro-grain-layer pointer-events-none absolute inset-0"
              />
            )}

            {/* Warm light leak past 30 */}
            {level >= 30 && (
              <div
                aria-hidden="true"
                style={{
                  opacity: Math.min(0.58, (level - 22) / 110),
                  background:
                    'radial-gradient(circle at 14% 20%, rgba(255,140,66,0.75), transparent 58%)',
                }}
                className="pointer-events-none absolute inset-0"
              />
            )}

            {/* Retro Film Date Stamp */}
            {level >= 25 && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-3 bottom-2 z-10 font-pixel text-[14px] font-bold text-[#FF9248]/90"
              >
                &apos;26 11 26 · #{25 - filmLeft}
              </span>
            )}

            {/* Stability broken at 100 -> Glitch covers error message */}
            {broken.stability && (
              <div className="animate-crt-flicker absolute inset-0 z-10 flex items-center justify-center bg-[#1E1E1E]/80 p-3 text-center">
                <p className="font-pixel text-[18px] font-bold text-[#FF6B5B] blur-[1.5px] line-through">
                  ERR_SAVE_FAILED: 저장 실패
                </p>
              </div>
            )}

            {/* Pinned Red Sticky Notes (max 2 lines, strictly inside photo preview) */}
            {activeNotes.map((bp) => (
              <motion.div
                key={bp.key}
                initial={{ scale: 0.82, opacity: 0, rotate: -3 }}
                animate={{ scale: 1, opacity: 1, rotate: -1.5 }}
                className={`absolute z-20 max-w-[235px] border-2 border-[#7E1F16] bg-[#D93829] px-2.5 py-1.5 text-[clamp(13px,1.55vh,16px)] font-bold leading-tight text-white shadow-[0_6px_14px_rgba(0,0,0,0.3)] ${bp.posClass}`}
              >
                <span className="line-clamp-2">📌 {bp.note}</span>
              </motion.div>
            ))}

            {/* Safety ON confirmation ribbon */}
            {safetyOn && (
              <div className="absolute right-2.5 bottom-2.5 z-20 rounded border-2 border-white bg-[#2B623B] px-3 py-1 text-[14px] font-bold text-white shadow">
                🛡 레트로 질감 {level}% 유지 · UX 5가지 핵심 가치 보호 중
              </div>
            )}
          </div>

          {/* App Bottom Action Row: Live Working "● 사진 찍기" & "바로 보기" + Slim 40px Banner */}
          <div className="relative z-10 flex h-[44px] shrink-0 items-center justify-between gap-2.5">
            <button
              type="button"
              disabled={broken.usability}
              onClick={handleTakePhoto}
              className="win90-btn flex h-full flex-1 items-center justify-center bg-[#C36E3F] text-[clamp(16px,2vh,20px)] font-bold text-white transition-transform active:scale-[0.98]"
            >
              {broken.clarity ? '●' : '● 사진 찍기'}
            </button>
            {!broken.control && (
              <button
                type="button"
                onClick={handleSkipDevelop}
                className="win90-btn flex h-full items-center justify-center bg-[#DCD8CE] px-4 text-[clamp(16px,2vh,20px)] font-bold text-[#1E1E1E]"
              >
                {broken.clarity ? '◇' : isDeveloping ? '바로 보기 ⏭' : '바로 보기'}
              </button>
            )}
            {broken.usability && (
              <div className="pointer-events-none absolute inset-x-0 top-1/2 flex h-[40px] -translate-y-1/2 items-center justify-center border border-[#8E6524] bg-[#D4A656]/95 px-2 text-[clamp(14px,1.75vh,18px)] font-bold text-[#2B2620]">
                ★ 과도한 레트로 장식이 버튼을 가림 ★
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
 * TRACK 4: PURE WHITE ENDING — SMALLER 3D PRINTER + TORN HTML RECEIPT CARD (Rev 16)
 *   - Printing: ~30vw (max 460px) 3D printer centered in lower viewport, paper <= 50vh
 *   - After tear: printer slides down & fades to 30% opacity; pixel-sharp HTML receipt
 *     card (-2deg, jagged top/bottom edges, max 420px wide, max-h 70vh, >=15px text)
 *   - Stamp "경험이 의미 있는 곳에만" lands in dedicated empty space at receipt bottom
 *   - Closing line (36px, black, Pretendard 700): "완벽하지 않아서, 더 오래 기억에 남는다."
 *   - Quiet bottom text buttons: 영수증 저장 (PNG) · 처음부터 다시 ↺ · 참고문헌 (fits 1280x800)
 * ────────────────────────────────────────────────────────────────────────── */
const CLOSING_LINE_TEXT = '완벽하지 않아서, 더 오래 기억에 남는다.';

function ReceiptZigzagEdge({ position }: { position: 'top' | 'bottom' }) {
  const teeth = 28;
  const width = 420;
  const height = 9;
  const step = width / teeth;
  const points: string[] = [];

  if (position === 'top') {
    points.push(`0,${height}`);
    for (let i = 0; i < teeth; i++) {
      const xMid = i * step + step / 2;
      const xEnd = (i + 1) * step;
      points.push(`${xMid.toFixed(1)},1`);
      points.push(`${xEnd.toFixed(1)},${height}`);
    }
    points.push(`${width},${height}`);
  } else {
    points.push(`0,0`);
    for (let i = 0; i < teeth; i++) {
      const xMid = i * step + step / 2;
      const xEnd = (i + 1) * step;
      points.push(`${xMid.toFixed(1)},${height - 1}`);
      points.push(`${xEnd.toFixed(1)},0`);
    }
    points.push(`${width},0`);
  }

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      className="block h-[9px] w-full shrink-0"
    >
      <polygon points={points.join(' ')} fill="#FBF9F4" />
    </svg>
  );
}

function downloadReceiptPng(lines: ReceiptLineItem[]) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1720;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.fillStyle = '#FBF9F4';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = '#1E1E1E';
  ctx.lineWidth = 4;
  ctx.strokeRect(24, 24, canvas.width - 48, canvas.height - 48);

  ctx.fillStyle = '#111111';
  ctx.font = '800 46px "Galmuri11", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('★ YOUR RETRO RECEIPT ★', canvas.width / 2, 110);
  ctx.fillStyle = '#4A4640';
  ctx.font = '700 26px "Pretendard", sans-serif';
  ctx.fillText('RETRO TREND 2026 · 유혜진 · 유슈 · 왕유셩', canvas.width / 2, 162);

  ctx.setLineDash([12, 10]);
  ctx.beginPath();
  ctx.moveTo(60, 206);
  ctx.lineTo(canvas.width - 60, 206);
  ctx.stroke();
  ctx.setLineDash([]);

  let y = 285;
  lines.forEach((row) => {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#111111';
    ctx.font = '700 32px "Pretendard", sans-serif';
    ctx.fillText(row.left, 64, y);

    ctx.textAlign = 'right';
    ctx.fillStyle = row.right === '건너뜀' ? '#6B665E' : '#1F2A6B';
    ctx.font = '800 32px "Galmuri11", "Pretendard", monospace';
    ctx.fillText(row.right, canvas.width - 64, y);

    if (row.tag) {
      ctx.textAlign = 'left';
      ctx.fillStyle = '#C36E3F';
      ctx.font = '700 24px "Pretendard", sans-serif';
      ctx.fillText(`→ ${row.tag}`, 70, y + 38);
    }
    y += 132;
  });

  ctx.setLineDash([12, 10]);
  ctx.beginPath();
  ctx.moveTo(60, y - 10);
  ctx.lineTo(canvas.width - 60, y - 10);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#111111';
  ctx.font = '800 34px "Pretendard", sans-serif';
  ctx.fillText('TOTAL: 이 웹사이트 자체가 레트로 인사이트의 실험이었습니다.', canvas.width / 2, y + 54);
  ctx.fillStyle = '#C36E3F';
  ctx.font = '800 38px "Pretendard", sans-serif';
  ctx.fillText(CLOSING_LINE_TEXT, canvas.width / 2, y + 124);

  // Round red stamp in dedicated empty space below text
  ctx.save();
  ctx.translate(canvas.width / 2, canvas.height - 235);
  ctx.rotate(-0.12);
  ctx.beginPath();
  ctx.arc(0, 0, 128, 0, Math.PI * 2);
  ctx.strokeStyle = '#B84A39';
  ctx.lineWidth = 9;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 112, 0, Math.PI * 2);
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#B84A39';
  ctx.font = '800 32px "Pretendard", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('경험이 의미 있는', 0, -18);
  ctx.fillText('곳에만', 0, 24);
  ctx.restore();

  const a = document.createElement('a');
  a.href = canvas.toDataURL('image/png');
  a.download = 'retro-receipt.png';
  document.body.appendChild(a);
  a.click();
  a.remove();
}

function EndingReferencesModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    closeBtnRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopImmediatePropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ending-references-title"
      onClick={onClose}
      className="pointer-events-auto fixed inset-0 z-[700] flex items-center justify-center bg-black/45 p-5 backdrop-blur-[2px]"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[82vh] w-full max-w-[780px] flex-col overflow-hidden border-2 border-[#111111] bg-[#FFFFFF] text-left text-[#111111] shadow-[0_24px_60px_rgba(0,0,0,0.32)]"
      >
        <div className="flex shrink-0 items-center justify-between border-b border-[#111111]/15 px-6 py-4">
          <div>
            <p className="font-pixel text-[12px] font-bold tracking-wider text-[#C36E3F]">
              REFERENCES
            </p>
            <h2
              id="ending-references-title"
              className="mt-0.5 text-[24px] font-bold leading-tight text-[#111111]"
            >
              참고문헌
            </h2>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="참고문헌 닫기"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-md border border-[#111111]/20 text-[20px] font-bold text-[#111111] transition-colors hover:border-[#C36E3F] hover:text-[#C36E3F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C36E3F] focus-visible:ring-offset-2"
          >
            ✕
          </button>
        </div>

        <div className="panel-scroll flex-1 overflow-y-auto px-6 py-5">
          <ol className="space-y-3.5">
            {NUMBERED_REFERENCES.map((ref) => (
              <li
                key={ref.id}
                className="flex gap-3.5 border-b border-[#111111]/10 pb-3.5 text-[16px] leading-relaxed text-[#111111] last:border-b-0"
              >
                <span className="w-7 shrink-0 font-bold text-[#C36E3F] tabular-nums">
                  {ref.id}.
                </span>
                <span>{ref.citation}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}

function Track4MergedEnding() {
  const {
    wheelTurnCount,
    dialClickCount,
    polaroidWaitSec,
    polaroidSkipCount,
    selectedPalette,
    nostalgiaResult,
    fitCheckerVerdict,
    fitCheckerAppName,
    replayStory,
    goReferences,
    soundEnabled,
    reducedMotion,
    webglSupported,
  } = useRetro();

  const lines: ReceiptLineItem[] = useMemo(
    () => [
      {
        left: '클릭 휠을 돌린 횟수',
        right: wheelTurnCount > 0 ? `${wheelTurnCount}회` : '건너뜀',
        tag: 'Tangible Engagement',
      },
      {
        left: '다이얼 딸깍',
        right: dialClickCount > 0 ? `${dialClickCount}번` : '건너뜀',
        tag: 'Tangible Engagement',
      },
      {
        left: '폴라로이드 기다린 시간',
        right:
          polaroidWaitSec > 0 || polaroidSkipCount > 0
            ? `${polaroidWaitSec.toFixed(1)}초 (건너뛰기 ${polaroidSkipCount}회)`
            : '건너뜀',
        tag: 'Meaningful Process',
      },
      {
        left: '선택한 팔레트',
        right: selectedPalette.name,
        tag: 'Analog-inspired Aesthetics',
      },
      {
        left: '내 레트로 타입',
        right: nostalgiaResult
          ? `Nostalgia ${nostalgiaResult.nostalgiaCount} · Anemoia ${nostalgiaResult.anemoiaCount}`
          : '건너뜀',
        tag: '',
      },
      {
        left: 'Fit Checker',
        right: fitCheckerVerdict ? `${fitCheckerAppName} · ${fitCheckerVerdict}` : '건너뜀',
        tag: '',
      },
    ],
    [
      wheelTurnCount,
      dialClickCount,
      polaroidWaitSec,
      polaroidSkipCount,
      selectedPalette.name,
      nostalgiaResult,
      fitCheckerAppName,
      fitCheckerVerdict,
    ]
  );

  const [skipSignal, setSkipSignal] = useState<number>(0);
  const [printerReady, setPrinterReady] = useState<boolean>(false);
  const [webglFailed, setWebglFailed] = useState<boolean>(!webglSupported);
  const [printDone, setPrintDone] = useState<boolean>(reducedMotion || !webglSupported);
  const [torn, setTorn] = useState<boolean>(reducedMotion || !webglSupported);
  const [stamped, setStamped] = useState<boolean>(reducedMotion || !webglSupported);
  const [downloadingPng, setDownloadingPng] = useState<boolean>(false);
  const [refsModalOpen, setRefsModalOpen] = useState<boolean>(false);
  const receiptCardRef = useRef<HTMLDivElement>(null);

  const handlePrintComplete = useCallback(() => {
    setPrintDone(true);
  }, []);

  const handleWebglFallback = useCallback(() => {
    setWebglFailed(true);
    setPrintDone(true);
    setTorn(true);
    setStamped(true);
  }, []);

  const handleTearOff = useCallback(() => {
    if (torn) return;
    playPaperTear(soundEnabled);
    setTorn(true);
    window.setTimeout(() => {
      setStamped(true);
      playStampThunk(soundEnabled);
    }, 360);
  }, [torn, soundEnabled]);

  const handleSkipPrint = () => {
    playThermalTick(soundEnabled);
    setSkipSignal((s) => s + 1);
    setPrintDone(true);
  };

  const handleSaveReceiptPng = useCallback(async () => {
    if (downloadingPng) return;
    playSnap(soundEnabled);
    const node = receiptCardRef.current;
    if (!node) {
      downloadReceiptPng(lines);
      return;
    }
    setDownloadingPng(true);
    try {
      const dataUrl = await toPng(node, {
        pixelRatio: 2,
        cacheBust: true,
        backgroundColor: '#FFFFFF',
        style: {
          transform: 'none',
          margin: '0',
        },
      });
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = 'retro-receipt.png';
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch {
      // Fallback to direct canvas render if DOM capture hits font/CORS limits
      downloadReceiptPng(lines);
    } finally {
      setDownloadingPng(false);
    }
  }, [downloadingPng, lines, soundEnabled]);

  const tearGestureActive = printDone && !torn;

  return (
    <div className="pointer-events-none fixed inset-0 h-screen w-screen overflow-hidden bg-transparent text-[#111111]">
      {/* Centered Loading State while 3D Receipt Printer initializes (unmounted once ready or torn) */}
      {!printerReady && !torn && !webglFailed && (
        <div className="pointer-events-none fixed inset-0 z-[35] flex items-center justify-center bg-[#FFFFFF]">
          <p className="text-[1.14rem] font-semibold tracking-tight text-[#5A5A5A]">
            프린터 준비 중…
          </p>
        </div>
      )}

      {/* FULL-VIEWPORT 3D Thermal Receipt Printer (pointer-events ONLY while tear gesture is active; always pointer-events-none once torn) */}
      {!webglFailed && (
        <motion.div
          animate={torn ? { y: 42, opacity: 0.3 } : { y: 0, opacity: 1 }}
          transition={{ duration: reducedMotion ? 0 : 0.55, ease: 'easeOut' }}
          className={`fixed inset-0 z-10 h-screen w-screen ${
            tearGestureActive ? 'pointer-events-auto' : 'pointer-events-none'
          }`}
        >
          <Suspense
            fallback={
              <div className="pointer-events-none flex h-full w-full items-center justify-center bg-[#FFFFFF]">
                <p className="text-[1.14rem] font-semibold tracking-tight text-[#5A5A5A]">
                  프린터 준비 중…
                </p>
              </div>
            }
          >
            <LazyReceiptPrinterScene
              lines={lines}
              skipSignal={skipSignal}
              printDone={printDone}
              torn={torn}
              stamped={stamped}
              soundEnabled={soundEnabled}
              reducedMotion={reducedMotion}
              onPrintComplete={handlePrintComplete}
              onTear={handleTearOff}
              onReady={() => setPrinterReady(true)}
              onFallback={handleWebglFallback}
            />
          </Suspense>
        </motion.div>
      )}

      {/* Quiet "바로 보기 ⏭" button centered at bottom under the printer while printing runs */}
      {!printDone && !torn && !webglFailed && (
        <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[50] flex justify-center">
          <button
            type="button"
            onClick={handleSkipPrint}
            className="pointer-events-auto cursor-pointer rounded-md px-3 py-1.5 text-[0.9375rem] font-medium text-[#5A5A5A] underline-offset-4 transition-colors hover:text-[#111111] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C36E3F] focus-visible:ring-offset-2"
          >
            바로 보기 ⏭
          </button>
        </div>
      )}

      {/* PRE-TEAR PROMPT: Appears below printer once printing finishes */}
      {printDone && !torn && !webglFailed && (
        <div className="pointer-events-none fixed inset-x-0 bottom-7 z-[50] flex flex-col items-center gap-3 px-6">
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={handleTearOff}
            className="pointer-events-auto cursor-pointer rounded-full border-2 border-[#111111] bg-[#FFFFFF]/96 px-6 py-2 text-[1.14rem] font-bold text-[#111111] shadow-md transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C36E3F] focus-visible:ring-offset-2"
          >
            ↓ 끝을 잡아당겨 뜯어 보세요
          </motion.button>
        </div>
      )}

      {/* POST-TEAR 100vh FIT LAYOUT: Receipt Card + Centered Closing Line + Interactive Bottom Buttons */}
      {torn && (
        <div className="pointer-events-none fixed inset-0 z-[40] flex h-screen w-screen flex-col items-center justify-center gap-3.5 overflow-hidden px-5 py-4">
          {/* PIXEL-SHARP FLAT HTML RECEIPT CARD (max 456px wide, max-h 68vh, jagged top/bottom, rotated -2deg) */}
          <motion.article
            aria-label="나의 레트로 영수증"
            initial={
              reducedMotion
                ? { opacity: 1, y: 0, rotate: -2, scale: 1 }
                : { opacity: 0, y: 26, rotate: 0, scale: 0.94 }
            }
            animate={{ opacity: 1, y: 0, rotate: -2, scale: 1 }}
            transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto relative z-10 mx-auto flex max-h-[68vh] w-[min(456px,92vw)] flex-col drop-shadow-[0_14px_26px_rgba(0,0,0,0.16)]"
          >
            <div ref={receiptCardRef} className="flex min-h-0 flex-1 flex-col">
              <ReceiptZigzagEdge position="top" />

              {/* Scroll ONLY inside receipt card if viewport is unusually short */}
              <div className="receipt-paper-grain receipt-thin-scroll flex-1 overflow-y-auto border-x border-black/10 px-5 py-3 text-left text-[#111111]">
                {/* Header */}
                <header className="text-center">
                  <h2 className="font-pixel text-[1.14rem] font-bold tracking-wide text-[#111111]">
                    ★ YOUR RETRO RECEIPT ★
                  </h2>
                  <p className="mt-0.5 text-[0.9375rem] font-semibold text-[#4A4640]">
                    RETRO TREND 2026 · 유혜진 · 유슈 · 왕유셩
                  </p>
                </header>

                <div className="my-2 border-t-2 border-dashed border-[#2B2620]/70" />

                {/* Session Rows (every text >= 15px, crisp Pretendard + tabular numbers) */}
                <ul className="space-y-1.5">
                  {lines.map((row) => (
                    <li key={row.left} className="leading-snug">
                      <div className="flex items-baseline gap-1.5 text-[0.9375rem]">
                        <span className="shrink-0 font-bold text-[#111111]">{row.left}</span>
                        <span
                          aria-hidden="true"
                          className="min-w-[10px] flex-1 border-b border-dotted border-[#8C857A]"
                        />
                        <span
                          className={`shrink-0 font-bold tabular-nums ${
                            row.right === '건너뜀' ? 'text-[#5A5A5A]' : 'text-[#1F2A6B]'
                          }`}
                        >
                          {row.right}
                        </span>
                      </div>
                      {row.tag && (
                        <p className="pl-2 text-[0.9375rem] font-semibold leading-tight text-[#B5592D]">
                          → {row.tag}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>

                <div className="my-2 border-t-2 border-dashed border-[#2B2620]/70" />

                {/* TOTAL Summary */}
                <p className="text-center text-[0.9375rem] font-bold leading-snug text-[#111111]">
                  TOTAL: 이 웹사이트 자체가 레트로 인사이트의 실험이었습니다.
                </p>

                {/* Dedicated Empty Space at Bottom for Red Round Stamp (NEVER overlaps text!) */}
                <div className="mt-2.5 flex h-[120px] w-full items-center justify-center">
                  <motion.div
                    initial={
                      reducedMotion
                        ? { scale: 1, opacity: 1, rotate: -8 }
                        : { scale: 2.1, opacity: 0, rotate: -18 }
                    }
                    animate={
                      stamped
                        ? { scale: 1, opacity: 1, rotate: -8 }
                        : { scale: 2.1, opacity: 0, rotate: -18 }
                    }
                    transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                    className="flex h-[112px] w-[112px] flex-col items-center justify-center rounded-full border-[3.5px] border-[#B84A39] p-1.5 text-center text-[#B84A39] shadow-[inset_0_0_0_2px_rgba(184,74,57,0.45)]"
                  >
                    <span className="text-[0.9375rem] font-extrabold leading-tight">경험이</span>
                    <span className="text-[0.9375rem] font-extrabold leading-tight">의미 있는</span>
                    <span className="text-[0.9375rem] font-extrabold leading-tight">곳에만</span>
                  </motion.div>
                </div>
              </div>

              <ReceiptZigzagEdge position="bottom" />
            </div>
          </motion.article>

          {/* CLOSING LINE + BOTTOM BUTTONS BLOCK: relative z-50 above canvas & receipt, centered on exact same axis */}
          <div className="pointer-events-auto relative z-50 mx-auto flex w-full max-w-[760px] flex-col items-center gap-3 text-center">
            <motion.h1
              initial={reducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
              animate={stamped ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              className="w-full text-center text-[clamp(1.5rem,3.22vw,2.25rem)] font-bold leading-tight tracking-[-0.025em] text-[#111111] md:text-[2.25rem]"
            >
              {CLOSING_LINE_TEXT}
            </motion.h1>

            <motion.div
              initial={reducedMotion ? { opacity: 1 } : { opacity: 0 }}
              animate={stamped ? { opacity: 1 } : { opacity: 0 }}
              transition={{ duration: 0.4, delay: reducedMotion ? 0 : 0.1 }}
              className="flex flex-wrap items-center justify-center gap-4 text-[1rem] font-semibold text-[#3A3A3A]"
            >
              <button
                type="button"
                disabled={downloadingPng}
                onClick={handleSaveReceiptPng}
                className="cursor-pointer rounded px-2 py-1 underline-offset-4 transition-colors hover:text-[#111111] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C36E3F] focus-visible:ring-offset-2 disabled:opacity-60"
              >
                {downloadingPng ? '저장 중…' : '영수증 저장 (PNG)'}
              </button>
              <span className="select-none text-[#AAAAAA]" aria-hidden="true">
                ·
              </span>
              <button
                type="button"
                onClick={() => {
                  playDialClick(soundEnabled);
                  replayStory();
                }}
                className="cursor-pointer rounded px-2 py-1 underline-offset-4 transition-colors hover:text-[#111111] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C36E3F] focus-visible:ring-offset-2"
              >
                처음부터 다시 ↺
              </button>
              <span className="select-none text-[#AAAAAA]" aria-hidden="true">
                ·
              </span>
              <button
                type="button"
                onClick={() => {
                  playDialClick(soundEnabled);
                  setRefsModalOpen(true);
                }}
                className="cursor-pointer rounded px-2 py-1 underline-offset-4 transition-colors hover:text-[#111111] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C36E3F] focus-visible:ring-offset-2"
              >
                참고문헌
              </button>
            </motion.div>
          </div>
        </div>
      )}

      {/* Clean References Modal (full reference list, closable with ✕ or Esc) */}
      <EndingReferencesModal
        open={refsModalOpen}
        onClose={() => {
          playDialClick(soundEnabled);
          setRefsModalOpen(false);
        }}
      />
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
 * MAIN SIDE B VISUAL DISPATCHER
 * ────────────────────────────────────────────────────────────────────────── */
export function SideBVisuals({ visual }: { visual: BeatVisualType }) {
  switch (visual) {
    case 'flip-to-b':
      return <SideBCoverWindowContent />;
    case 'b1-console':
      return <FitCheckerInteractive />;
    case 'b2-dial':
      return <TangibleDialDemo />;
    case 'b2-polaroid-wait':
      return <MeaningfulProcessDemo />;
    case 'b2-grain-slider':
      return <PaletteLabDemo />;
    case 'b3-phone-demo':
      return <RetroOnOffDemo />;
    case 'b3-breakers':
      return <UxSafetyThrottleDemo />;
    case 'b4-receipt':
    default:
      return <Track4MergedEnding />;
  }
}
