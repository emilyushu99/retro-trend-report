import React, { useEffect, useCallback } from 'react';
import { useRetro } from '../context/RetroContext';
import { ClickWheelPlayer } from './ClickWheelPlayer';
import { playSnap } from '../utils/sound';

/**
 * HOME — Ultra-clean Revision 7 Entry:
 * - Large generic click-wheel music player in center ("RETRO TREND ▶" in pixel font)
 * - Title: "왜 완벽한 디지털 시대에 '빛바랜 아날로그'를 찾을까?" (48–56px, bold)
 * - Authors & year: 유혜진 · 유슈 · 왕유셩 — 2026
 * - Nothing else. Press center button (or Enter) to start.
 */
export function HomeHub() {
  const { goToBeat, soundEnabled } = useRetro();

  const handleStart = useCallback(() => {
    playSnap(soundEnabled);
    goToBeat(0);
  }, [goToBeat, soundEnabled]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleStart();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleStart]);

  return (
    <main className="relative flex h-screen w-screen flex-col items-center justify-center overflow-hidden bg-[#FFFFFF] px-6 text-center text-[#111111]">
      <ClickWheelPlayer mode="home" onStart={handleStart} />

      <h1 className="mt-9 max-w-[920px] text-[clamp(2rem,4.6vw,3.375rem)] font-bold leading-[1.16] tracking-[-0.02em] text-[#111111]">
        왜 완벽한 디지털 시대에 &lsquo;빛바랜 아날로그&rsquo;를 찾을까?
      </h1>

      <p className="mt-4 text-[1.0625rem] font-medium text-[#555555]">
        유혜진 · 유슈 · 왕유셩 — 2026
      </p>
    </main>
  );
}
