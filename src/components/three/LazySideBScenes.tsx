import React from 'react';
import { StudioObjectStage } from './StudioCanvas';
import {
  Mp3Player3D,
  RetroMeter3D,
  TactileDial3D,
  InstantCamera3D,
  PaletteFanDeck3D,
  RetroSlideSwitch3D,
  ThrottleLever3D,
  ReceiptPrinter3D,
  ReceiptLineItem,
} from './ModelsSideB';

export function Mp3PlayerScene({
  highlightedIndex,
  wheelAngle,
  onSelectIndex,
  onPlayIndex,
  onStepWheel,
}: {
  highlightedIndex: number;
  wheelAngle: number;
  onSelectIndex?: (idx: number) => void;
  onPlayIndex?: (idx: number) => void;
  onStepWheel?: (delta: number) => void;
}) {
  return (
    <StudioObjectStage
      slug="sideb-mp3-cover"
      cameraPosition={[0, 0.05, 5.2]}
      fov={32}
      margin={1.1}
      shadowY={-2.3}
      baseRotY={-0.06}
      baseRotX={0.03}
      invalidateKey={`${highlightedIndex}-${Math.round(wheelAngle)}`}
      className="h-full min-h-0 w-full"
    >
      <Mp3Player3D
        highlightedIndex={highlightedIndex}
        wheelAngle={wheelAngle}
        onSelectIndex={onSelectIndex}
        onPlayIndex={onPlayIndex}
        onStepWheel={onStepWheel}
      />
    </StudioObjectStage>
  );
}

export function RetroMeterScene({ score }: { score: number }) {
  return (
    <StudioObjectStage
      slug="sideb-retro-meter"
      cameraPosition={[0, 0.12, 4.7]}
      fov={32}
      margin={1.08}
      shadowY={-1.35}
      baseRotY={-0.05}
      baseRotX={0.04}
      invalidateKey={score.toFixed(3)}
      className="h-full min-h-0 w-full"
    >
      <RetroMeter3D score={score} />
    </StudioObjectStage>
  );
}

export function TactileDialScene({
  value,
  blindMode = false,
  onChangeValue,
}: {
  value: number;
  blindMode?: boolean;
  onChangeValue: (next: number) => void;
}) {
  return (
    <StudioObjectStage
      slug="sideb-tactile-dial"
      cameraPosition={[0, 0.12, 5.2]}
      fov={32}
      margin={1.1}
      shadowY={-1.5}
      baseRotY={0}
      baseRotX={0.04}
      disableTiltDrag
      frameloop="demand"
      invalidateKey={`${value}-${blindMode}`}
      className="h-full min-h-0 w-full"
    >
      <TactileDial3D value={value} blindMode={blindMode} onChangeValue={onChangeValue} />
    </StudioObjectStage>
  );
}

export function InstantCameraScene({
  photoSrc,
  shotCount,
  ejectProgress,
  floatProgress,
  developingPct,
  shakeImpulse,
  onShoot,
  onShake,
}: {
  photoSrc: string;
  shotCount: number;
  ejectProgress: number;
  floatProgress: number;
  developingPct: number;
  shakeImpulse: number;
  onShoot: () => void;
  onShake: () => void;
}) {
  const isAnimating =
    shotCount > 0 &&
    (ejectProgress < 1 || floatProgress < 1 || developingPct < 100 || shakeImpulse > 0);
  return (
    <StudioObjectStage
      slug="sideb-instant-camera"
      cameraPosition={[0, 0.14, 5.4]}
      fov={33}
      margin={1.12}
      shadowY={-1.55}
      baseRotY={0}
      baseRotX={0.03}
      invalidateKey={`${photoSrc.slice(-16)}-${shotCount}-${Math.round(ejectProgress * 20)}-${Math.round(floatProgress * 20)}-${Math.round(developingPct / 2)}-${shakeImpulse}`}
      frameloop={isAnimating ? 'always' : 'demand'}
      className="h-full min-h-0 w-full"
    >
      <InstantCamera3D
        photoSrc={photoSrc}
        shotCount={shotCount}
        ejectProgress={ejectProgress}
        floatProgress={floatProgress}
        developingPct={developingPct}
        shakeImpulse={shakeImpulse}
        onShoot={onShoot}
        onShake={onShake}
      />
    </StudioObjectStage>
  );
}

