import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Volume2, VolumeX } from 'lucide-react';
import { RetroProvider, useRetro } from './context/RetroContext';
import { HomeHub } from './components/HomeHub';
import { StoryStage } from './components/StoryStage';
import { ReferencesView, FullReportView } from './components/EndViews';
import { TracksMenuDrawer } from './components/EvidenceDrawer';
import { STORY_BEATS } from './storyBeats';
import { playDialClick } from './utils/sound';
import { SharedWebGLProvider } from './components/three/StudioCanvas';

function RouterStage() {
  const {
    view,
    beatIndex,
    isSideBTheme,
    tracksOpen,
    setTracksOpen,
    soundEnabled,
    toggleSound,
    reducedMotion,
  } = useRetro();

  const isEndingPage = view === 'story' && STORY_BEATS[beatIndex]?.visual === 'b4-receipt';

  return (
    <div
      style={
        isSideBTheme
          ? { backgroundColor: 'var(--sb-desktop)', color: 'var(--sb-ink)' }
          : undefined
      }
      className={`relative h-screen w-screen overflow-hidden selection:bg-[#C36E3F] selection:text-[#FFFFFF] ${
        isSideBTheme
          ? 'sideb-theme-transition retro-os-dither'
          : 'bg-[#FFFFFF] text-[#111111] transition-colors duration-250'
      }`}
    >
      <AnimatePresence initial={false}>
        {view !== 'story' && (
          <motion.div
            key={view}
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reducedMotion ? { opacity: 1 } : { opacity: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.25, ease: 'easeInOut' }}
            className="absolute inset-0 h-full w-full"
          >
            {view === 'home' && <HomeHub />}
            {view === 'references' && <ReferencesView />}
            {view === 'report' && <FullReportView />}
          </motion.div>
        )}
      </AnimatePresence>

      {view === 'story' && (
        <motion.div
          key="story-stage"
          initial={reducedMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: reducedMotion ? 0 : 0.25, ease: 'easeInOut' }}
          className="absolute inset-0 h-full w-full"
        >
          <StoryStage />
        </motion.div>
      )}

      {/* Top-Right: "≡ TRACKS" chapter jump list (hidden on the pure white ending page) */}
      {(view === 'home' || view === 'story') && !isEndingPage && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            playDialClick(soundEnabled);
            setTracksOpen(true);
          }}
          aria-label="트랙 목록 열기"
          style={
            isSideBTheme
              ? { backgroundColor: 'var(--sb-btn)', color: 'var(--sb-btn-ink)' }
              : undefined
          }
          className={`fixed top-2 right-3 z-[600] inline-flex items-center gap-2 whitespace-nowrap px-3.5 py-1 font-bold transition-all sm:top-2.5 sm:right-5 ${
            isSideBTheme
              ? 'win90-btn font-pixel text-[0.75rem]'
              : 'border border-[#111111]/20 bg-[#FFFFFF]/95 py-1.5 text-[1rem] text-[#111111] hover:border-[#C36E3F] hover:text-[#C36E3F]'
          }`}
        >
          <span aria-hidden="true">≡</span>
          <span>TRACKS</span>
        </button>
      )}

      {/* Minimal click sound toggle (OFF by default) */}
      {(view === 'home' || view === 'story') && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            const next = !soundEnabled;
            toggleSound();
            if (next) playDialClick(true);
          }}
          aria-pressed={soundEnabled}
          aria-label={soundEnabled ? '효과음 끄기' : '효과음 켜기'}
          title={soundEnabled ? '효과음 켜짐' : '효과음 꺼짐 (기본)'}
          style={
            isSideBTheme
              ? soundEnabled
                ? { backgroundColor: 'var(--sb-accent)', color: 'var(--sb-accent-ink)' }
                : { backgroundColor: 'var(--sb-btn)', color: 'var(--sb-btn-ink)' }
              : undefined
          }
          className={`fixed z-[600] flex items-center justify-center transition-colors ${
            isSideBTheme
              ? `top-2 right-[134px] h-[34px] w-[36px] sm:top-2.5 sm:right-[148px] ${
                  soundEnabled ? 'win90-btn-pressed' : 'win90-btn'
                }`
              : `right-6 bottom-6 h-11 w-11 rounded-full border ${
                  soundEnabled
                    ? 'border-[#C36E3F] bg-[#C36E3F] text-[#FFFFFF]'
                    : 'border-[#111111]/20 bg-[#FFFFFF] text-[#555555] hover:border-[#C36E3F] hover:text-[#C36E3F]'
                }`
          }`}
        >
          {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
        </button>
      )}

      <TracksMenuDrawer open={tracksOpen} onClose={() => setTracksOpen(false)} />
    </div>
  );
}

export default function App() {
  return (
    <RetroProvider>
      <SharedWebGLProvider>
        <RouterStage />
      </SharedWebGLProvider>
    </RetroProvider>
  );
}
