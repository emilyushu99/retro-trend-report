import React, { useState, useEffect, useRef, useCallback } from 'react';
import { AnimatePresence, motion, useMotionValue, useTransform } from 'motion/react';
import { NOSTALGIA_ANEMOIA_CONTENT } from '../content';
import {
  A2_CASE_THUMBNAILS,
  BeatVisualType,
  CaseDrawerDetail,
  getReferenceById,
} from '../storyBeats';
import { useRetro } from '../context/RetroContext';
import { RetroObjectIllustration } from './RetroObjectIllustrations';
import { DEFAULT_PHOTOS, handleImgFallback } from '../utils/defaultPhotos';
import { playDialClick, playSnap, playShutter, playPageFlip } from '../utils/sound';

const SUPERSCRIPT_DIGITS: Record<string, string> = {
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
};

function toSup(n: number): string {
  return String(n)
    .split('')
    .map((d) => SUPERSCRIPT_DIGITS[d] ?? d)
    .join('');
}

const OVERFLOW_NOTIFS = [
  { app: '피드', text: '새 숏폼 24개가 지금 재생 대기 중', time: '방금' },
  { app: '알림', text: '읽지 않은 메시지 99+건이 쌓였어요', time: '1분' },
  { app: 'AI 보정', text: '사진 14장이 자동으로 완벽 보정됨', time: '2분' },
  { app: '추천', text: '지금 모두가 보는 트렌드 놓치지 마세요', time: '3분' },
  { app: '알림', text: '친구 12명이 방금 스토리를 올렸어요', time: '4분' },
  { app: '피드', text: '알고리즘이 다음 영상을 바로 재생합니다', time: '5분' },
  { app: '쇼핑', text: '방금 본 상품, 10분 뒤 마감됩니다', time: '7분' },
  { app: '알림', text: '오늘 스크린 타임이 지난주보다 +42%', time: '9분' },
];

const LIVE_TRENDS = [
  {
    key: '사회',
    score: 88,
    fact: '10대 43.0% 스마트폰 과의존 · 초연결 피로에 대한 반작용',
  },
  {
    key: '기술',
    score: 96,
    fact: '무결점 AI 이미지 범람으로 거친 질감이 진정성의 증표가 됨',
  },
  {
    key: '경제',
    score: 76,
    fact: '경기 불확실성 시대, 검증된 과거 자산에서 정서적 안정을 찾음',
  },
  {
    key: '환경',
    score: 72,
    fact: '패스트패션 반발과 빈티지·리세일 순환 소비 대중화',
  },
  {
    key: '정책',
    score: 64,
    fact: '2026.03 수업 중 스마트폰 금지 · 청소년 디지털 보호 확산',
  },
  {
    key: '문화',
    score: 92,
    fact: 'Z세대의 Anemoia와 나만의 취향을 드러내는 자기표현 문화',
  },
];

/* ──────────────────────────────────────────────────────────────────────────
 * Stylized CSS/SVG Artwork for the 6 A2 Social Posts
 * Loads replaceable /cases/case1.jpg … case6.jpg on top when user drops files
 * ────────────────────────────────────────────────────────────────────────── */