export function PaletteFanDeckScene({
  isOpen,
  selectedIndex,
  dialDragAngleRad = 0,
  isDraggingDial = false,
  openTimestamp = 0,
  onOpenFan,
  onSelectIndex,
  onDragDelta,
  onWheelStep,
}: {
  isOpen: boolean;
  selectedIndex: number | null;
  dialDragAngleRad?: number;
  isDraggingDial?: boolean;
  openTimestamp?: number;
  onOpenFan: () => void;
  onSelectIndex: (idx: number) => void;
  onDragDelta?: (dxPx: number, widthPx: number, isRelease: boolean) => void;
  onWheelStep?: (delta: number) => void;
}) {
  return (
    <StudioObjectStage
      slug="sideb-palette-fan"
      cameraPosition={[0, 0, 8.4]}
      fov={30}
      baseRotY={0}
      baseRotX={0}
      disableBounds
      disableTiltDrag
      shadowMode="none"
      frameloop="always"
      onCanvasDragDelta={onDragDelta}
      onCanvasWheelStep={onWheelStep}
      invalidateKey={`${isOpen}-${selectedIndex ?? 'none'}-${openTimestamp}`}
      className="h-full min-h-0 w-full"
    >
      <PaletteFanDeck3D
        isOpen={isOpen}
        selectedIndex={selectedIndex}
        dialDragAngleRad={dialDragAngleRad}
        isDraggingDial={isDraggingDial}
        openTimestamp={openTimestamp}
        onOpenFan={onOpenFan}
        onSelectIndex={onSelectIndex}
      />
    </StudioObjectStage>
  );
}

export function RetroSlideSwitchScene({
  retroOn,
  reducedMotion = false,
  onToggleRetro,
}: {
  retroOn: boolean;
  reducedMotion?: boolean;
  onToggleRetro: () => void;
}) {
  // Interactive drawn SVG switch rendered ONLY when WebGL is genuinely unavailable
  const svgSwitchFallback = (
    <button
      type="button"
      onClick={onToggleRetro}
      aria-label={`RETRO MODE ${retroOn ? 'ON' : 'OFF'}`}
      className="h-full w-full cursor-pointer transition-transform hover:scale-[1.03] active:scale-[0.98]"
    >
      <svg viewBox="0 0 220 196" className="h-full w-full drop-shadow-md" aria-hidden="true">
        <rect x="10" y="12" width="200" height="172" rx="22" fill="#F3ECE0" stroke="#46423C" strokeWidth="2.5" />
        <rect x="24" y="24" width="172" height="148" rx="14" fill="#DCDAD5" stroke="#8C8982" strokeWidth="2" />
        {[
          [38, 38],
          [182, 38],
          [38, 158],
          [182, 158],
        ].map(([cx, cy], i) => (
          <g key={i}>
            <circle cx={cx} cy={cy} r="5" fill="#B5B2AA" stroke="#6E6B64" strokeWidth="1.2" />
            <line x1={cx - 3} y1={cy - 1.5} x2={cx + 3} y2={cy + 1.5} stroke="#52504A" strokeWidth="1.2" />
          </g>
        ))}
        <text x="110" y="45" textAnchor="middle" fill="#4E4A44" fontSize="11" fontWeight="800" letterSpacing="1">
          RETRO MODE
        </text>
        <circle cx="110" cy="68" r="8" fill={retroOn ? '#FFA047' : '#3C332B'} stroke="#6E6B64" strokeWidth="2" />
        <rect x="46" y="92" width="128" height="36" rx="10" fill="#18181B" />
        <rect x="54" y="107" width="112" height="6" rx="3" fill={retroOn ? '#E87338' : '#C9632E'} />
        <g transform={`translate(${retroOn ? 64 : 0} 0)`}>
          <rect x="52" y="86" width="52" height="48" rx="9" fill="#D96831" stroke="#8A3B16" strokeWidth="2" />
          <rect x="68" y="96" width="3.5" height="28" rx="1.5" fill="#A44519" />
          <rect x="76.5" y="96" width="3.5" height="28" rx="1.5" fill="#A44519" />
          <rect x="85" y="96" width="3.5" height="28" rx="1.5" fill="#A44519" />
        </g>
        <text x="58" y="154" textAnchor="middle" fill={retroOn ? '#78746C' : '#1E1D1B'} fontSize="13" fontWeight="800">
          OFF
        </text>
        <text x="162" y="154" textAnchor="middle" fill={retroOn ? '#D95D24' : '#C96A38'} fontSize="13" fontWeight="800">
          ON
        </text>
      </svg>
    </button>
  );

  return (
    <StudioObjectStage
      slug="sideb-slide-switch"
      cameraPosition={[0, 0.04, 3.85]}
      fov={32}
      shadowMode="contact"
      shadowY={-0.86}
      baseRotY={0}
      baseRotX={0}
      disableBounds
      disableTiltDrag
      frameloop="always"
      invalidateKey={`${retroOn}`}
      fallback={svgSwitchFallback}
      className="h-full w-full"
    >
      <RetroSlideSwitch3D
        retroOn={retroOn}
        reducedMotion={reducedMotion}
        onToggleRetro={onToggleRetro}
      />
    </StudioObjectStage>
  );
}

