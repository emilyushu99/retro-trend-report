import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  DrawerPoint,
  CHAPTER_JUMPS,
  getReferenceById,
  STORY_BEATS,
} from '../storyBeats';
import { useRetro } from '../context/RetroContext';
import { playDialClick } from '../utils/sound';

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

function toSuperscript(n: number): string {
  return String(n)
    .split('')
    .map((d) => SUPERSCRIPT_DIGITS[d] ?? d)
    .join('');
}

interface EvidenceDrawerProps {
  open: boolean;
  title: string;
  points: DrawerPoint[];
  onClose: () => void;
}

/**
 * Clean Side Drawer for "근거 보기 +" (max 3 key points in 18px plain sentences).
 * Claims carry clickable superscript numbers (¹ ²) that reveal ONE source line tooltip.
 */
export function EvidenceDrawer({ open, title, points, onClose }: EvidenceDrawerProps) {
  const { soundEnabled, reducedMotion, goReferences } = useRetro();
  const [activeRefId, setActiveRefId] = useState<number | null>(null);

  useEffect(() => {
    if (!open) setActiveRefId(null);
  }, [open, title]);

  const activeRef = activeRefId !== null ? getReferenceById(activeRefId) : undefined;

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Subtle click-outside backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            className="fixed inset-0 z-[700] bg-[#111111]/12"
          />

          {/* Slide-over Side Drawer */}
          <motion.aside
            onClick={(e) => e.stopPropagation()}
            initial={reducedMotion ? { opacity: 0 } : { x: '-100%' }}
            animate={{ x: 0, opacity: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { x: '-100%' }}
            transition={
              reducedMotion ? { duration: 0.14 } : { type: 'spring', stiffness: 320, damping: 32 }
            }
            aria-label="근거 보기"
            className="fixed top-0 bottom-0 left-0 z-[720] flex w-[min(92vw,440px)] flex-col border-r border-[#111111]/15 bg-[#FFFFFF] p-7 shadow-[16px_0_44px_rgba(0,0,0,0.08)]"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#111111]/12 pb-4">
              <div>
                <p className="text-[1rem] font-bold text-[#C36E3F]">핵심 근거</p>
                <h2 className="mt-1 text-[1.5rem] font-bold leading-snug text-[#111111]">{title}</h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  playDialClick(soundEnabled);
                  onClose();
                }}
                aria-label="닫기"
                className="flex h-10 w-10 shrink-0 items-center justify-center border border-[#111111]/20 text-[1.25rem] font-bold text-[#111111] transition-colors hover:border-[#C36E3F] hover:text-[#C36E3F]"
              >
                ×
              </button>
            </div>

            {/* Max 3 Key Points in 18px plain sentences */}
            <div className="panel-scroll mt-6 flex-1 space-y-5 overflow-y-auto pr-1">
              {points.slice(0, 3).map((pt, idx) => (
                <div key={idx} className="flex gap-3">
                  <span className="mt-0.5 shrink-0 text-[1.14rem] font-bold text-[#C36E3F]">
                    0{idx + 1}
                  </span>
                  <p className="text-[1.14rem] leading-[1.65] text-[#111111]">
                    {pt.text}
                    {pt.refIds && pt.refIds.length > 0 && (
                      <span className="ml-1 inline-flex items-baseline gap-0.5">
                        {pt.refIds.map((rid) => (
                          <button
                            key={rid}
                            type="button"
                            onClick={() => {
                              playDialClick(soundEnabled);
                              setActiveRefId((prev) => (prev === rid ? null : rid));
                            }}
                            aria-label={`출처 ${rid}번 보기`}
                            className={`inline-flex px-0.5 text-[1rem] font-bold transition-colors ${
                              activeRefId === rid
                                ? 'bg-[#C36E3F] text-[#FFFFFF]'
                                : 'text-[#C36E3F] hover:underline'
                            }`}
                          >
                            {toSuperscript(rid)}
                          </button>
                        ))}
                      </span>
                    )}
                  </p>
                </div>
              ))}

              {/* Single-line Source Tooltip when a superscript is tapped */}
              <div className="grid">
                <AnimatePresence initial={false}>
                  {activeRef && (
                    <motion.div
                      key={activeRef.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.25, ease: 'easeInOut' }}
                      className="col-start-1 row-start-1 mt-4 border border-[#111111] bg-[#FAF8F4] p-4"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-[1rem] leading-snug text-[#111111]">
                          <span className="mr-1.5 font-bold text-[#C36E3F]">
                            [{activeRef.id}]
                          </span>
                          {activeRef.citation}
                        </p>
                        <button
                          type="button"
                          onClick={() => setActiveRefId(null)}
                          aria-label="출처 닫기"
                          className="shrink-0 px-1 text-[1rem] font-bold text-[#555555] hover:text-[#111111]"
                        >
                          ×
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-[#111111]/12 pt-4">
              <span className="text-[1rem] text-[#555555]">번호를 누르면 출처가 열립니다</span>
              <button
                type="button"
                onClick={() => {
                  playDialClick(soundEnabled);
                  onClose();
                  goReferences();
                }}
                className="text-[1rem] font-bold text-[#111111] underline underline-offset-4 hover:text-[#C36E3F]"
              >
                참고문헌
              </button>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
 * Top-Right "≡ TRACKS" Chapter Jump Menu Drawer
 * ────────────────────────────────────────────────────────────────────────── */
interface TracksMenuDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function TracksMenuDrawer({ open, onClose }: TracksMenuDrawerProps) {
  const {
    view,
    beatIndex,
    goHome,
    goToBeat,
    goReferences,
    goReport,
    soundEnabled,
    reducedMotion,
  } = useRetro();

  const currentChapter = STORY_BEATS[beatIndex]?.chapter;

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            className="fixed inset-0 z-[740] bg-[#111111]/12"
          />

          <motion.aside
            onClick={(e) => e.stopPropagation()}
            initial={reducedMotion ? { opacity: 0 } : { x: '100%' }}
            animate={{ x: 0, opacity: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { x: '100%' }}
            transition={
              reducedMotion ? { duration: 0.14 } : { type: 'spring', stiffness: 320, damping: 32 }
            }
            aria-label="트랙 목록"
            className="fixed top-0 right-0 bottom-0 z-[760] flex w-[min(92vw,420px)] flex-col border-l border-[#111111]/15 bg-[#FFFFFF] p-7 shadow-[-16px_0_44px_rgba(0,0,0,0.08)]"
          >
            <div className="flex items-center justify-between border-b border-[#111111]/12 pb-4">
              <h2 className="text-[1.375rem] font-bold text-[#111111]">TRACKS</h2>
              <button
                type="button"
                onClick={() => {
                  playDialClick(soundEnabled);
                  onClose();
                }}
                aria-label="목록 닫기"
                className="flex h-10 w-10 items-center justify-center border border-[#111111]/20 text-[1.25rem] font-bold text-[#111111] hover:border-[#C36E3F] hover:text-[#C36E3F]"
              >
                ×
              </button>
            </div>

            <div className="panel-scroll mt-4 flex-1 space-y-1 overflow-y-auto">
              <button
                type="button"
                onClick={() => {
                  playDialClick(soundEnabled);
                  goHome();
                  onClose();
                }}
                className={`flex w-full items-center justify-between px-3 py-2.5 text-left text-[1.0625rem] font-bold transition-colors ${
                  view === 'home'
                    ? 'bg-[#FAF8F4] text-[#C36E3F]'
                    : 'text-[#111111] hover:text-[#C36E3F]'
                }`}
              >
                <span>HOME · 타이틀</span>
                <span>→</span>
              </button>

              <div className="my-2 border-t border-[#111111]/10" />

              {CHAPTER_JUMPS.map((ch) => {
                const active = view === 'story' && currentChapter === ch.id;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => {
                      playDialClick(soundEnabled);
                      goToBeat(ch.startBeat);
                      onClose();
                    }}
                    className={`flex w-full items-baseline gap-3 px-3 py-2.5 text-left transition-colors ${
                      active
                        ? 'bg-[#FAF8F4] font-bold text-[#C36E3F]'
                        : 'text-[#111111] hover:bg-[#FAF8F4]/60 hover:text-[#C36E3F]'
                    }`}
                  >
                    <span className="w-14 shrink-0 text-[1rem] font-bold text-[#C36E3F]">
                      {ch.code}
                    </span>
                    <span className="flex-1 text-[1.0625rem] leading-snug">{ch.title}</span>
                  </button>
                );
              })}

              <div className="my-3 border-t border-[#111111]/10 pt-3">
                <button
                  type="button"
                  onClick={() => {
                    playDialClick(soundEnabled);
                    goReport();
                    onClose();
                  }}
                  className={`flex w-full items-center justify-between px-3 py-2.5 text-left text-[1.0625rem] font-semibold ${
                    view === 'report' ? 'text-[#C36E3F]' : 'text-[#111111] hover:text-[#C36E3F]'
                  }`}
                >
                  <span>전체 보고서 보기</span>
                  <span>→</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playDialClick(soundEnabled);
                    goReferences();
                    onClose();
                  }}
                  className={`flex w-full items-center justify-between px-3 py-2.5 text-left text-[1.0625rem] font-semibold ${
                    view === 'references' ? 'text-[#C36E3F]' : 'text-[#111111] hover:text-[#C36E3F]'
                  }`}
                >
                  <span>참고문헌</span>
                  <span>→</span>
                </button>
              </div>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
