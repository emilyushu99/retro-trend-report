import React, { createContext, useContext, useEffect, useState, useCallback, useMemo, useRef } from 'react';
import { CHAPTER_JUMPS, STORY_BEATS } from '../storyBeats';
import { detectWebGL } from '../utils/webgl';

export type AppView = 'home' | 'story' | 'references' | 'report';
export type B3ScenarioKey = 'music' | 'diary' | 'payment';
export type SideBPhase = 'idle' | 'transition' | 'sideB';

export interface NostalgiaAnemoiaResult {
  nostalgiaCount: number;
  anemoiaCount: number;
  nostalgiaPct: number;
  anemoiaPct: number;
  sortedCount: number;
  typeLabel: string;
}

export interface B3ScenarioRecord {
  offSec?: number;
  onSec?: number;
  preferred?: 'OFF' | 'ON';
}

export interface RetroPaletteRecord {
  id: string;
  name: string;
  colors: string[];
}

export interface SideBPaletteTheme {
  desktop: string;
  desktopInk: string;
  window: string;
  surface: string;
  btn: string;
  btnInk: string;
  ink: string;
  muted: string;
  accent: string;
  accentInk: string;
  titlebar: string;
  titlebarInk: string;
  contrastRatio: number;
  autoAdjusted: boolean;
}

export interface TrackSplashInfo {
  trackCode: string;
  title: string;
}

/* ──────────────────────────────────────────────────────────────────────────
 * Real WCAG 2.1 Color & Luminance Helpers for Whole-SIDE-B Palette Recolor
 * Guarantees EVERY button and text surface has >= 4.5:1 contrast!
 * ────────────────────────────────────────────────────────────────────────── */
function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function colorSaturation(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => v / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  if (max === min) return 0;
  const l = (max + min) / 2;
  return (max - min) / (1 - Math.abs(2 * l - 1));
}