export function ThrottleLeverScene({
  level,
  safetyOn,
  onChangeLevel,
}: {
  level: number;
  safetyOn: boolean;
  onChangeLevel: (next: number) => void;
}) {
  return (
    <StudioObjectStage
      slug="sideb-throttle-lever"
      cameraPosition={[0, 0.08, 5.6]}
      fov={32}
      margin={1.08}
      shadowY={-1.95}
      baseRotY={0}
      baseRotX={0.03}
      disableTiltDrag
      invalidateKey={`${level}-${safetyOn}`}
      className="h-full min-h-0 w-full"
    >
      <ThrottleLever3D level={level} safetyOn={safetyOn} onChangeLevel={onChangeLevel} />
    </StudioObjectStage>
  );
}

export function ReceiptPrinterScene({
  lines,
  skipSignal,
  printDone = true,
  torn,
  stamped,
  soundEnabled,
  reducedMotion,
  onPrintComplete,
  onTear,
  onReady,
  onFallback,
}: {
  lines: ReceiptLineItem[];
  skipSignal: number;
  printDone?: boolean;
  torn: boolean;
  stamped: boolean;
  soundEnabled: boolean;
  reducedMotion: boolean;
  onPrintComplete: () => void;
  onTear: () => void;
  onReady?: () => void;
  onFallback?: () => void;
}) {
  const tearGestureActive = printDone && !torn;
  return (
    <div className="pointer-events-none flex h-screen w-screen items-center justify-center bg-transparent">
      <StudioObjectStage
        slug="sideb-receipt-printer"
        cameraPosition={[0, 0.95, 10.2]}
        fov={32}
        maxDpr={2}
        shadowY={-1.36}
        baseRotY={0}
        baseRotX={0}
        disableTiltDrag
        disableBounds
        disablePointerEvents={!tearGestureActive}
        overlayZIndex={torn ? 5 : 25}
        frameloop={torn ? 'demand' : 'always'}
        invalidateKey={`${skipSignal}-${printDone}-${torn}-${stamped}`}
        onReady={onReady}
        onFallback={onFallback}
        fallback={<div className="h-full w-full" />}
        className={`h-[min(92vh,820px)] w-[min(92vw,920px)] ${
          tearGestureActive ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
      >
        <ReceiptPrinter3D
          lines={lines}
          skipSignal={skipSignal}
          torn={torn}
          stamped={stamped}
          soundEnabled={soundEnabled}
          reducedMotion={reducedMotion}
          onPrintComplete={onPrintComplete}
          onTear={onTear}
        />
      </StudioObjectStage>
    </div>
  );
}