function CasePostVisual({ post }: { post: CaseDrawerDetail }) {
  const renderFallbackArt = () => {
    switch (post.id) {
      case 'case-01':
        // #2026isthenew2016 — blurry pink-filter selfie in a 4:3 frame
        return (
          <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden bg-gradient-to-br from-[#F7C6D0] via-[#F2A7B8] to-[#D97C94]">
            <div className="h-24 w-24 rounded-full bg-[#FFF0F3]/80 blur-[6px]" />
            <div className="absolute -bottom-8 h-32 w-44 rounded-t-full bg-[#6B3A4A]/45 blur-[5px]" />
            <div className="retro-grain-layer absolute inset-0 opacity-55" />
            <span className="absolute top-3 left-3 border border-[#FFFFFF]/70 bg-[#111111]/35 px-2 py-0.5 font-pixel text-[0.75rem] text-[#FFFFFF]">
              4:3 · 2016 FILTER
            </span>
          </div>
        );
      case 'case-02':
        // 불완전한 새 카메라 — film-look snapshot with warm orange light leak
        return (
          <div className="relative flex aspect-[4/3] w-full items-end justify-between overflow-hidden bg-gradient-to-tr from-[#2A2624] via-[#4D433B] to-[#C36E3F]">
            <div className="pointer-events-none absolute -top-10 -right-8 h-48 w-36 rotate-12 bg-gradient-to-b from-[#FFB36B]/85 via-[#C36E3F]/55 to-transparent blur-xl" />
            <svg viewBox="0 0 320 200" className="h-full w-full opacity-65" aria-hidden="true">
              <circle cx="96" cy="84" r="34" fill="#F2E2CE" opacity="0.55" />
              <path d="M0 155 Q110 115 210 142 T320 128 L320 200 L0 200 Z" fill="#181513" />
            </svg>
            <div className="retro-grain-layer absolute inset-0 opacity-60" />
            <span className="absolute right-3 bottom-3 font-pixel text-[0.75rem] text-[#FFB87A]">
              &apos;26 08 14
            </span>
          </div>
        );
      case 'case-03':
        // 10년 된 아이폰 — soft, low-res, warm flare
        return (
          <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden bg-gradient-to-b from-[#DCE5EE] via-[#E8DCCB] to-[#C9AE93]">
            <div className="h-28 w-28 rounded-full bg-[#FFF7E2] opacity-80 blur-2xl" />
            <div className="absolute inset-x-0 bottom-0 h-16 bg-[#3E352E]/50 blur-[2px]" />
            <div className="retro-grain-layer absolute inset-0 opacity-45" />
            <span className="absolute bottom-3 left-3 bg-[#111111]/60 px-2 py-0.5 font-pixel text-[0.75rem] text-[#FFFFFF]">
              LOW-RES · WARM FLARE
            </span>
          </div>
        );
      case 'case-04':
        // KiiiKiii Y2K 감성 — hand-drawn doodles, pixel stickers, kitsch
        return (
          <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden bg-[#FFF6EA]">
            <svg viewBox="0 0 320 240" className="h-full w-full" aria-hidden="true">
              <path
                d="M28 60 Q92 18 156 58 T292 52"
                fill="none"
                stroke="#C36E3F"
                strokeWidth="4"
                strokeDasharray="6 6"
              />
              <path
                d="M42 186 C100 150, 210 210, 286 168"
                fill="none"
                stroke="#111111"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              <polygon
                points="82,82 91,106 116,106 96,120 103,144 82,130 61,144 68,120 48,106 73,106"
                fill="#C36E3F"
                stroke="#111111"
                strokeWidth="2.5"
              />
              <rect
                x="152"
                y="84"
                width="112"
                height="62"
                rx="10"
                fill="#FFFFFF"
                stroke="#111111"
                strokeWidth="3"
              />
              <text x="168" y="122" fill="#111111" fontSize="20" fontWeight="700">
                ★ Y2K ★
              </text>
            </svg>
            <span className="absolute top-3 right-3 border-2 border-[#111111] bg-[#C36E3F] px-2 py-0.5 font-pixel text-[0.75rem] text-[#FFFFFF]">
              PIXEL STICKER
            </span>
          </div>
        );
      case 'case-05':
        // 동묘 빈티지 OOTD — stylized thrifted archive hanger composition
        return (
          <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden bg-[#ECE6DC]">
            <svg viewBox="0 0 320 240" className="h-full w-full" aria-hidden="true">
              <line x1="24" y1="36" x2="296" y2="36" stroke="#111111" strokeWidth="4" />
              <path d="M160 36 L160 56 L108 86 L212 86 L160 56" fill="none" stroke="#111111" strokeWidth="3" />
              <path
                d="M108 86 L78 134 L106 148 L116 122 L116 206 L204 206 L204 122 L214 148 L242 134 L212 86 Z"
                fill="#C36E3F"
                stroke="#111111"
                strokeWidth="3"
              />
              <rect x="136" y="102" width="48" height="22" fill="#FAF8F4" stroke="#111111" strokeWidth="2" />
            </svg>
            <div className="retro-grain-layer absolute inset-0 opacity-35" />
            <span className="absolute bottom-3 left-3 border border-[#111111] bg-[#FFFFFF] px-2 py-0.5 text-[0.8125rem] font-bold text-[#111111]">
              ARCHIVE · 1 OF 1
            </span>
          </div>
        );
      default:
        // Frutiger Aero -> Liquid Glass — glossy glass UI screenshot
        return (
          <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden bg-gradient-to-br from-[#DDF0F9] via-[#EEF7FC] to-[#C8DFEC]">
            <div className="absolute -top-6 -left-6 h-32 w-32 rounded-full bg-[#FFFFFF]/80 blur-xl" />
            <div className="absolute -right-4 -bottom-8 h-36 w-36 rounded-full bg-[#C36E3F]/30 blur-xl" />
            <div className="relative flex w-[78%] flex-col gap-2.5 rounded-2xl border border-[#FFFFFF]/90 bg-[#FFFFFF]/45 p-4 shadow-[0_12px_28px_rgba(17,17,17,0.12),inset_0_2px_0_rgba(255,255,255,0.9)] backdrop-blur-md">
              <div className="h-3 w-1/2 rounded-full bg-[#111111]/75" />
              <div className="flex gap-2">
                <span className="flex-1 rounded-xl border border-[#FFFFFF] bg-gradient-to-b from-[#FFFFFF]/90 to-[#DCECF5]/70 py-2 text-center text-[0.8125rem] font-bold text-[#111111] shadow-sm">
                  Glass UI
                </span>
                <span className="flex-1 rounded-xl border border-[#FFFFFF] bg-gradient-to-b from-[#E08A5A] to-[#C36E3F] py-2 text-center text-[0.8125rem] font-bold text-[#FFFFFF] shadow-sm">
                  Tactile
                </span>
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="relative w-full overflow-hidden border border-[#111111]/12 bg-[#FAF8F4]">
      {renderFallbackArt()}
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
 * A3 Sorting Game ("레트로 분류함") Items — 8 Colorful 32×32 Pixel-Art Sprites
 * ────────────────────────────────────────────────────────────────────────── */
const CONVEYOR_ITEMS = [
  { id: 'lp', label: 'LP 레코드', eraHint: '1970s–80s' },
  { id: 'cassette', label: '카세트테이프', eraHint: '1980s–90s' },
  { id: 'folderphone', label: '폴더폰', eraHint: '2000s' },
  { id: 'camera', label: '필름 카메라', eraHint: '1980s–90s' },
  { id: 'handheld', label: '휴대용 게임기', eraHint: '1990s' },
  { id: 'cdplayer', label: 'CD 플레이어', eraHint: '1990s–2000s' },
  { id: 'polaroid', label: '폴라로이드 사진', eraHint: '1970s–90s' },
  { id: 'crt', label: 'CRT TV', eraHint: '1980s–90s' },
] as const;

/* ──────────────────────────────────────────────────────────────────────────
 * Draggable 160px Pixel Sprite on Conveyor Belt
 * Drag left onto Photo Album (Nostalgia) or right onto Sticker Book (Anemoia)
 * ────────────────────────────────────────────────────────────────────────── */
function ConveyorRetroItem({
  id,
  label,
  eraHint,
  onDropBox,
}: {
  id: string;
  label: string;
  eraHint: string;
  onDropBox: (dir: 'nostalgia' | 'anemoia') => void;
}) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotate = useTransform(x, [-150, 0, 150], [-14, 0, 14]);
  const leftOpacity = useTransform(x, [-90, -18], [1, 0]);
  const rightOpacity = useTransform(x, [18, 90], [0, 1]);

  return (
    <motion.div
      drag
      dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
      dragElastic={0.9}
      style={{ x, y, rotate }}
      onDragEnd={(_, info) => {
        if (info.offset.x < -54) {
          onDropBox('nostalgia');
        } else if (info.offset.x > 54) {
          onDropBox('anemoia');
        }
      }}
      initial={{ x: 140, opacity: 0, scale: 0.9 }}
      animate={{ x: 0, opacity: 1, scale: 1 }}
      exit={{ scale: 0.45, y: 80, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 320, damping: 24 }}
      className="relative z-20 flex cursor-grab flex-col items-center active:cursor-grabbing"
    >
      {/* Dynamic Drop Hint Badges */}
      <motion.span
        style={{ opacity: leftOpacity }}
        className="pointer-events-none absolute -top-2 left-0 rounded-full border-2 border-[#C36E3F] bg-[#FFFFFF] px-2.5 py-0.5 text-[0.875rem] font-bold text-[#C36E3F]"
      >
        📒 기억나요
      </motion.span>
      <motion.span
        style={{ opacity: rightOpacity }}
        className="pointer-events-none absolute -top-2 right-0 rounded-full border-2 border-[#111111] bg-[#FFFFFF] px-2.5 py-0.5 text-[0.875rem] font-bold text-[#111111]"
      >
        ✨ 처음 봐요
      </motion.span>

      {/* Big 160px Colorful 32×32 Pixel Sprite with Soft Shadow & Slow Bob */}
      <div className="animate-slow-bob drop-shadow-[0_12px_14px_rgba(17,17,17,0.18)]">
        <RetroObjectIllustration id={id} className="h-[160px] w-[160px]" />
      </div>

      <p className="mt-1 text-[1rem] font-bold text-[#C36E3F]">{eraHint}</p>
      <p className="text-[1.25rem] font-bold text-[#111111]">{label}</p>
    </motion.div>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
 * MAIN SIDE A + TURN SIMULATED SMARTPHONE (~76–80% viewport height)
 * ────────────────────────────────────────────────────────────────────────── */
interface SideAPhoneProps {
  visual: BeatVisualType;
}

export function SideAPhone({ visual }: SideAPhoneProps) {
  const {
    soundEnabled,
    reducedMotion,
    nostalgiaResult,
    setNostalgiaResult,
    goToBeat,
  } = useRetro();

  // A1: notification swipe-away & Pointer-Event progressive rub + press-and-hold (+10%/s)
  const [notifsCleared, setNotifsCleared] = useState(false);
  const [userPhotoUrl, setUserPhotoUrl] = useState<string | null>(null);
  const [retroAmount, setRetroAmount] = useState<number>(0); // 0..100 starts clean & sharp
  const savedRetroRef = useRef<number>(85);
  const [isPressed, setIsPressed] = useState<boolean>(false);
  const lastRubPointRef = useRef<{ x: number; y: number } | null>(null);
  const [leakOrigin, setLeakOrigin] = useState<{ x: number; y: number }>({ x: 82, y: 18 });
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // A2: progressive retro scroll ratio (0 = flat -> 1 = glossy retro) + in-phone bottom sheet
  const feedRef = useRef<HTMLDivElement | null>(null);
  const [scrollRetro, setScrollRetro] = useState(0);
  const [sheetPost, setSheetPost] = useState<CaseDrawerDetail | null>(null);
  const [sheetRefId, setSheetRefId] = useState<number | null>(null);

  // A3: swipe card stack + Polaroid develop + Landscape Timeline birth year
  const [cardIdx, setCardIdx] = useState(0);
  const [nCount, setNCount] = useState(0);
  const [aCount, setACount] = useState(0);
  const [devPct, setDevPct] = useState(reducedMotion ? 100 : 12);
  const [birthYear, setBirthYear] = useState<number>(2003);
  const timelineTrackRef = useRef<HTMLDivElement | null>(null);
  const [draggingBirth, setDraggingBirth] = useState<boolean>(false);

  // A4: live trend tap + opened tracker (starts unselected so no row is highlighted at 0/6)
  const [activeTrendKey, setActiveTrendKey] = useState<string | null>(null);
  const [openedTrends, setOpenedTrends] = useState<string[]>([]);
  const [hasTappedTrend, setHasTappedTrend] = useState<boolean>(false);

  // TURN: phone battery 1% -> screen black -> slide out
  const [turnPhase, setTurnPhase] = useState<'low' | 'black' | 'out'>('low');

  // Press-and-hold raises FILM value by +10%/s (+1% every 100ms)
  useEffect(() => {
    if (!isPressed) return;
    const id = window.setInterval(() => {
      setRetroAmount((prev) => {
        const next = Math.min(100, prev + 1);
        if (next > 0) savedRetroRef.current = next;
        return next;
      });
    }, 100);
    return () => window.clearInterval(id);
  }, [isPressed]);

  // Cleanup local object URL when unmounting or replacing photo
  useEffect(() => {
    return () => {
      if (userPhotoUrl) {
        URL.revokeObjectURL(userPhotoUrl);
      }
    };
  }, [userPhotoUrl]);

  // Reset per-beat local states
  useEffect(() => {
    setSheetPost(null);
    setSheetRefId(null);
    if (visual === 'a1-notifications' || visual === 'a1-big-number') {
      setNotifsCleared(false);
    }
    if (visual === 'a2-cases-intro') {
      setScrollRetro(0);
    }
    if (visual === 'a2-cases-explore') {
      setScrollRetro((r) => Math.max(r, 0.55));
    }
    if (visual === 'a4-bars-grow' && openedTrends.length === 0) {
      setActiveTrendKey(null);
    }
  }, [visual, openedTrends.length]);

  // A3 Polaroid auto-develop
  useEffect(() => {
    if (visual !== 'a3-polaroid') return;
    if (reducedMotion) {
      setDevPct(100);
      return;
    }
    setDevPct(12);
    playShutter(soundEnabled);
    const id = window.setInterval(() => {
      setDevPct((p) => {
        if (p >= 100) {
          window.clearInterval(id);
          return 100;
        }
        return Math.min(100, p + 12);
      });
    }, 160);
    return () => window.clearInterval(id);
  }, [visual, reducedMotion, soundEnabled]);

  // THE TURN (Beat 13): 1% battery -> screen black -> slide away
  useEffect(() => {
    if (visual !== 'flip-end-a') {
      setTurnPhase('low');
      return;
    }
    if (reducedMotion) {
      setTurnPhase('black');
      return;
    }
    setTurnPhase('low');
    const t1 = window.setTimeout(() => setTurnPhase('black'), 650);
    const t2 = window.setTimeout(() => setTurnPhase('out'), 1450);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [visual, reducedMotion]);

  const sortObjects = CONVEYOR_ITEMS;

  const handleSortIntoBox = useCallback(
    (dir: 'nostalgia' | 'anemoia') => {
      playSnap(soundEnabled);
      const nextN = nCount + (dir === 'nostalgia' ? 1 : 0);
      const nextA = aCount + (dir === 'anemoia' ? 1 : 0);
      const nextIdx = cardIdx + 1;
      setNCount(nextN);
      setACount(nextA);
      setCardIdx(nextIdx);

      const total = nextN + nextA;
      const nPct = Math.round((nextN / total) * 100);
      const typeLabel =
        nextN > nextA
          ? `Nostalgia ${nextN} · Anemoia ${nextA} (안식처형)`
          : nextA > nextN
            ? `Nostalgia ${nextN} · Anemoia ${nextA} (팝컬처형)`
            : `Nostalgia ${nextN} · Anemoia ${nextA} (균형형)`;

      setNostalgiaResult({
        nostalgiaCount: nextN,
        anemoiaCount: nextA,
        nostalgiaPct: nPct,
        anemoiaPct: 100 - nPct,
        sortedCount: total,
        typeLabel,
      });

      if (nextIdx >= sortObjects.length) {
        playPageFlip(soundEnabled);
      }
    },
    [nCount, aCount, cardIdx, sortObjects.length, soundEnabled, setNostalgiaResult]
  );

  // Progressive retro styling for A2 feed (0..1)
  const isA2 = visual === 'a2-cases-intro' || visual === 'a2-cases-explore';
  const isA4Trend = visual === 'a4-bars-grow' || visual === 'a4-bars-explore';
  const isLandscapeTimeline = visual === 'a3-compare' || visual === 'a3-design-split';
  const retroStage = isA2 ? scrollRetro : 0;
  const usePixelFont = retroStage > 0.52;
  const useGlossyAero = retroStage > 0.74;
  const batteryText = visual === 'flip-end-a' ? '1%' : isA2 ? '48%' : '82%';

  const updateBirthYearFromClientX = useCallback(
    (clientX: number) => {
      const track = timelineTrackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      if (rect.width <= 0) return;
      const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      const nextYear = Math.max(1970, Math.min(2024, Math.round(1970 + ratio * (2026 - 1970))));
      setBirthYear((prev) => {
        if (prev !== nextYear) {
          playDialClick(soundEnabled);
        }
        return nextYear;
      });
      const eraYears = [1975, 1984, 1991, 1996, 2002, 2006, 2010];
      const nCnt = eraYears.filter((y) => y >= nextYear).length;
      const aCnt = eraYears.length - nCnt;
      const nPct = Math.round((nCnt / eraYears.length) * 100);
      setNostalgiaResult({
        nostalgiaCount: nCnt,
        anemoiaCount: aCnt,
        nostalgiaPct: nPct,
        anemoiaPct: 100 - nPct,
        sortedCount: eraYears.length,
        typeLabel: `Nostalgia ${nCnt} · Anemoia ${aCnt}`,
      });
    },
    [soundEnabled, setNostalgiaResult]
  );

  const activeSheetRef = sheetRefId !== null ? getReferenceById(sheetRefId) : undefined;

  return (
    <div className="flex flex-col items-center">
    <motion.div
      onClick={(e) => e.stopPropagation()}
      initial={false}
      animate={
        visual === 'flip-end-a' && turnPhase === 'out'
          ? { x: -560, opacity: 0, rotate: -10 }
          : { x: 0, opacity: 1, rotate: 0 }
      }
      transition={{ duration: reducedMotion ? 0.15 : 0.35, ease: [0.22, 1, 0.36, 1] }}
      className={`relative flex shrink-0 overflow-hidden rounded-[38px] border-[6px] border-[#111111] bg-[#FFFFFF] shadow-[0_24px_60px_rgba(17,17,17,0.14)] ${
        isLandscapeTimeline
          ? 'aspect-[19.5/9] h-[min(58vh,calc(88vw*9/19.5),520px)] w-[min(88vw,calc(58vh*19.5/9),1126px)] flex-col'
          : isA4Trend || visual === 'a4-limits-fade'
            ? 'h-[min(78vh,calc(100vh-195px))] min-h-[500px] w-[min(92vw,486px)] flex-col'
            : 'h-[min(76vh,calc(100vh-164px))] min-h-[500px] w-[min(92vw,420px)] flex-col'
      }`}
    >
      {/* Phone Status Bar + Camera Island (Landscape: left short-edge vertical pill + normal horizontal top status row) */}
      {isLandscapeTimeline ? (
        <>
          {/* Centered Vertical Camera Island Pill on LEFT short edge */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-2.5 z-30 h-20 w-3 -translate-y-1/2 rounded-full bg-[#111111]"
          />
          {/* Normal Horizontal Top Status Row inside screen: 9:41 left, 82% right */}
          <div className="relative z-20 flex shrink-0 items-center justify-between px-8 pt-2.5 pb-1 text-[0.875rem] font-bold text-[#111111]">
            <span className="tabular-nums">9:41</span>
            <span className="tabular-nums">{batteryText}</span>
          </div>
        </>
      ) : (
        <div
          className={`relative z-20 flex shrink-0 items-center justify-between border-b px-5 pt-3 pb-2.5 text-[1rem] font-bold transition-colors ${
            visual === 'flip-end-a'
              ? 'border-[#FFFFFF]/10 bg-[#111111] text-[#C36E3F]'
              : useGlossyAero
                ? 'border-[#FFFFFF]/80 bg-gradient-to-b from-[#FFFFFF] via-[#E5F2FA] to-[#CBE2F0] text-[#111111]'
                : retroStage > 0.3
                  ? 'border-[#111111]/15 bg-[#F5EFE6] text-[#2B241E]'
                  : 'border-[#111111]/10 bg-[#FFFFFF] text-[#111111]'
          } ${usePixelFont ? 'font-pixel' : ''}`}
        >
          <span>9:41</span>
          <span className="h-3.5 w-20 rounded-full bg-[#111111]" aria-hidden="true" />
          <span className={visual === 'flip-end-a' ? 'text-[#C36E3F]' : ''}>{batteryText}</span>
        </div>
      )}

      {/* Subtle Progressive Film Grain Layer during A2 Scroll */}
      {retroStage > 0.16 && (
        <div
          aria-hidden="true"
          style={{ opacity: Math.min(0.45, retroStage * 0.45) }}
          className="retro-grain-layer pointer-events-none absolute inset-0 z-10"
        />
      )}

      {/* ─── SCREEN BODY ─── */}
      <div
        className={`relative flex flex-1 flex-col overflow-hidden transition-colors duration-300 ${
          visual === 'flip-end-a'
            ? 'bg-[#111111] text-[#FFFFFF]'
            : retroStage > 0.32
              ? 'bg-[#FAF4EA] text-[#111111]'
              : 'bg-[#FFFFFF] text-[#111111]'
        }`}
      >
        {/* ════════ A1 Beats 1–2: Overflowing Notifications + 43.0% Stamp ════════ */}
        {(visual === 'a1-notifications' || visual === 'a1-big-number') && (
          <div className="relative flex h-full flex-col justify-between p-4">
            <div className="panel-scroll relative flex-1 space-y-2.5 overflow-y-auto pr-0.5">
              {!notifsCleared ? (
                OVERFLOW_NOTIFS.map((n, idx) => (
                  <motion.div
                    key={idx}
                    initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: -18, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ delay: reducedMotion ? 0 : idx * 0.09, duration: 0.24 }}
                    className={`rounded-xl border px-3.5 py-2.5 text-left ${
                      idx < 2
                        ? 'border-[#C36E3F] bg-[#FFFFFF]'
                        : 'border-[#111111]/15 bg-[#FAF8F4]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[1rem] font-bold">
                      <span className={idx < 2 ? 'text-[#C36E3F]' : 'text-[#111111]'}>
                        {n.app}
                      </span>
                      <span className="text-[#555555]">{n.time}</span>
                    </div>
                    <p className="mt-0.5 text-[1rem] leading-snug text-[#111111]">{n.text}</p>
                  </motion.div>
                ))
              ) : (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <p className="text-[1.25rem] font-bold text-[#111111]">알림을 모두 지웠습니다</p>
                  <button
                    type="button"
                    onClick={() => goToBeat(2)}
                    className="mt-4 border-2 border-[#111111] bg-[#C36E3F] px-5 py-2 text-[1.0625rem] font-bold text-[#FFFFFF]"
                  >
                    피드 열기 →
                  </button>
                </div>
              )}
            </div>

            {/* Big "43.0%" Stamp landing directly on top of the overflowing phone */}
            {visual === 'a1-big-number' && !notifsCleared && (
              <motion.div
                initial={reducedMotion ? { opacity: 1 } : { scale: 1.5, opacity: 0, rotate: -10 }}
                animate={{ scale: 1, opacity: 1, rotate: -4 }}
                transition={{ type: 'spring', stiffness: 360, damping: 22 }}
                className="pointer-events-none absolute inset-x-4 top-1/2 z-30 -translate-y-1/2 border-4 border-[#C36E3F] bg-[#FFFFFF]/96 px-4 py-5 text-center shadow-[0_18px_38px_rgba(0,0,0,0.18)]"
              >
                <p className="text-[5.25rem] font-bold leading-none tracking-[-0.04em] text-[#C36E3F] tabular-nums">
                  43.0%
                </p>
                <p className="mt-2 text-[1.25rem] font-bold text-[#111111]">
                  청소년 스마트폰 과의존 위험군
                </p>
              </motion.div>
            )}

            {/* Swipe-all-away action */}
            {!notifsCleared && (
              <button
                type="button"
                onClick={() => {
                  playPageFlip(soundEnabled);
                  setNotifsCleared(true);
                  window.setTimeout(() => goToBeat(2), 260);
                }}
                className="relative z-30 mt-3 w-full border-2 border-[#111111] bg-[#111111] py-2.5 text-[1rem] font-bold text-[#FFFFFF] transition-colors hover:border-[#C36E3F] hover:bg-[#C36E3F]"
              >
                알림 모두 밀어내기 →
              </button>
            )}
          </div>
        )}

        {/* ════════ A1 Beat 3: AI "Perfect" Photo Post -> Pointer-Capture Rub (+0.4%/10px) & Hold (+10%/s) ════════ */}
        {visual === 'a1-grain-reveal' && (
          <div className="flex h-full flex-col p-4 text-left">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="truncate text-[1rem] font-bold text-[#111111]">
                @perfect_ai_feed
              </span>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                aria-label="내 사진 선택"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  playShutter(soundEnabled);
                  const url = URL.createObjectURL(file);
                  setUserPhotoUrl((prev) => {
                    if (prev) URL.revokeObjectURL(prev);
                    return url;
                  });
                  setRetroAmount(0);
                  savedRetroRef.current = 85;
                }}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="shrink-0 rounded-full border border-[#111111] bg-[#FFFFFF] px-3 py-1 text-[0.9375rem] font-bold text-[#111111] transition-colors hover:border-[#C36E3F] hover:bg-[#C36E3F] hover:text-[#FFFFFF]"
              >
                📷 내 사진 넣기
              </button>
            </div>

            {/* Interactive Pointer-Capture Rub & Hold Photo Frame (mouse + touch) */}
            <div
              style={{ touchAction: 'none' }}
              onPointerDown={(e) => {
                e.stopPropagation();
                e.currentTarget.setPointerCapture(e.pointerId);
                const rect = e.currentTarget.getBoundingClientRect();
                const lx = e.clientX - rect.left;
                const ly = e.clientY - rect.top;
                lastRubPointRef.current = { x: lx, y: ly };
                setLeakOrigin({
                  x: Math.max(0, Math.min(100, (lx / Math.max(1, rect.width)) * 100)),
                  y: Math.max(0, Math.min(100, (ly / Math.max(1, rect.height)) * 100)),
                });
                setIsPressed(true);
                playDialClick(soundEnabled);
              }}
              onPointerMove={(e) => {
                if (!isPressed) return;
                const rect = e.currentTarget.getBoundingClientRect();
                const lx = e.clientX - rect.left;
                const ly = e.clientY - rect.top;
                setLeakOrigin({
                  x: Math.max(0, Math.min(100, (lx / Math.max(1, rect.width)) * 100)),
                  y: Math.max(0, Math.min(100, (ly / Math.max(1, rect.height)) * 100)),
                });
                if (lastRubPointRef.current) {
                  const dist = Math.hypot(
                    lx - lastRubPointRef.current.x,
                    ly - lastRubPointRef.current.y
                  );
                  if (dist > 0) {
                    const add = (dist / 10) * 0.4;
                    setRetroAmount((prev) => {
                      const next = Math.min(100, prev + add);
                      if (next > 0) savedRetroRef.current = next;
                      return next;
                    });
                  }
                }
                lastRubPointRef.current = { x: lx, y: ly };
              }}
              onPointerUp={(e) => {
                if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                  e.currentTarget.releasePointerCapture(e.pointerId);
                }
                setIsPressed(false);
                lastRubPointRef.current = null;
              }}
              onPointerCancel={(e) => {
                if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                  e.currentTarget.releasePointerCapture(e.pointerId);
                }
                setIsPressed(false);
                lastRubPointRef.current = null;
              }}
              className="relative flex-1 cursor-grab touch-none select-none overflow-hidden border-2 border-[#111111] bg-[#E8EEF2] active:cursor-grabbing"
            >
              {/* Default Local SVG Photo or User Photo — starts crisp & sharp at FILM 0% */}
              <div
                style={{
                  filter: `saturate(${(1 - (retroAmount / 100) * 0.3).toFixed(3)}) contrast(${(1 - (retroAmount / 100) * 0.1).toFixed(3)}) sepia(${((retroAmount / 100) * 0.38).toFixed(3)}) brightness(${(1 + (retroAmount / 100) * 0.03).toFixed(3)}) blur(${((retroAmount / 100) * 0.9).toFixed(2)}px)`,
                }}
                className="pointer-events-none h-full w-full"
              >
                <img
                  src={userPhotoUrl ?? DEFAULT_PHOTOS.mountain}
                  alt="필름 질감 체험 사진"
                  onError={(ev) => handleImgFallback(ev, DEFAULT_PHOTOS.mountain)}
                  draggable={false}
                  className="h-full w-full object-cover"
                />
              </div>

              {/* Warm amber-tint wash scaling with FILM % */}
              <div
                aria-hidden="true"
                style={{ opacity: (retroAmount / 100) * 0.24 }}
                className="pointer-events-none absolute inset-0 bg-[#E69A58] mix-blend-multiply"
              />

              {/* Warm Orange Light Leak Sweeping From Pointer Origin */}
              <div
                aria-hidden="true"
                style={{
                  opacity: (retroAmount / 100) * 0.78,
                  background: `radial-gradient(circle at ${leakOrigin.x}% ${leakOrigin.y}%, rgba(255,152,67,0.88) 0%, rgba(195,110,63,0.44) 36%, rgba(195,110,63,0) 74%)`,
                }}
                className="pointer-events-none absolute inset-0 mix-blend-screen"
              />

              {/* Film Grain Overlay scaling with FILM % */}
              <div
                aria-hidden="true"
                style={{ opacity: (retroAmount / 100) * 0.72 }}
                className="retro-grain-layer pointer-events-none absolute inset-0"
              />

              {/* Top-left Live FILM % Label (Pixel Font for English/Number) */}
              <span className="pointer-events-none absolute top-2.5 left-2.5 bg-[#FFFFFF]/92 px-2.5 py-0.5 font-pixel text-[0.875rem] font-bold text-[#111111] tabular-nums">
                FILM {Math.round(retroAmount)}%
              </span>

              {/* Orange Digital Film Date Stamp ('26 11 25) */}
              <span
                aria-hidden="true"
                style={{
                  opacity: Math.max(0, (retroAmount - 12) / 88),
                  textShadow: '0 0 6px rgba(255, 118, 38, 0.85)',
                }}
                className="pointer-events-none absolute right-3 bottom-3 font-pixel text-[0.9375rem] tracking-widest text-[#FF8D3B]"
              >
                &apos;26 11 25
              </span>
            </div>

            {/* Bottom Controls: Exact Hint + "원본 ↔ 레트로" Compare Toggle */}
            <div className="mt-2.5 flex items-center justify-between gap-2">
              <p className="text-[0.9375rem] font-semibold leading-snug text-[#555555]">
                사진 위를 문지르거나 길게 눌러 필름 질감을 입혀 보세요
              </p>
              <button
                type="button"
                onClick={() => {
                  playDialClick(soundEnabled);
                  if (retroAmount > 0) {
                    savedRetroRef.current = retroAmount;
                    setRetroAmount(0);
                  } else {
                    setRetroAmount(Math.max(25, savedRetroRef.current || 85));
                  }
                }}
                className="shrink-0 whitespace-nowrap rounded-full border-2 border-[#111111] bg-[#FAF8F4] px-3 py-1 text-[0.9375rem] font-bold text-[#111111] transition-colors hover:border-[#C36E3F] hover:text-[#C36E3F]"
              >
                원본 ↔ 레트로
              </button>
            </div>
          </div>
        )}

        {/* ════════ A2 Beats 4–5: Scrollable 6-Post Feed (UI Progressively Turns Retro) ════════ */}
        {isA2 && (
          <div className="relative flex h-full flex-col overflow-hidden">
            {/* Feed Header showing progressive retro evolution */}
            <div
              className={`flex shrink-0 items-center justify-between border-b px-4 py-2 text-[1rem] font-bold transition-all ${
                useGlossyAero
                  ? 'border-[#FFFFFF] bg-gradient-to-b from-[#FFFFFF] to-[#D4E7F5] text-[#111111]'
                  : retroStage > 0.3
                    ? 'border-[#111111]/20 bg-[#F3EBD9] text-[#2D241C]'
                    : 'border-[#111111]/10 bg-[#FFFFFF] text-[#111111]'
              } ${usePixelFont ? 'font-pixel' : ''}`}
            >
              <span>{useGlossyAero ? 'RETRO FEED 2.0' : 'FEED'}</span>
              <span className="text-[#C36E3F]">
                {retroStage < 0.2
                  ? 'FLAT'
                  : retroStage < 0.45
                    ? 'GRAIN'
                    : retroStage < 0.72
                      ? 'PIXEL'
                      : 'GLASS'}
              </span>
            </div>

            {/* Scrollable 6 Posts inside the Phone */}
            <div
              ref={feedRef}
              onScroll={(e) => {
                const el = e.currentTarget;
                const max = Math.max(1, el.scrollHeight - el.clientHeight);
                setScrollRetro(Math.min(1, el.scrollTop / max));
              }}
              className="panel-scroll flex-1 space-y-5 overflow-y-auto p-4 pb-10"
            >
              {A2_CASE_THUMBNAILS.map((post, idx) => (
                <article
                  key={post.id}
                  onClick={() => {
                    playDialClick(soundEnabled);
                    setSheetPost(post);
                    setSheetRefId(null);
                  }}
                  className={`cursor-pointer border p-3 text-left transition-all ${
                    useGlossyAero
                      ? 'rounded-2xl border-[#FFFFFF] bg-gradient-to-b from-[#FFFFFF]/95 to-[#E4F0F8]/90 shadow-[0_8px_18px_rgba(17,17,17,0.08)]'
                      : retroStage > 0.35
                        ? 'border-[#111111]/30 bg-[#FFFDF8]'
                        : 'border-[#111111]/15 bg-[#FFFFFF]'
                  }`}
                >
                  <CasePostVisual post={post} />

                  <div className="mt-2.5 flex items-baseline justify-between gap-2">
                    <h3
                      className={`text-[1.14rem] font-bold leading-snug text-[#111111] ${
                        usePixelFont ? 'font-pixel' : ''
                      }`}
                    >
                      {post.caption}
                    </h3>
                    <span className="shrink-0 text-[1rem] font-bold text-[#C36E3F]">
                      {post.badge}
                    </span>
                  </div>

                  <div className="mt-2 flex items-center justify-between">
                    <span className="text-[1rem] text-[#555555]">0{idx + 1} / 06</span>
                    <span
                      className={`px-2.5 py-0.5 text-[1rem] font-bold ${
                        useGlossyAero
                          ? 'rounded-full border border-[#FFFFFF] bg-gradient-to-b from-[#E59264] to-[#C36E3F] text-[#FFFFFF] shadow-sm'
                          : 'text-[#C36E3F]'
                      }`}
                    >
                      근거 보기 +
                    </span>
                  </div>
                </article>
              ))}
            </div>

            {/* In-Phone Bottom Sheet for Tapped Post (max 3 points + clickable superscripts) */}
            <AnimatePresence>
              {sheetPost && (
                <motion.div
                  initial={reducedMotion ? { opacity: 0 } : { y: '100%' }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={reducedMotion ? { opacity: 0 } : { y: '100%' }}
                  transition={{ type: 'spring', stiffness: 320, damping: 32 }}
                  className="absolute inset-x-0 bottom-0 z-40 flex max-h-[76%] flex-col rounded-t-2xl border-t-2 border-[#111111] bg-[#FFFFFF] p-4 text-left shadow-[0_-14px_32px_rgba(0,0,0,0.16)]"
                >
                  <div className="flex items-start justify-between gap-2 border-b border-[#111111]/15 pb-2.5">
                    <div>
                      <p className="text-[1rem] font-bold text-[#C36E3F]">{sheetPost.badge}</p>
                      <h4 className="text-[1.1875rem] font-bold text-[#111111]">{sheetPost.caption}</h4>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSheetPost(null)}
                      aria-label="시트 닫기"
                      className="flex h-8 w-8 items-center justify-center border border-[#111111]/25 text-[1.14rem] font-bold"
                    >
                      ×
                    </button>
                  </div>

                  <div className="panel-scroll mt-3 space-y-3 overflow-y-auto pr-1">
                    {sheetPost.points.slice(0, 3).map((pt, i) => (
                      <p key={i} className="text-[1rem] leading-relaxed text-[#111111]">
                        <span className="mr-1.5 font-bold text-[#C36E3F]">0{i + 1}</span>
                        {pt.text}
                        {pt.refIds?.map((rid) => (
                          <button
                            key={rid}
                            type="button"
                            onClick={() => {
                              playDialClick(soundEnabled);
                              setSheetRefId((prev) => (prev === rid ? null : rid));
                            }}
                            className="ml-1 font-bold text-[#C36E3F] hover:underline"
                          >
                            {toSup(rid)}
                          </button>
                        ))}
                      </p>
                    ))}

                    {activeSheetRef && (
                      <div className="border border-[#111111] bg-[#FAF8F4] p-3 text-[1rem] leading-snug">
                        <strong className="mr-1 text-[#C36E3F]">[{activeSheetRef.id}]</strong>
                        {activeSheetRef.citation}
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* ════════ A3 Beat 6: "레트로 분류함" Conveyor Belt + 160px Pixel Sprites + Two Drop Boxes ════════ */}
        {visual === 'a3-sorter' && (
          <div className="flex h-full flex-col justify-between p-4">
            <div className="flex items-center justify-between text-[1rem] font-bold">
              <span className="text-[#111111]">레트로 분류함</span>
              <span className="rounded-full border border-[#C36E3F] bg-[#FAF4EC] px-2.5 py-0.5 text-[#C36E3F] tabular-nums">
                {Math.min(cardIdx + 1, sortObjects.length)} / {sortObjects.length}
              </span>
            </div>

            {cardIdx < sortObjects.length ? (
              <>
                {/* Conveyor Belt Stage with Big 160px Pixel Sprite */}
                <div className="relative my-auto flex flex-col items-center justify-center py-1">
                  <div className="grid w-full place-items-center">
                    <AnimatePresence initial={false}>
                      <div key={sortObjects[cardIdx].id} className="col-start-1 row-start-1 flex justify-center">
                        <ConveyorRetroItem
                          id={sortObjects[cardIdx].id}
                          label={sortObjects[cardIdx].label}
                          eraHint={sortObjects[cardIdx].eraHint}
                          onDropBox={handleSortIntoBox}
                        />
                      </div>
                    </AnimatePresence>
                  </div>

                  {/* Animated Conveyor Track Underneath */}
                  <div className="mt-2 h-3.5 w-full overflow-hidden rounded-full border-2 border-[#111111] bg-[#2C2A28]">
                    <div className="conveyor-belt h-full w-full" />
                  </div>
                  <p className="mt-1.5 text-[0.9375rem] font-semibold text-[#555555]">
                    물건을 아래 상자로 끌어 놓거나 상자를 눌러 보세요
                  </p>
                </div>

                {/* Two Interactive Drop Boxes: Left = Photo Album (Nostalgia), Right = Sticker Book (Anemoia) */}
                <div className="space-y-2">
                  <div className="grid grid-cols-2 gap-2.5">
                    <motion.button
                      key={`n-${nCount}`}
                      whileTap={{ scale: 0.94 }}
                      animate={{ scale: [1, 1.04, 1] }}
                      transition={{ duration: 0.2 }}
                      type="button"
                      onClick={() => handleSortIntoBox('nostalgia')}
                      className="flex flex-col items-center rounded-xl border-2 border-[#C36E3F] bg-[#FAF4EC] px-2.5 py-2.5 text-center transition-colors hover:bg-[#C36E3F] hover:text-[#FFFFFF]"
                    >
                      <span className="text-[1rem] font-bold leading-tight">
                        📒 기억나요 · 써 봤어요
                      </span>
                      <span className="mt-1 text-[1rem] font-bold opacity-85 tabular-nums">
                        앨범 {nCount}개
                      </span>
                    </motion.button>

                    <motion.button
                      key={`a-${aCount}`}
                      whileTap={{ scale: 0.94 }}
                      animate={{ scale: [1, 1.04, 1] }}
                      transition={{ duration: 0.2 }}
                      type="button"
                      onClick={() => handleSortIntoBox('anemoia')}
                      className="flex flex-col items-center rounded-xl border-2 border-[#111111] bg-[#F4F6F9] px-2.5 py-2.5 text-center transition-colors hover:bg-[#111111] hover:text-[#FFFFFF]"
                    >
                      <span className="text-[1rem] font-bold leading-tight">
                        ✨ 처음 봐요 · 끌려요
                      </span>
                      <span className="mt-1 text-[1rem] font-bold opacity-85 tabular-nums">
                        스티커북 {aCount}개
                      </span>
                    </motion.button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (!nostalgiaResult) {
                        setNostalgiaResult({
                          nostalgiaCount: 4,
                          anemoiaCount: 4,
                          nostalgiaPct: 50,
                          anemoiaPct: 50,
                          sortedCount: 0,
                          typeLabel: 'Nostalgia 4 · Anemoia 4 (균형형)',
                        });
                      }
                      goToBeat(6);
                    }}
                    className="w-full py-0.5 text-[1rem] font-semibold text-[#555555] underline underline-offset-4"
                  >
                    건너뛰기
                  </button>
                </div>
              </>
            ) : (
              /* Result Card after all 8 items sorted */
              <motion.div
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                className="my-auto flex flex-col items-center rounded-2xl border-2 border-[#111111] bg-[#FAF8F4] p-5 text-center shadow-sm"
              >
                <span className="rounded-full bg-[#C36E3F] px-3 py-0.5 text-[1rem] font-bold text-[#FFFFFF]">
                  분류 완료 · 8 / 8
                </span>
                <p className="mt-3 text-[1.25rem] font-bold text-[#111111] tabular-nums">
                  당신의 레트로 타입:
                  <br />
                  <span className="text-[#C36E3F]">
                    Nostalgia {nCount} · Anemoia {aCount}
                  </span>
                </p>
                <p className="mt-3 text-[1.14rem] font-bold leading-snug text-[#111111]">
                  {nCount >= aCount
                    ? '당신에게 레트로는 안식처입니다.'
                    : '당신에게 레트로는 신선한 팝컬처입니다.'}
                </p>
                <div className="mt-4 flex w-full gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setCardIdx(0);
                      setNCount(0);
                      setACount(0);
                    }}
                    className="flex-1 rounded-full border-2 border-[#111111] bg-[#FFFFFF] py-2 text-[1rem] font-bold text-[#111111]"
                  >
                    다시 하기
                  </button>
                  <button
                    type="button"
                    onClick={() => goToBeat(6)}
                    className="flex-1 rounded-full border-2 border-[#C36E3F] bg-[#C36E3F] py-2 text-[1rem] font-bold text-[#FFFFFF]"
                  >
                    현상 보기 →
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        )}

        {/* ════════ A3 Beat 7: Polaroid Developing Inside Phone ════════ */}
        {visual === 'a3-polaroid' && (
          <div className="flex h-full flex-col items-center justify-center p-5">
            {(() => {
              const res = nostalgiaResult ?? { nostalgiaPct: 50, anemoiaPct: 50, sortedCount: 0 };
              const reading =
                res.nostalgiaPct > 60
                  ? NOSTALGIA_ANEMOIA_CONTENT.polaroidReadings.mostlyNostalgia
                  : res.anemoiaPct > 60
                    ? NOSTALGIA_ANEMOIA_CONTENT.polaroidReadings.mostlyAnemoia
                    : NOSTALGIA_ANEMOIA_CONTENT.polaroidReadings.balanced;
              const blurPx = ((100 - devPct) / 100) * 10;

              return (
                <div className="w-full border-2 border-[#111111] bg-[#FFFFFF] p-4 pb-5 shadow-[0_12px_28px_rgba(0,0,0,0.1)]">
                  <div
                    style={{ filter: `blur(${blurPx}px)` }}
                    className="flex h-[210px] flex-col items-center justify-center bg-[#181716] p-4 text-center text-[#FFFFFF] transition-all"
                  >
                    <p className="font-pixel text-[0.875rem] text-[#C36E3F]">MY RETRO RATIO</p>
                    <div className="mt-4 flex w-full items-baseline justify-around">
                      <div>
                        <p className="text-[1rem] text-[#FFFFFF]/80">Nostalgia</p>
                        <p className="text-[2.75rem] font-bold tabular-nums">{res.nostalgiaPct}%</p>
                      </div>
                      <div>
                        <p className="text-[1rem] text-[#C36E3F]">Anemoia</p>
                        <p className="text-[2.75rem] font-bold text-[#C36E3F] tabular-nums">
                          {res.anemoiaPct}%
                        </p>
                      </div>
                    </div>
                  </div>
                  <p className="mt-4 text-[1.0625rem] font-bold leading-snug text-[#111111]">{reading}</p>
                  {devPct < 100 && (
                    <button
                      type="button"
                      onClick={() => setDevPct(100)}
                      className="mt-2 text-[1rem] font-bold text-[#C36E3F] underline"
                    >
                      현상 건너뛰기
                    </button>
                  )}
                </div>
              );
            })()}
          </div>
        )}

        {/* ════════ A3 Beats 8–9 (Revision 23): Balanced Landscape Timeline — ANEMOIA vs NOSTALGIA ════════ */}
        {(visual === 'a3-compare' || visual === 'a3-design-split') && (() => {
          const TIMELINE_MIN = 1970;
          const TIMELINE_MAX = 2026;
          const TIMELINE_SPAN = TIMELINE_MAX - TIMELINE_MIN;
          const markerPct = ((birthYear - TIMELINE_MIN) / TIMELINE_SPAN) * 100;
          const clampedPillPct = Math.max(12, Math.min(88, markerPct));

          // 7 iconic objects spaced cleanly across the full timeline width with no overlapping icons
          const TIMELINE_OBJECTS = [
            { id: 'lp', label: 'LP', year: 1975, displayPct: 8 },
            { id: 'cassette', label: '카세트', year: 1984, displayPct: 22 },
            { id: 'pager', label: '삐삐', year: 1991, displayPct: 36 },
            { id: 'cdplayer', label: 'CD 플레이어', year: 1996, displayPct: 50 },
            { id: 'folderphone', label: '폴더폰', year: 2002, displayPct: 64 },
            { id: 'mp3-player', label: 'MP3', year: 2006, displayPct: 78 },
            { id: 'digicam', label: '디카', year: 2010, displayPct: 92 },
          ];

          const TICKS = [1970, 1980, 1990, 2000, 2010, 2020, 2026];
          const anemoiaItems = TIMELINE_OBJECTS.filter((o) => o.year < birthYear);
          const nostalgiaItems = TIMELINE_OBJECTS.filter((o) => o.year >= birthYear);

          return (
            <div className="flex h-full min-h-0 w-full flex-col justify-between gap-2 px-8 pt-1 pb-4 text-left select-none">
              {/* Top Hint + Live Counters */}
              <div className="flex shrink-0 items-center justify-between gap-3">
                <p className="text-[clamp(0.875rem,1.65vh,1.05rem)] font-bold text-[#111111]">
                  👆 생일 마커를 좌우로 움직여 보세요. 같은 물건도 태어난 해에 따라 다르게 다가옵니다.
                </p>
                <div className="flex shrink-0 items-center gap-2 text-[clamp(0.8125rem,1.55vh,0.95rem)] font-bold tabular-nums">
                  <span className="text-[#9E4E24]">ANEMOIA {anemoiaItems.length}</span>
                  <span className="text-[#888888]">·</span>
                  <span className="text-[#1F2A6B]">NOSTALGIA {nostalgiaItems.length}</span>
                </div>
              </div>

              {/* Interactive Timeline Block: Marker Pill Rail ABOVE + Shaded Zone + Full-Width Axis */}
              <div
                ref={timelineTrackRef}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  e.currentTarget.setPointerCapture(e.pointerId);
                  setDraggingBirth(true);
                  updateBirthYearFromClientX(e.clientX);
                }}
                onPointerMove={(e) => {
                  if (!draggingBirth) return;
                  e.stopPropagation();
                  updateBirthYearFromClientX(e.clientX);
                }}
                onPointerUp={(e) => {
                  if (draggingBirth) {
                    setDraggingBirth(false);
                    try {
                      e.currentTarget.releasePointerCapture(e.pointerId);
                    } catch {
                      // ignore
                    }
                  }
                }}
                style={{ touchAction: 'none' }}
                className="relative flex min-h-0 flex-1 cursor-ew-resize flex-col"
              >
                {/* Dedicated Top Rail for Birthday Marker Label (ALWAYS above shaded zones, NEVER covers icons) */}
                <div className="relative h-9 shrink-0 w-full">
                  <div
                    style={{ left: `${clampedPillPct}%` }}
                    className={`pointer-events-none absolute top-0.5 z-30 -translate-x-1/2 whitespace-nowrap rounded-full border-2 border-[#111111] px-3 py-0.5 text-[clamp(0.75rem,1.45vh,0.9rem)] font-bold shadow-[0_4px_12px_rgba(0,0,0,0.16)] transition-transform ${
                      draggingBirth
                        ? 'scale-105 bg-[#C36E3F] text-[#FFFFFF]'
                        : 'bg-[#111111] text-[#FFFFFF]'
                    }`}
                  >
                    🎂 내가 태어난 해 · <span className="font-pixel tabular-nums">{birthYear}</span>
                  </div>
                </div>

                {/* Shaded Zone + Spaced Icons + Full-Width Horizontal Axis */}
                <div className="relative min-h-0 flex-1 w-full">
                  {/* Left Zone Shading (Before Birth -> ANEMOIA) */}
                  <div
                    style={{ width: `${markerPct}%` }}
                    className="pointer-events-none absolute inset-y-0 bottom-[28px] left-0 rounded-l-xl bg-[#C36E3F]/[0.11] transition-[width] duration-75"
                  />
                  {/* Right Zone Shading (After Birth -> NOSTALGIA) */}
                  <div
                    style={{ left: `${markerPct}%`, right: 0 }}
                    className="pointer-events-none absolute inset-y-0 bottom-[28px] rounded-r-xl bg-[#1F2A6B]/[0.08] transition-[left] duration-75"
                  />

                  {/* Zone Corner Labels inside Track */}
                  <div className="pointer-events-none absolute top-1.5 left-3 z-10 text-[clamp(0.7rem,1.3vh,0.82rem)] font-bold text-[#9E4E24]">
                    ← 태어나기 전 · ANEMOIA
                  </div>
                  <div className="pointer-events-none absolute top-1.5 right-3 z-10 text-[clamp(0.7rem,1.3vh,0.82rem)] font-bold text-[#1F2A6B]">
                    내가 살아본 시간 · NOSTALGIA →
                  </div>

                  {/* Vertical Birth Marker Line connecting top pill cleanly to the axis */}
                  <div
                    style={{ left: `${markerPct}%` }}
                    className="pointer-events-none absolute top-0 bottom-[28px] z-10 w-[2.5px] -translate-x-1/2 bg-[#111111]"
                  />

                  {/* Era Objects Evenly Spaced Along Full Timeline Width */}
                  {TIMELINE_OBJECTS.map((obj) => {
                    const isNostalgia = obj.year >= birthYear;
                    return (
                      <motion.div
                        key={`${obj.id}-${isNostalgia ? 'n' : 'a'}`}
                        initial={reducedMotion ? false : { y: -12, scale: 1.08 }}
                        animate={{ y: 0, scale: 1 }}
                        transition={{ type: 'spring', stiffness: 420, damping: 18 }}
                        style={{ left: `${obj.displayPct}%` }}
                        className="pointer-events-none absolute bottom-[36px] z-20 flex -translate-x-1/2 flex-col items-center"
                      >
                        <div
                          className={`flex h-[clamp(44px,7.5vh,58px)] w-[clamp(44px,7.5vh,58px)] items-center justify-center rounded-xl border-2 p-1.5 shadow-sm transition-colors duration-200 ${
                            isNostalgia
                              ? 'border-[#1F2A6B] bg-[#FFFFFF]'
                              : 'border-[#C36E3F] bg-[#FFF5ED]'
                          }`}
                        >
                          <RetroObjectIllustration id={obj.id} className="h-full w-full" />
                        </div>
                        <span
                          className={`mt-1 whitespace-nowrap rounded px-1.5 py-0.5 text-[clamp(0.68rem,1.25vh,0.8rem)] font-bold leading-none ${
                            isNostalgia
                              ? 'bg-[#1F2A6B] text-[#FFFFFF]'
                              : 'bg-[#C36E3F] text-[#FFFFFF]'
                          }`}
                        >
                          {obj.label}
                        </span>
                      </motion.div>
                    );
                  })}

                  {/* Horizontal Axis Line running full width from left padding to right padding */}
                  <div className="pointer-events-none absolute inset-x-0 bottom-[26px] h-[3px] bg-[#111111]" />

                  {/* Year Ticks: 1970 .. 2026 */}
                  {TICKS.map((yr, idx) => {
                    const pct = ((yr - TIMELINE_MIN) / TIMELINE_SPAN) * 100;
                    const alignClass =
                      idx === 0
                        ? 'items-start translate-x-0'
                        : idx === TICKS.length - 1
                          ? 'items-end -translate-x-full'
                          : 'items-center -translate-x-1/2';
                    return (
                      <div
                        key={yr}
                        style={{ left: `${pct}%` }}
                        className={`pointer-events-none absolute bottom-0 flex flex-col ${alignClass}`}
                      >
                        <span className="h-2 w-[2px] bg-[#111111]" />
                        <span className="mt-0.5 font-pixel text-[0.72rem] font-bold text-[#333333] tabular-nums">
                          {yr}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Bottom Zone Explanations: Equal Width & Equal Height, Aligned Exactly to Timeline Edges */}
              <div className="grid shrink-0 grid-cols-2 items-stretch gap-3">
                <div className="flex h-full flex-col justify-between rounded-xl border-2 border-[#C36E3F] bg-[#FFF6EE] px-4 py-2">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-[clamp(0.8125rem,1.55vh,0.95rem)] font-bold text-[#9E4E24]">
                      ANEMOIA · 태어나기 전의 시간
                    </span>
                    <span className="shrink-0 font-pixel text-[0.75rem] font-bold text-[#9E4E24] tabular-nums">
                      ~{birthYear - 1}
                    </span>
                  </div>
                  <p className="mt-1 text-[clamp(0.78rem,1.45vh,0.92rem)] font-semibold leading-snug text-[#2B2620]">
                    경험해본 적 없음 · 호기심·힙함·팝컬처 · 키치·현대적 재조합
                  </p>
                </div>

                <div className="flex h-full flex-col justify-between rounded-xl border-2 border-[#1F2A6B] bg-[#F3F5FA] px-4 py-2">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-[clamp(0.8125rem,1.55vh,0.95rem)] font-bold text-[#1F2A6B]">
                      NOSTALGIA · 내가 살아본 시간
                    </span>
                    <span className="shrink-0 font-pixel text-[0.75rem] font-bold text-[#1F2A6B] tabular-nums">
                      {birthYear}~2026
                    </span>
                  </div>
                  <p className="mt-1 text-[clamp(0.78rem,1.45vh,0.92rem)] font-semibold leading-snug text-[#1E1E1E]">
                    직접 경험함 · 안식·위로·그리움 · 원형 유지·클래식
                  </p>
                </div>
              </div>
            </div>
          );
        })()}

        {/* ════════ A4 Beats 10–12: Larger "실시간 트렌드" Live Chart (>=18px text, 20px labels, tap hint + chevron + X/6) ════════ */}
        {(visual === 'a4-bars-grow' ||
          visual === 'a4-bars-explore' ||
          visual === 'a4-limits-fade') && (
          <div className="flex h-full flex-col justify-between p-4 text-left">
            <div className="flex items-center justify-between border-b border-[#111111]/15 pb-2.5">
              <span className="text-[1.25rem] font-bold text-[#111111]">실시간 트렌드</span>
              {visual !== 'a4-limits-fade' ? (
                <span className="rounded-full border border-[#C36E3F] bg-[#FAF4EC] px-3 py-0.5 text-[1.14rem] font-bold text-[#C36E3F] tabular-nums">
                  {openedTrends.length}/6 확인
                </span>
              ) : (
                <span className="text-[1.14rem] font-bold text-[#C36E3F]">SIGNAL GLITCH</span>
              )}
            </div>

            {visual !== 'a4-limits-fade' ? (
              <>
                {/* Single Wrapped Tap Hint Inside Phone Width */}
                <p className="mt-2 whitespace-normal break-keep text-[1.0625rem] font-bold leading-snug text-[#C36E3F]">
                  👆 각 항목을 눌러 변화 동인을 살펴보세요.
                </p>

                <div className="my-2 flex-1 space-y-2 overflow-y-auto pr-0.5">
                  {LIVE_TRENDS.map((t, idx) => {
                    const selected = activeTrendKey === t.key;
                    const visited = openedTrends.includes(t.key);
                    const showPulse = idx === 0 && !hasTappedTrend;

                    return (
                      <button
                        key={t.key}
                        type="button"
                        onClick={() => {
                          playDialClick(soundEnabled);
                          setActiveTrendKey(t.key);
                          setHasTappedTrend(true);
                          setOpenedTrends((prev) =>
                            prev.includes(t.key) ? prev : [...prev, t.key]
                          );
                        }}
                        className={`group flex w-full items-center gap-3 rounded-[8px] border-[1.5px] px-3 py-2 text-left transition-all duration-150 hover:-translate-y-0.5 active:translate-y-0 ${
                          selected
                            ? 'border-[#C36E3F] bg-[#C36E3F] text-[#FFFFFF] shadow-[0_6px_14px_rgba(195,110,63,0.28)]'
                            : 'border-[#111111]/25 bg-[#FFFFFF] text-[#111111] hover:border-[#C36E3F] hover:shadow-sm'
                        }`}
                      >
                        <div className="relative flex w-20 shrink-0 items-center gap-1.5">
                          <span
                            className={`text-[1.25rem] font-bold ${
                              selected ? 'text-[#FFFFFF]' : 'text-[#111111]'
                            }`}
                          >
                            {t.key}
                          </span>
                          {showPulse && (
                            <span
                              aria-hidden="true"
                              className={`animate-pulse-dot inline-block h-2.5 w-2.5 rounded-full ${
                                selected ? 'bg-[#FFFFFF]' : 'bg-[#C36E3F]'
                              }`}
                            />
                          )}
                        </div>

                        <div
                          className={`h-6 flex-1 overflow-hidden rounded-[4px] ${
                            selected ? 'bg-[#FFFFFF]/25' : 'bg-[#EFECE6]'
                          }`}
                        >
                          <div
                            style={{ width: `${t.score}%` }}
                            className={`h-full transition-colors duration-200 ${
                              selected
                                ? 'bg-[#FFFFFF]'
                                : visited
                                  ? 'bg-[#777C4E]'
                                  : 'bg-[#111111]'
                            }`}
                          />
                        </div>

                        <span
                          aria-hidden="true"
                          className={`shrink-0 text-[1.375rem] font-bold leading-none transition-transform group-hover:translate-x-0.5 ${
                            selected ? 'text-[#FFFFFF]' : 'text-[#555555]'
                          }`}
                        >
                          ›
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Selected Keyword Key Fact (shows neutral prompt before user taps any row) */}
                {(() => {
                  const found = activeTrendKey
                    ? LIVE_TRENDS.find((x) => x.key === activeTrendKey) ?? null
                    : null;
                  return (
                    <div className="mt-2 min-h-[104px] rounded-xl border-2 border-[#111111] bg-[#FAF8F4] p-3.5">
                      {found ? (
                        <>
                          <p className="text-[1.14rem] font-bold text-[#C36E3F]">{found.key} 동인</p>
                          <p className="mt-1 text-[1.14rem] font-bold leading-snug text-[#111111]">
                            {found.fact}
                          </p>
                        </>
                      ) : (
                        <>
                          <p className="text-[1.14rem] font-bold text-[#C36E3F]">변화 동인 보기</p>
                          <p className="mt-1 text-[1.14rem] font-semibold leading-snug text-[#555555]">
                            위 여섯 가지 항목 중 하나를 눌러 핵심 이유를 확인해 보세요.
                          </p>
                        </>
                      )}
                    </div>
                  );
                })()}
              </>
            ) : (
              /* Track A4 SIGNAL GLITCH (Revision 13): Direct slide-in notification cards (0.25s apart) with 0.2s glitch flicker on entry */
              <div className="flex flex-1 flex-col justify-between pt-3">
                <div>
                  <h3 className="text-[1.3125rem] font-bold text-[#111111]">
                    레트로의 확산이 마주한 한계
                  </h3>
                </div>

                <div className="my-auto flex flex-col gap-3.5 py-3">
                  {[
                    {
                      id: 'commercial',
                      tag: '상업화',
                      text: '반복되는 레트로 연출 → 소비 피로감 증대',
                    },
                    {
                      id: 'ai-filter',
                      tag: '기술적 재현',
                      text: 'AI 필터 남발 → 인위적인 레트로와 진정성 결여',
                    },
                    {
                      id: 'cost',
                      tag: '경제적 제약',
                      text: '고가의 아날로그 소비 → 접근성의 한계 발생',
                    },
                  ].map((item, idx) => (
                    <motion.div
                      key={item.id}
                      initial={
                        reducedMotion ? { opacity: 1, x: 0 } : { opacity: 0, x: 24 }
                      }
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        delay: reducedMotion ? 0 : idx * 0.25,
                        duration: reducedMotion ? 0 : 0.28,
                        ease: 'easeOut',
                      }}
                      className="flex items-start gap-3 rounded-xl border-2 border-[#111111] bg-[#FAF8F4] px-3.5 py-3.5 shadow-[0_4px_12px_rgba(0,0,0,0.06)]"
                    >
                      <span className="mt-0.5 shrink-0 rounded bg-[#C36E3F] px-2.5 py-1 text-[0.8125rem] font-bold text-[#FFFFFF]">
                        {item.tag}
                      </span>
                      <p className="text-[1.0625rem] font-bold leading-snug text-[#111111]">
                        {item.text}
                      </p>
                    </motion.div>
                  ))}
                </div>

                <motion.p
                  initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: reducedMotion ? 0 : 0.85, duration: 0.3 }}
                  className="rounded-lg border border-[#C36E3F]/40 bg-[#FAF4EC] px-3.5 py-2.5 text-center text-[1.0625rem] font-bold text-[#9C4E22]"
                >
                  그래서 레트로는 &apos;언제, 어떻게&apos; 쓸지가 중요하다.
                </motion.p>
              </div>
            )}
          </div>
        )}

        {/* ════════ THE TURN (Beat 13): Battery 1% -> Screen Goes Black -> Slides Out ════════ */}
        {visual === 'flip-end-a' && (
          <div className="flex h-full flex-col items-center justify-center bg-[#111111] p-6 text-center text-[#FFFFFF]">
            {turnPhase === 'low' ? (
              <div className="space-y-4">
                <div className="mx-auto flex h-14 w-28 items-center border-2 border-[#C36E3F] p-1.5">
                  <div className="h-full w-2 bg-[#C36E3F]" />
                </div>
                <p className="font-pixel text-[1.5rem] text-[#C36E3F]">BATTERY 1%</p>
                <p className="text-[1.0625rem] text-[#FFFFFF]/80">화면이 꺼집니다…</p>
              </div>
            ) : (
              <p className="font-pixel text-[1rem] text-[#FFFFFF]/35">POWER OFF</p>
            )}
          </div>
        )}
      </div>

      {/* Bottom Phone Home Indicator */}
      <div className="flex shrink-0 justify-center bg-[#FFFFFF] py-2">
        <span className="h-1 w-28 rounded-full bg-[#111111]/25" aria-hidden="true" />
      </div>
    </motion.div>
    </div>
  );
}