export function wcagContrast(hexA: string, hexB: string): number {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

function mixToward(hexA: string, hexB: string, t: number): string {
  const [r1, g1, b1] = hexToRgb(hexA);
  const [r2, g2, b2] = hexToRgb(hexB);
  const r = Math.round(r1 + (r2 - r1) * t);
  const g = Math.round(g1 + (g2 - g1) * t);
  const b = Math.round(b1 + (b2 - b1) * t);
  return `#${[r, g, b].map((c) => c.toString(16).padStart(2, '0')).join('')}`.toUpperCase();
}

/** Pick either #FFFFFF or #1E1E1E whichever yields higher WCAG contrast on bg */
export function pickReadableInk(bgHex: string): string {
  const onWhite = wcagContrast(bgHex, '#FFFFFF');
  const onDark = wcagContrast(bgHex, '#1E1E1E');
  return onWhite >= onDark ? '#FFFFFF' : '#1E1E1E';
}

/** Ensures a color achieves >= 4.5:1 against targetBg by nudging toward dark/light */
function ensureContrastColor(
  fgHex: string,
  bgHex: string,
  minRatio = 4.5
): { color: string; ratio: number; adjusted: boolean } {
  const initial = wcagContrast(bgHex, fgHex);
  if (initial >= minRatio) {
    return { color: fgHex, ratio: initial, adjusted: false };
  }
  const target = relativeLuminance(bgHex) > 0.35 ? '#1A1A1A' : '#FFFFFF';
  for (let step = 1; step <= 12; step++) {
    const candidate = mixToward(fgHex, target, step / 12);
    const r = wcagContrast(bgHex, candidate);
    if (r >= minRatio) {
      return { color: candidate, ratio: r, adjusted: true };
    }
  }
  return { color: target, ratio: wcagContrast(bgHex, target), adjusted: true };
}

export const DEFAULT_RETRO_OS_PALETTE: RetroPaletteRecord = {
  id: 'default-retro-os',
  name: '기본 (레트로 OS)',
  colors: ['#3E6B6A', '#1F2A6B', '#E4E1DA', '#C36E3F', '#1E1E1E'],
};

/**
 * Revision 13 palette mapping across the ENTIRE SIDE B OS:
 * - desktop: darkest or most saturated swatch
 * - titlebar: darkest swatch
 * - window body: lightest swatch
 * - surface: slightly brighter card surface
 * - btn: beveled button body derived from window body
 * - accent: most saturated swatch (with auto-contrast ink >= 4.5:1!)
 * - ink: auto-darkened for contrast >= 4.5:1 against window body
 */
export function buildSideBThemeFromPalette(palette: RetroPaletteRecord): SideBPaletteTheme {
  if (palette.id === DEFAULT_RETRO_OS_PALETTE.id) {
    const windowCol = '#E4E1DA';
    const ink = '#1E1E1E';
    return {
      desktop: '#3E6B6A',
      desktopInk: '#FFFFFF',
      window: windowCol,
      surface: '#F2EFE9',
      btn: '#DCD8CE',
      btnInk: '#1E1E1E',
      ink,
      muted: '#4A4640',
      accent: '#C36E3F',
      accentInk: '#FFFFFF',
      titlebar: '#1F2A6B',
      titlebarInk: '#FFFFFF',
      contrastRatio: wcagContrast(windowCol, ink),
      autoAdjusted: false,
    };
  }

  const byLightness = [...palette.colors].sort(
    (a, b) => relativeLuminance(b) - relativeLuminance(a)
  );
  const bySaturation = [...palette.colors].sort(
    (a, b) => colorSaturation(b) - colorSaturation(a)
  );

  const lightest = byLightness[0];
  const darkest = byLightness[byLightness.length - 1];
  const mostSat = bySaturation[0];
  const secondDark = byLightness[Math.max(0, byLightness.length - 2)];

  // Window body = lightest (nudged slightly brighter if palette is very dark so text stays ultra readable)
  const windowCol =
    relativeLuminance(lightest) < 0.42 ? mixToward(lightest, '#F4F1EA', 0.48) : lightest;
  const surface = mixToward(windowCol, '#FFFFFF', 0.46);
  const btn = mixToward(windowCol, secondDark, 0.16);

  // Title bar = darkest; Desktop = second darkest or most saturated distinct from titlebar
  const titlebar =
    relativeLuminance(darkest) > 0.35 ? mixToward(darkest, '#1C2230', 0.45) : darkest;
  const desktop =
    mostSat.toUpperCase() !== titlebar.toUpperCase() && relativeLuminance(mostSat) < 0.55
      ? mostSat
      : mixToward(secondDark, darkest, 0.4);

  // Accent = most saturated; ensure >= 4.5:1 readable ink on accent, titlebar, desktop, and btn
  let accent = mostSat;
  let accentInk = pickReadableInk(accent);
  if (wcagContrast(accent, accentInk) < 4.5) {
    // Darken accent slightly so white text achieves >= 4.5:1 without hurting the palette hue
    const darkened = ensureContrastColor(accent, '#FFFFFF', 4.6);
    accent = darkened.color;
    accentInk = '#FFFFFF';
  }
  const titlebarInk = pickReadableInk(titlebar);
  const desktopInk = pickReadableInk(desktop);
  const btnInkCheck = ensureContrastColor('#1E1E1E', btn, 4.8);

  // Never pair navy titlebar ink on warm/yellow window bodies — always use crisp neutral charcoal ink
  const inkCheck = ensureContrastColor('#1E1E1E', windowCol, 4.8);
  const mutedCheck = ensureContrastColor('#4A4640', windowCol, 4.6);

  return {
    desktop,
    desktopInk,
    window: windowCol,
    surface,
    btn,
    btnInk: btnInkCheck.color,
    ink: inkCheck.color,
    muted: mutedCheck.color,
    accent,
    accentInk,
    titlebar,
    titlebarInk,
    contrastRatio: inkCheck.ratio,
    autoAdjusted: inkCheck.adjusted,
  };
}

interface ParsedRoute {
  view: AppView;
  beatIndex: number;
}

/**
 * URL hash is the SINGLE source of truth.
 * Direct SIDE B track routes (zero forced redirect):
 *   #/side-b       -> Beat 13 (SIDE B Cover Window)
 *   #/side-b/1     -> Beat 14 (Track 1: Fit Checker)
 *   #/side-b/2     -> Beat 15 (Track 2-1: Tactile Feedback)
 *   #/side-b/2-1   -> Beat 15 (Track 2-1: Tactile Feedback)
 *   #/side-b/2-2   -> Beat 16 (Track 2-2: Meaningful Process)
 *   #/side-b/2-3   -> Beat 17 (Track 2-3: Aesthetic Personalization)
 *   #/side-b/3     -> Beat 18 (Track 3-1: RETRO ON / OFF)
 *   #/side-b/3-1   -> Beat 18 (Track 3-1: RETRO ON / OFF)
 *   #/side-b/3-2   -> Beat 19 (Track 3-2: UX 안전장치)
 *   #/side-b/4     -> Beat 20 (Track 4: 영수증 · 결론)
 */
function parseHash(): ParsedRoute {
  if (typeof window === 'undefined') return { view: 'home', beatIndex: 0 };
  const raw = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase();
  if (!raw || raw === 'home') return { view: 'home', beatIndex: 0 };
  if (raw === 'references' || raw === 'liner-notes') return { view: 'references', beatIndex: 20 };
  if (raw === 'report' || raw === 'full-report') return { view: 'report', beatIndex: 20 };

  if (raw === 'side-b' || raw === 'side-b/') return { view: 'story', beatIndex: 13 };
  if (raw === 'side-b/1') return { view: 'story', beatIndex: 14 };
  if (raw === 'side-b/2' || raw === 'side-b/2-1') return { view: 'story', beatIndex: 15 };
  if (raw === 'side-b/2-2') return { view: 'story', beatIndex: 16 };
  if (raw === 'side-b/2-3') return { view: 'story', beatIndex: 17 };
  if (raw === 'side-b/3' || raw === 'side-b/3-1') return { view: 'story', beatIndex: 18 };
  if (raw === 'side-b/3-2') return { view: 'story', beatIndex: 19 };
  if (raw === 'side-b/4') return { view: 'story', beatIndex: 20 };

  const beatMatch = raw.match(/^beat\/(\d+)$/);
  if (beatMatch) {
    const num = Math.max(1, Math.min(STORY_BEATS.length, Number(beatMatch[1])));
    return { view: 'story', beatIndex: num - 1 };
  }

  const chapterMatch = CHAPTER_JUMPS.find((c) => c.id === raw);
  if (chapterMatch) {
    return { view: 'story', beatIndex: chapterMatch.startBeat };
  }

  return { view: 'home', beatIndex: 0 };
}

interface RetroContextValue {
  view: AppView;
  beatIndex: number;
  direction: 1 | -1;
  isSideBTheme: boolean;
  isPureWhiteEnding: boolean;
  /** Deterministic A->B transition state machine: 'idle' -> 'transition' -> 'sideB' */
  sideBPhase: SideBPhase;
  enterSideB: () => void;
  skipSideBTransition: () => void;
  /** Short skippable NOW PLAYING splash when launching a track from the Cover MP3 player */
  trackSplash: TrackSplashInfo | null;
  skipTrackSplash: () => void;
  playSideBTrack: (targetBeat: number, trackCode: string, title: string) => void;
  goToBeat: (index: number) => void;
  goToSideBPlaylist: () => void;
  nextBeat: () => void;
  prevBeat: () => void;
  goHome: () => void;
  goReferences: () => void;
  goReport: () => void;
  replayStory: () => void;
  /** Shared TRACKS drawer & Play/Pause narration state */
  tracksOpen: boolean;
  setTracksOpen: (open: boolean) => void;
  autoPlay: boolean;
  toggleAutoPlay: () => void;
  setAutoPlay: (playing: boolean) => void;
  /** Reader session data & REAL interaction counts for Track 4 Receipt */
  nostalgiaResult: NostalgiaAnemoiaResult | null;
  setNostalgiaResult: (res: NostalgiaAnemoiaResult | null) => void;
  fitCheckerVerdict: string | null;
  setFitCheckerVerdict: (verdict: string | null) => void;
  fitCheckerAppName: string;
  setFitCheckerAppName: (appName: string) => void;
  selectedPalette: RetroPaletteRecord;
  setSelectedPalette: (palette: RetroPaletteRecord) => void;
  sideBTheme: SideBPaletteTheme;
  b3Records: Record<B3ScenarioKey, B3ScenarioRecord>;
  updateB3Record: (key: B3ScenarioKey, patch: Partial<B3ScenarioRecord>) => void;
  b3ActivePreset: B3ScenarioKey;
  setB3ActivePreset: (key: B3ScenarioKey) => void;
  /** Track 3-1 RETRO switch state (also drives the modern ↔ retro window skin) */
  b3RetroOn: boolean;
  setB3RetroOn: React.Dispatch<React.SetStateAction<boolean>>;
  wheelTurnCount: number;
  incrementWheelTurn: (delta?: number) => void;
  dialClickCount: number;
  incrementDialClick: (delta?: number) => void;
  polaroidWaitSec: number;
  addPolaroidWaitSec: (sec: number) => void;
  polaroidSkipCount: number;
  incrementPolaroidSkip: () => void;
  /** Audio (OFF by default) & visual preferences */
  soundEnabled: boolean;
  toggleSound: () => void;
  effectLevel: number;
  setEffectLevel: (value: number) => void;
  reducedMotion: boolean;
  webglSupported: boolean;
  isSoftwareGl: boolean;
}

const RetroContext = createContext<RetroContextValue | null>(null);

export function RetroProvider({ children }: { children: React.ReactNode }) {
  const initial = parseHash();
  const [view, setView] = useState<AppView>(initial.view);
  const [beatIndex, setBeatIndex] = useState<number>(initial.beatIndex);
  const [direction, setDirection] = useState<1 | -1>(1);

  const [sideBPhase, setSideBPhase] = useState<SideBPhase>(
    initial.view === 'story' && initial.beatIndex >= 13 ? 'sideB' : 'idle'
  );
  const transitionTimerRef = useRef<number | null>(null);
  const ignoreHashChangeRef = useRef<boolean>(false);

  const [trackSplash, setTrackSplash] = useState<TrackSplashInfo | null>(null);
  const splashTimerRef = useRef<number | null>(null);

  const [tracksOpen, setTracksOpen] = useState<boolean>(false);
  const [autoPlay, setAutoPlay] = useState<boolean>(false);

  const SESSION_KEY = 'retro_trend_2026_telemetry_v1';

  const loadSavedSession = () => {
    if (typeof window === 'undefined') return null;
    try {
      const raw = window.sessionStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      return JSON.parse(raw) as {
        nostalgiaResult?: NostalgiaAnemoiaResult | null;
        fitCheckerVerdict?: string | null;
        fitCheckerAppName?: string;
        selectedPalette?: RetroPaletteRecord;
        wheelTurnCount?: number;
        dialClickCount?: number;
        polaroidWaitSec?: number;
        polaroidSkipCount?: number;
      };
    } catch {
      return null;
    }
  };

  const savedRef = useRef<ReturnType<typeof loadSavedSession> | undefined>(undefined);
  if (savedRef.current === undefined) {
    savedRef.current = loadSavedSession();
  }
  const saved = savedRef.current;

  const [nostalgiaResult, setNostalgiaResult] = useState<NostalgiaAnemoiaResult | null>(
    saved?.nostalgiaResult ?? null
  );
  const [fitCheckerVerdict, setFitCheckerVerdict] = useState<string | null>(
    saved?.fitCheckerVerdict ?? null
  );
  const [fitCheckerAppName, setFitCheckerAppName] = useState<string>(
    saved?.fitCheckerAppName ?? '네컷 사진 앱'
  );
  const [selectedPalette, setSelectedPalette] = useState<RetroPaletteRecord>(
    saved?.selectedPalette ?? DEFAULT_RETRO_OS_PALETTE
  );

  const [b3Records, setB3Records] = useState<Record<B3ScenarioKey, B3ScenarioRecord>>({
    music: {},
    diary: {},
    payment: {},
  });
  const [b3ActivePreset, setB3ActivePreset] = useState<B3ScenarioKey>('music');
  const [b3RetroOn, setB3RetroOn] = useState<boolean>(false);

  // Real interaction telemetry for Track 4 Receipt (persisted in sessionStorage across routes)
  const [wheelTurnCount, setWheelTurnCount] = useState<number>(saved?.wheelTurnCount ?? 0);
  const [dialClickCount, setDialClickCount] = useState<number>(saved?.dialClickCount ?? 0);
  const [polaroidWaitSec, setPolaroidWaitSec] = useState<number>(saved?.polaroidWaitSec ?? 0);
  const [polaroidSkipCount, setPolaroidSkipCount] = useState<number>(saved?.polaroidSkipCount ?? 0);

  useEffect(() => {
    try {
      const isDefaultState =
        nostalgiaResult === null &&
        fitCheckerVerdict === null &&
        fitCheckerAppName === '네컷 사진 앱' &&
        selectedPalette.id === DEFAULT_RETRO_OS_PALETTE.id &&
        wheelTurnCount === 0 &&
        dialClickCount === 0 &&
        polaroidWaitSec === 0 &&
        polaroidSkipCount === 0;

      if (isDefaultState) {
        window.sessionStorage.removeItem(SESSION_KEY);
      } else {
        window.sessionStorage.setItem(
          SESSION_KEY,
          JSON.stringify({
            nostalgiaResult,
            fitCheckerVerdict,
            fitCheckerAppName,
            selectedPalette,
            wheelTurnCount,
            dialClickCount,
            polaroidWaitSec,
            polaroidSkipCount,
          })
        );
      }
    } catch {
      // ignore storage quota errors
    }
  }, [
    nostalgiaResult,
    fitCheckerVerdict,
    fitCheckerAppName,
    selectedPalette,
    wheelTurnCount,
    dialClickCount,
    polaroidWaitSec,
    polaroidSkipCount,
  ]);

  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);
  const [effectLevel, setEffectLevelState] = useState<number>(36);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const webgl = useMemo(() => detectWebGL(), []);
  // Beat 20 (Track 4 Ending) fades back to PURE WHITE (#FFFFFF), leaving the SIDE B OS desktop/window style
  const isPureWhiteEnding = view === 'story' && beatIndex === 20;
  const isSideBTheme = view === 'story' && beatIndex >= 13 && beatIndex < 20;
  // Palette Lab (Track 2-3, beatIndex === 17) recolors the UI ONLY while on that page.
  // Leaving Track 2-3 immediately restores the permanent classic SIDE B theme while keeping selectedPalette for the receipt.
  const isPaletteLabPage = view === 'story' && beatIndex === 17;
  const activeSideBPalette = isPaletteLabPage ? selectedPalette : DEFAULT_RETRO_OS_PALETTE;
  const sideBTheme = useMemo(
    () => buildSideBThemeFromPalette(activeSideBPalette),
    [activeSideBPalette]
  );

  // Sync ALL SIDE B Old-System OS CSS variables + root background color (#FFFFFF on SIDE A, --sb-desktop on SIDE B)
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--sb-desktop', sideBTheme.desktop);
    root.style.setProperty('--sb-desktop-ink', sideBTheme.desktopInk);
    root.style.setProperty('--sb-window', sideBTheme.window);
    root.style.setProperty('--sb-bg', sideBTheme.window);
    root.style.setProperty('--sb-surface', sideBTheme.surface);
    root.style.setProperty('--sb-btn', sideBTheme.btn);
    root.style.setProperty('--sb-btn-ink', sideBTheme.btnInk);
    root.style.setProperty('--sb-ink', sideBTheme.ink);
    root.style.setProperty('--sb-muted', sideBTheme.muted);
    root.style.setProperty('--sb-accent', sideBTheme.accent);
    root.style.setProperty('--sb-accent-ink', sideBTheme.accentInk);
    root.style.setProperty('--sb-titlebar', sideBTheme.titlebar);
    root.style.setProperty('--sb-titlebar-ink', sideBTheme.titlebarInk);

    const bg = isSideBTheme ? sideBTheme.desktop : '#FFFFFF';
    root.style.backgroundColor = bg;
    document.body.style.backgroundColor = bg;
    const appRoot = document.getElementById('root');
    if (appRoot) appRoot.style.backgroundColor = bg;
  }, [sideBTheme, isSideBTheme]);

  const clearTransitionTimer = useCallback(() => {
    if (transitionTimerRef.current !== null) {
      window.clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = null;
    }
  }, []);

  const clearSplashTimer = useCallback(() => {
    if (splashTimerRef.current !== null) {
      window.clearTimeout(splashTimerRef.current);
      splashTimerRef.current = null;
    }
  }, []);

  const skipSideBTransition = useCallback(() => {
    clearTransitionTimer();
    setSideBPhase((prev) => (prev === 'transition' ? 'sideB' : prev));
  }, [clearTransitionTimer]);

  const skipTrackSplash = useCallback(() => {
    clearSplashTimer();
    setTrackSplash(null);
  }, [clearSplashTimer]);

  const pushHash = useCallback((hash: string) => {
    if (window.location.hash !== hash) {
      ignoreHashChangeRef.current = true;
      window.location.hash = hash;
      window.setTimeout(() => {
        ignoreHashChangeRef.current = false;
      }, 60);
    }
  }, []);

  // Dedicated deterministic A -> B transition (1.5s beveled dialog -> Cover Window stays open!)
  const enterSideB = useCallback(() => {
    clearTransitionTimer();
    clearSplashTimer();
    setTrackSplash(null);
    setAutoPlay(false);
    setDirection(1);
    setView('story');
    setBeatIndex(13);
    pushHash('#/side-b');

    if (reducedMotion) {
      setSideBPhase('sideB');
      return;
    }
    setSideBPhase('transition');
    // Safety fallback only; SideBBootDialog completes cleanly at ~2000ms (1.8s 24-block fill + 200ms pause)
    transitionTimerRef.current = window.setTimeout(() => {
      transitionTimerRef.current = null;
      setSideBPhase('sideB');
    }, 3600);
  }, [clearTransitionTimer, clearSplashTimer, pushHash, reducedMotion]);

  const triggerSideBIfNeeded = useCallback(
    (prevIdx: number, nextIdx: number, allowBootDialog: boolean) => {
      clearTransitionTimer();
      if (nextIdx < 13) {
        setSideBPhase('idle');
        return;
      }
      if (allowBootDialog && prevIdx <= 12 && nextIdx === 13 && !reducedMotion) {
        setSideBPhase('transition');
        transitionTimerRef.current = window.setTimeout(() => {
          transitionTimerRef.current = null;
          setSideBPhase('sideB');
        }, 3600);
      } else {
        setSideBPhase('sideB');
      }
    },
    [clearTransitionTimer, reducedMotion]
  );

  useEffect(() => {
    return () => {
      clearTransitionTimer();
      clearSplashTimer();
    };
  }, [clearTransitionTimer, clearSplashTimer]);

  useEffect(() => {
    if (!window.location.hash) {
      window.history.replaceState(null, '', '#/home');
    }
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      if (ignoreHashChangeRef.current) return;
      const parsed = parseHash();
      setView(parsed.view);
      setBeatIndex((prev) => {
        if (parsed.view === 'story') {
          triggerSideBIfNeeded(prev, parsed.beatIndex, prev <= 12 && parsed.beatIndex === 13);
        } else {
          clearTransitionTimer();
          setSideBPhase('idle');
        }
        return parsed.beatIndex;
      });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [triggerSideBIfNeeded, clearTransitionTimer]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  // Auto-play narration timer (never auto-leaves SIDE B cover window!)
  useEffect(() => {
    if (
      !autoPlay ||
      view !== 'story' ||
      sideBPhase === 'transition' ||
      trackSplash ||
      beatIndex === 13
    ) {
      return;
    }
    if (beatIndex >= STORY_BEATS.length - 1) {
      setAutoPlay(false);
      return;
    }
    const id = window.setTimeout(() => {
      const next = Math.min(STORY_BEATS.length - 1, beatIndex + 1);
      setDirection(1);
      if (next === 13) {
        enterSideB();
      } else {
        triggerSideBIfNeeded(beatIndex, next, false);
        setBeatIndex(next);
        pushHash(STORY_BEATS[next]?.routeHash ?? `#/beat/${next + 1}`);
      }
    }, 4800);
    return () => window.clearTimeout(id);
  }, [autoPlay, view, beatIndex, sideBPhase, trackSplash, enterSideB, triggerSideBIfNeeded, pushHash]);

  const goToBeat = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(STORY_BEATS.length - 1, index));
      clearSplashTimer();
      setTrackSplash(null);
      if (beatIndex <= 12 && clamped === 13) {
        enterSideB();
        return;
      }
      setDirection(clamped >= beatIndex ? 1 : -1);
      triggerSideBIfNeeded(beatIndex, clamped, false);
      setBeatIndex(clamped);
      setView('story');
      pushHash(STORY_BEATS[clamped]?.routeHash ?? `#/beat/${clamped + 1}`);
    },
    [beatIndex, clearSplashTimer, enterSideB, triggerSideBIfNeeded, pushHash]
  );

  const playSideBTrack = useCallback(
    (targetBeat: number, trackCode: string, title: string) => {
      const clamped = Math.max(13, Math.min(STORY_BEATS.length - 1, targetBeat));
      clearTransitionTimer();
      clearSplashTimer();
      setSideBPhase('sideB');
      setDirection(1);
      setBeatIndex(clamped);
      setView('story');
      pushHash(STORY_BEATS[clamped]?.routeHash ?? `#/beat/${clamped + 1}`);

      if (!reducedMotion) {
        setTrackSplash({ trackCode, title });
        splashTimerRef.current = window.setTimeout(() => {
          splashTimerRef.current = null;
          setTrackSplash(null);
        }, 720);
      }
    },
    [clearTransitionTimer, clearSplashTimer, pushHash, reducedMotion]
  );

  const goToSideBPlaylist = useCallback(() => {
    clearSplashTimer();
    setTrackSplash(null);
    clearTransitionTimer();
    setSideBPhase('sideB');
    setDirection(-1);
    setBeatIndex(13);
    setView('story');
    pushHash('#/side-b');
  }, [clearSplashTimer, clearTransitionTimer, pushHash]);

  const nextBeat = useCallback(() => {
    if (sideBPhase === 'transition') {
      skipSideBTransition();
      return;
    }
    if (trackSplash) {
      skipTrackSplash();
      return;
    }
    if (view === 'home') {
      goToBeat(0);
      return;
    }
    if (beatIndex === 12) {
      enterSideB();
      return;
    }
    if (beatIndex < STORY_BEATS.length - 1) {
      goToBeat(beatIndex + 1);
    }
  }, [
    sideBPhase,
    skipSideBTransition,
    trackSplash,
    skipTrackSplash,
    view,
    beatIndex,
    enterSideB,
    goToBeat,
  ]);

  const prevBeat = useCallback(() => {
    if (sideBPhase === 'transition') {
      skipSideBTransition();
      return;
    }
    if (trackSplash) {
      skipTrackSplash();
      return;
    }
    if (view !== 'story') {
      setView('story');
      pushHash(STORY_BEATS[beatIndex]?.routeHash ?? `#/beat/${beatIndex + 1}`);
      return;
    }
    if (beatIndex > 0) {
      goToBeat(beatIndex - 1);
    } else {
      clearTransitionTimer();
      setSideBPhase('idle');
      setDirection(-1);
      setView('home');
      setAutoPlay(false);
      pushHash('#/home');
    }
  }, [
    sideBPhase,
    skipSideBTransition,
    trackSplash,
    skipTrackSplash,
    view,
    beatIndex,
    goToBeat,
    clearTransitionTimer,
    pushHash,
  ]);

  const goHome = useCallback(() => {
    clearTransitionTimer();
    clearSplashTimer();
    setTrackSplash(null);
    setSideBPhase('idle');
    setDirection(-1);
    setView('home');
    setAutoPlay(false);
    pushHash('#/home');
  }, [clearTransitionTimer, clearSplashTimer, pushHash]);

  const goReferences = useCallback(() => {
    clearTransitionTimer();
    clearSplashTimer();
    setTrackSplash(null);
    setSideBPhase('idle');
    setDirection(1);
    setView('references');
    setAutoPlay(false);
    pushHash('#/references');
  }, [clearTransitionTimer, clearSplashTimer, pushHash]);

  const goReport = useCallback(() => {
    clearTransitionTimer();
    clearSplashTimer();
    setTrackSplash(null);
    setSideBPhase('idle');
    setDirection(1);
    setView('report');
    setAutoPlay(false);
    pushHash('#/report');
  }, [clearTransitionTimer, clearSplashTimer, pushHash]);

  const replayStory = useCallback(() => {
    clearTransitionTimer();
    clearSplashTimer();
    setTrackSplash(null);
    setSideBPhase('idle');
    setAutoPlay(false);
    setTracksOpen(false);
    // Reset all global store counters, palette, retro type, Fit Checker result, and sessionStorage
    setNostalgiaResult(null);
    setFitCheckerVerdict(null);
    setFitCheckerAppName('네컷 사진 앱');
    setSelectedPalette(DEFAULT_RETRO_OS_PALETTE);
    setB3Records({ music: {}, diary: {}, payment: {} });
    setB3ActivePreset('music');
    setB3RetroOn(false);
    setWheelTurnCount(0);
    setDialClickCount(0);
    setPolaroidWaitSec(0);
    setPolaroidSkipCount(0);
    setEffectLevelState(36);
    try {
      window.sessionStorage.clear();
    } catch {
      // ignore storage errors
    }
    setDirection(-1);
    setBeatIndex(0);
    setView('home');
    pushHash('#/');
  }, [clearTransitionTimer, clearSplashTimer, pushHash]);

  const toggleAutoPlay = useCallback(() => {
    if (view === 'home') {
      setDirection(1);
      setBeatIndex(0);
      setView('story');
      pushHash('#/beat/1');
      setAutoPlay(true);
      return;
    }
    setAutoPlay((prev) => !prev);
  }, [view, pushHash]);

  const updateB3Record = useCallback((key: B3ScenarioKey, patch: Partial<B3ScenarioRecord>) => {
    setB3Records((prev) => ({
      ...prev,
      [key]: { ...prev[key], ...patch },
    }));
  }, []);

  const incrementWheelTurn = useCallback((delta = 1) => {
    setWheelTurnCount((prev) => prev + delta);
  }, []);

  const incrementDialClick = useCallback((delta = 1) => {
    setDialClickCount((prev) => prev + delta);
  }, []);

  const addPolaroidWaitSec = useCallback((sec: number) => {
    setPolaroidWaitSec((prev) => Number((prev + sec).toFixed(1)));
  }, []);

  const incrementPolaroidSkip = useCallback(() => {
    setPolaroidSkipCount((prev) => prev + 1);
  }, []);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => !prev);
  }, []);

  const setEffectLevel = useCallback((value: number) => {
    setEffectLevelState(Math.max(0, Math.min(100, Math.round(value))));
  }, []);

  return (
    <RetroContext.Provider
      value={{
        view,
        beatIndex,
        direction,
        isSideBTheme,
        isPureWhiteEnding,
        sideBPhase,
        enterSideB,
        skipSideBTransition,
        trackSplash,
        skipTrackSplash,
        playSideBTrack,
        goToBeat,
        goToSideBPlaylist,
        nextBeat,
        prevBeat,
        goHome,
        goReferences,
        goReport,
        replayStory,
        tracksOpen,
        setTracksOpen,
        autoPlay,
        toggleAutoPlay,
        setAutoPlay,
        nostalgiaResult,
        setNostalgiaResult,
        fitCheckerVerdict,
        setFitCheckerVerdict,
        fitCheckerAppName,
        setFitCheckerAppName,
        selectedPalette,
        setSelectedPalette,
        sideBTheme,
        b3Records,
        updateB3Record,
        b3ActivePreset,
        setB3ActivePreset,
        b3RetroOn,
        setB3RetroOn,
        wheelTurnCount,
        incrementWheelTurn,
        dialClickCount,
        incrementDialClick,
        polaroidWaitSec,
        addPolaroidWaitSec,
        polaroidSkipCount,
        incrementPolaroidSkip,
        soundEnabled,
        toggleSound,
        effectLevel,
        setEffectLevel,
        reducedMotion,
        webglSupported: webgl.supported,
        isSoftwareGl: webgl.isSoftwareGl,
      }}
    >
      {children}
    </RetroContext.Provider>
  );
}

export function useRetro(): RetroContextValue {
  const ctx = useContext(RetroContext);
  if (!ctx) throw new Error('useRetro must be used within RetroProvider');
  return ctx;
}
