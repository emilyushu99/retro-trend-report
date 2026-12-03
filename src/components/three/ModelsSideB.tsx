import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import { BRAUN_MATERIALS } from './StudioCanvas';
import { playThermalTick, startThermalMotor } from '../../utils/sound';

export interface ResearchPalette {
  id: string;
  name: string;
  colors: [string, string, string, string, string];
}

export const RESEARCH_PALETTES: ResearchPalette[] = [
  {
    id: 'faded-film',
    name: '바랜 필름',
    colors: ['#E7D9C3', '#CDA6A0', '#A7AC91', '#91A8AB', '#746F68'],
  },
  {
    id: 'earth-70s',
    name: '1970s 어스톤',
    colors: ['#C36E3F', '#D1A34D', '#777C4E', '#795641', '#E9D9B9'],
  },
  {
    id: 'vintage-pastel',
    name: '빈티지 파스텔',
    colors: ['#A8C6CB', '#B9CFBD', '#E7BBA4', '#F0E5D2', '#D7AEB8'],
  },
  {
    id: 'vintage-print',
    name: '빈티지 인쇄',
    colors: ['#B88B45', '#B66E58', '#344D62', '#85865B', '#EAE0C8'],
  },
  {
    id: 'retro-digital',
    name: '레트로 디지털',
    colors: ['#25253E', '#735A9A', '#58BAC3', '#D579A5', '#F0D9A5'],
  },
];

/* ──────────────────────────────────────────────────────────────────────────
 * Helper: Safely create & dispose 2× crisp CanvasTexture with anisotropy 8
 * ────────────────────────────────────────────────────────────────────────── */
function useCanvasTexture(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  deps: unknown[]
): THREE.CanvasTexture {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    return tex;
  }, [width, height]);

  useEffect(() => {
    const canvas = texture.image as HTMLCanvasElement;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.save();
      draw(ctx, width, height);
      ctx.restore();
      texture.needsUpdate = true;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [texture, width, height, ...deps]);

  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  return texture;
}

/* ──────────────────────────────────────────────────────────────────────────
 * 1. Mp3Player3D (SIDE B Cover Hero) — High-Res Braun/TE Click-Wheel Player
 * ────────────────────────────────────────────────────────────────────────── */
const COVER_LCD_ROWS = [
  '1  언제 쓸까 — Fit Checker',
  '2  3가지 인사이트 — Tactile · Process · Personalization',
  '3  켜야 할 때, 꺼야 할 때 — ON/OFF · 안전장치',
  '4  영수증 · 결론',
];

export function Mp3Player3D({
  highlightedIndex = 0,
  wheelAngle = 0,
  onSelectIndex,
  onPlayIndex,
  onStepWheel,
}: {
  highlightedIndex?: number;
  wheelAngle?: number;
  onSelectIndex?: (idx: number) => void;
  onPlayIndex?: (idx: number) => void;
  onStepWheel?: (delta: number) => void;
}) {
  const wheelGroupRef = useRef<THREE.Group>(null);
  const targetRotZ = (-wheelAngle * Math.PI) / 180;

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (wheelGroupRef.current) {
      const next = THREE.MathUtils.damp(wheelGroupRef.current.rotation.z, targetRotZ, 12, dt);
      if (Math.abs(next - wheelGroupRef.current.rotation.z) > 0.0008) {
        wheelGroupRef.current.rotation.z = next;
        state.invalidate();
      }
    }
  });

  // 2× crisp LCD texture (1024×720)
  const lcdTex = useCanvasTexture(
    1024,
    720,
    (ctx, w, h) => {
      ctx.scale(2, 2);
      const sw = w / 2;
      const sh = h / 2;

      ctx.fillStyle = '#ECE6D6';
      ctx.fillRect(0, 0, sw, sh);

      ctx.fillStyle = '#1F2A6B';
      ctx.fillRect(0, 0, sw, 54);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 21px "Pretendard", "Helvetica Neue", sans-serif';
      ctx.textBaseline = 'middle';
      ctx.fillText('SIDE B · PLAYLIST', 20, 28);
      ctx.textAlign = 'right';
      ctx.fillText(`0${highlightedIndex + 1} / 04`, sw - 20, 28);
      ctx.textAlign = 'left';

      const rowH = 72;
      COVER_LCD_ROWS.forEach((label, i) => {
        const y = 62 + i * rowH;
        const active = i === highlightedIndex;
        if (active) {
          ctx.fillStyle = '#1F2A6B';
          ctx.fillRect(10, y, sw - 20, rowH - 8);
          ctx.fillStyle = '#FFFFFF';
        } else {
          ctx.fillStyle = i % 2 === 0 ? '#E4DEC9' : '#ECE6D6';
          ctx.fillRect(10, y, sw - 20, rowH - 8);
          ctx.fillStyle = '#1E1E1E';
        }
        ctx.font = active
          ? 'bold 20px "Pretendard", sans-serif'
          : '600 19px "Pretendard", sans-serif';
        const clipped = label.length > 26 ? `${label.slice(0, 25)}…` : label;
        ctx.fillText(clipped, 22, y + (rowH - 8) / 2);

        if (active) {
          ctx.textAlign = 'right';
          ctx.fillStyle = '#F4A94B';
          ctx.fillText('▶', sw - 24, y + (rowH - 8) / 2);
          ctx.textAlign = 'left';
        }
      });
    },
    [highlightedIndex]
  );

  return (
    <group rotation={[0.03, -0.06, 0]}>
      <RoundedBox args={[2.75, 4.3, 0.44]} radius={0.22} smoothness={8} castShadow receiveShadow>
        <meshStandardMaterial {...BRAUN_MATERIALS.bodyOffWhite} />
      </RoundedBox>
      <RoundedBox args={[2.66, 4.2, 0.14]} radius={0.2} smoothness={8} position={[0, 0, -0.18]}>
        <meshStandardMaterial {...BRAUN_MATERIALS.brushedAluminum} />
      </RoundedBox>

      {/* Top Hold Switch & Audio Jack */}
      <RoundedBox args={[0.44, 0.08, 0.12]} radius={0.03} smoothness={8} position={[-0.72, 2.17, 0]}>
        <meshStandardMaterial {...BRAUN_MATERIALS.accentOrange} />
      </RoundedBox>
      <mesh position={[0.72, 2.17, 0]}>
        <cylinderGeometry args={[0.1, 0.1, 0.06, 64]} />
        <meshStandardMaterial {...BRAUN_MATERIALS.charcoal} />
      </mesh>

      {/* Recessed Dark Charcoal LCD Bezel */}
      <RoundedBox args={[2.32, 1.68, 0.08]} radius={0.08} smoothness={8} position={[0, 1.02, 0.21]}>
        <meshStandardMaterial {...BRAUN_MATERIALS.charcoal} />
      </RoundedBox>

      {/* Live 2× Crisp Playlist Screen */}
      <mesh position={[0, 1.02, 0.26]}>
        <planeGeometry args={[2.14, 1.5]} />
        <meshBasicMaterial map={lcdTex} toneMapped={false} />
      </mesh>

      {/* Clickable Hit Strips Over 4 LCD Rows */}
      {[0, 1, 2, 3].map((rowIdx) => (
        <mesh
          key={rowIdx}
          position={[0, 1.38 - rowIdx * 0.31, 0.275]}
          onClick={(e) => {
            e.stopPropagation();
            if (rowIdx === highlightedIndex) {
              onPlayIndex?.(rowIdx);
            } else {
              onSelectIndex?.(rowIdx);
            }
          }}
        >
          <planeGeometry args={[2.08, 0.28]} />
          <meshBasicMaterial transparent opacity={0} />
        </mesh>
      ))}

      {/* Recessed Click Wheel Cavity (64 segments) */}
      <mesh position={[0, -0.88, 0.21]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.96, 0.98, 0.06, 64]} />
        <meshStandardMaterial {...BRAUN_MATERIALS.bodyWarmGray} />
      </mesh>

      {/* Rotating Tactile Click Wheel Ring */}
      <group ref={wheelGroupRef} position={[0, -0.88, 0.24]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.9, 0.92, 0.07, 64]} />
          <meshStandardMaterial color="#E6E2D8" roughness={0.36} metalness={0.06} />
        </mesh>
        <mesh position={[0, 0.68, 0.045]}>
          <sphereGeometry args={[0.045, 32, 32]} />
          <meshStandardMaterial {...BRAUN_MATERIALS.accentOrange} />
        </mesh>
      </group>

      {/* Clickable Wheel Direction Pads */}
      <mesh
        position={[-0.64, -0.88, 0.295]}
        onClick={(e) => {
          e.stopPropagation();
          onStepWheel?.(-1);
        }}
      >
        <circleGeometry args={[0.24, 64]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>
      <mesh
        position={[0.64, -0.88, 0.295]}
        onClick={(e) => {
          e.stopPropagation();
          onStepWheel?.(1);
        }}
      >
        <circleGeometry args={[0.24, 64]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>
      <mesh
        position={[0, -1.52, 0.295]}
        onClick={(e) => {
          e.stopPropagation();
          onPlayIndex?.(highlightedIndex);
        }}
      >
        <circleGeometry args={[0.24, 64]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>

      {/* Raised Center Play/Select Button */}
      <group
        position={[0, -0.88, 0.275]}
        onClick={(e) => {
          e.stopPropagation();
          onPlayIndex?.(highlightedIndex);
        }}
      >
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.34, 0.36, 0.09, 64]} />
          <meshStandardMaterial {...BRAUN_MATERIALS.bodyOffWhite} />
        </mesh>
        <mesh position={[0, 0, 0.05]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.11, 0.11, 0.025, 64]} />
          <meshStandardMaterial {...BRAUN_MATERIALS.accentOrange} />
        </mesh>
      </group>
    </group>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
 * 2. RetroMeter3D (Track 1 Fit Checker Hero) — High-Res VU Meter + Spring Overshoot
 * ────────────────────────────────────────────────────────────────────────── */
export function RetroMeter3D({ score = 0.5 }: { score?: number }) {
  const needleRef = useRef<THREE.Group>(null);
  const velRef = useRef<number>(0);
  const clamped = Math.max(0, Math.min(1, score));
  const targetRotZ = 0.92 - clamped * 1.84;

  // Real spring-damper physics so the needle overshoots and settles organically!
  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.04);
    const n = needleRef.current;
    if (!n) return;
    const diff = targetRotZ - n.rotation.z;
    if (Math.abs(diff) > 0.001 || Math.abs(velRef.current) > 0.002) {
      const stiffness = 135;
      const damping = 12.5;
      velRef.current += (diff * stiffness - velRef.current * damping) * dt;
      n.rotation.z += velRef.current * dt;
      state.invalidate();
    }
  });

  // 2× crisp VU faceplate (1536×920)
  const faceTex = useCanvasTexture(
    1536,
    920,
    (ctx, w, h) => {
      ctx.scale(2, 2);
      const sw = w / 2;
      const sh = h / 2;

      const grad = ctx.createRadialGradient(sw / 2, sh * 0.9, 40, sw / 2, sh * 0.6, sw * 0.65);
      grad.addColorStop(0, '#FFFDF6');
      grad.addColorStop(1, '#F1E4C6');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, sw, sh);

      ctx.strokeStyle = 'rgba(30,30,30,0.16)';
      ctx.lineWidth = 4;
      ctx.strokeRect(10, 10, sw - 20, sh - 20);

      const cx = sw / 2;
      const cy = sh * 0.92;
      const rOuter = 315;
      const rInner = 270;

      const zones = [
        { start: Math.PI + 0.52, end: Math.PI + 1.2, color: '#B84A39', label: '비권장', active: clamped < 0.34 },
        { start: Math.PI + 1.24, end: Math.PI + 1.9, color: '#C58A28', label: '부분 적용', active: clamped >= 0.34 && clamped < 0.67 },
        { start: Math.PI + 1.94, end: Math.PI + 2.62, color: '#3E7B4F', label: '권장', active: clamped >= 0.67 },
      ];

      zones.forEach((z) => {
        ctx.beginPath();
        ctx.arc(cx, cy, (rOuter + rInner) / 2, z.start, z.end);
        ctx.strokeStyle = z.color;
        ctx.lineWidth = z.active ? 26 : 16;
        ctx.stroke();

        const mid = (z.start + z.end) / 2;
        const lr = rOuter + 44;
        const lx = cx + Math.cos(mid) * lr;
        const ly = cy + Math.sin(mid) * lr;
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(mid + Math.PI / 2);
        ctx.fillStyle = z.active ? z.color : '#3E3A34';
        ctx.font = z.active
          ? '800 32px "Pretendard", sans-serif'
          : '700 27px "Pretendard", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(z.label, 0, 0);
        ctx.restore();
      });

      for (let i = 0; i <= 20; i++) {
        const t = i / 20;
        const ang = Math.PI + 0.52 + t * 2.1;
        const major = i % 5 === 0;
        const r1 = rInner - (major ? 22 : 12);
        const r2 = rInner - 2;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
        ctx.lineTo(cx + Math.cos(ang) * r2, cy + Math.sin(ang) * r2);
        ctx.strokeStyle = '#2B2620';
        ctx.lineWidth = major ? 4 : 2;
        ctx.stroke();
      }

      ctx.fillStyle = '#4A453E';
      ctx.font = '700 23px "Pretendard", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('RETRO FIT METER', cx, sh * 0.62);
    },
    [Math.round(clamped * 3)]
  );

  return (
    <group rotation={[0.06, 0, 0]}>
      <RoundedBox args={[3.4, 2.4, 1.2]} radius={0.14} smoothness={8} castShadow receiveShadow>
        <meshStandardMaterial {...BRAUN_MATERIALS.bodyOffWhite} />
      </RoundedBox>
      <RoundedBox args={[3.04, 1.84, 0.14]} radius={0.08} smoothness={8} position={[0, 0.1, 0.56]}>
        <meshStandardMaterial {...BRAUN_MATERIALS.charcoal} />
      </RoundedBox>
      <mesh position={[0, 0.1, 0.64]}>
        <planeGeometry args={[2.82, 1.66]} />
        <meshBasicMaterial map={faceTex} toneMapped={false} />
      </mesh>

      {/* Springy Physical Orange VU Needle */}
      <group position={[0, -0.58, 0.67]}>
        <group ref={needleRef} rotation={[0, 0, targetRotZ]}>
          <mesh position={[0, 0.62, 0]} castShadow>
            <boxGeometry args={[0.046, 1.24, 0.025]} />
            <meshStandardMaterial {...BRAUN_MATERIALS.accentOrange} />
          </mesh>
        </group>

        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.03]}>
          <cylinderGeometry args={[0.18, 0.21, 0.09, 64]} />
          <meshStandardMaterial {...BRAUN_MATERIALS.brushedAluminum} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.08]}>
          <cylinderGeometry args={[0.075, 0.075, 0.03, 64]} />
          <meshStandardMaterial {...BRAUN_MATERIALS.charcoal} />
        </mesh>
      </group>

      {/* Lower Brushed Aluminum Strip + 3 Zone LEDs */}
      <RoundedBox args={[3.04, 0.28, 0.08]} radius={0.03} smoothness={8} position={[0, -0.96, 0.59]}>
        <meshStandardMaterial {...BRAUN_MATERIALS.brushedAluminum} />
      </RoundedBox>
      {[
        { x: -0.9, active: clamped < 0.34, col: '#B84A39' },
        { x: 0, active: clamped >= 0.34 && clamped < 0.67, col: '#C58A28' },
        { x: 0.9, active: clamped >= 0.67, col: '#3E7B4F' },
      ].map((led, i) => (
        <mesh key={i} position={[led.x, -0.96, 0.65]}>
          <sphereGeometry args={[0.07, 32, 32]} />
          <meshStandardMaterial
            color={led.active ? led.col : '#555555'}
            emissive={led.active ? led.col : '#000000'}
            emissiveIntensity={led.active ? 1.3 : 0}
          />
        </mesh>
      ))}
    </group>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
 * 3. TactileDial3D (Track 2-1 Hero)
 *    - Circular pointer drag on 3D knob (10 detents)
 *    - 10-segment glowing 3D LED ring around knob
 *    - Pulsing 3D Braun speaker grille beside knob (pulses stronger with volume)
 *    - Optional blindMode frosted cover hiding the faceplate numbers
 * ────────────────────────────────────────────────────────────────────────── */
export function TactileDial3D({
  value = 3,
  blindMode = false,
  onChangeValue,
}: {
  value?: number;
  blindMode?: boolean;
  onChangeValue?: (next: number) => void;
}) {
  const knobRef = useRef<THREE.Group>(null);
  const wooferRef = useRef<THREE.Mesh>(null);
  const draggingRef = useRef<boolean>(false);
  const pulseEnergyRef = useRef<number>(1);
  const clamped = Math.max(1, Math.min(10, value));
  // 1 -> +135deg (bottom-left), 10 -> -135deg (bottom-right)
  const targetRotZ = ((135 - ((clamped - 1) / 9) * 270) * Math.PI) / 180;

  useEffect(() => {
    pulseEnergyRef.current = 1;
  }, [clamped]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    let dirty = false;

    if (knobRef.current) {
      const next = THREE.MathUtils.damp(knobRef.current.rotation.z, targetRotZ, 18, dt);
      if (Math.abs(next - knobRef.current.rotation.z) > 0.0008) {
        knobRef.current.rotation.z = next;
        dirty = true;
      }
    }

    // Speaker cone thumps in response to dial adjustments, then settles cleanly to rest
    if (wooferRef.current && pulseEnergyRef.current > 0.01) {
      pulseEnergyRef.current = Math.max(0, pulseEnergyRef.current - dt * 1.15);
      const amp = (0.015 + (clamped / 10) * 0.085) * pulseEnergyRef.current;
      const freq = 10 + clamped * 1.4;
      const pulse = Math.sin(state.clock.elapsedTime * freq) * amp;
      wooferRef.current.position.z = 0.29 + Math.max(0, pulse);
      const sc = 1 + pulse * 0.55;
      wooferRef.current.scale.set(sc, sc, 1);
      dirty = true;
    } else if (wooferRef.current && wooferRef.current.position.z !== 0.29) {
      wooferRef.current.position.z = 0.29;
      wooferRef.current.scale.set(1, 1, 1);
    }

    if (dirty) state.invalidate();
  });

  // Map 3D local hit point (x, y) around knob center to step 1..10
  const mapPointToStep = (localX: number, localY: number) => {
    const angDeg = (Math.atan2(localY, localX) * 180) / Math.PI; // -180..180, 0=right, 90=up
    // Convert so bottom-left (225deg / -135deg) is 0 and sweeps clockwise 270deg to -45deg
    let cwFromStart = (225 - angDeg + 360) % 360;
    if (cwFromStart > 315) cwFromStart = 0; // dead zone bottom-left clamp
    if (cwFromStart > 270) cwFromStart = 270; // dead zone bottom-right clamp
    const step = Math.round((cwFromStart / 270) * 9) + 1;
    return Math.max(1, Math.min(10, step));
  };

  // 2× crisp dial faceplate (1024×1024)
  const plateTex = useCanvasTexture(
    1024,
    1024,
    (ctx, w, h) => {
      ctx.scale(2, 2);
      const sw = w / 2;
      const sh = h / 2;

      ctx.fillStyle = '#EAE6DC';
      ctx.fillRect(0, 0, sw, sh);

      const cx = sw / 2;
      const cy = sh / 2;
      ctx.beginPath();
      ctx.arc(cx, cy, 224, 0, Math.PI * 2);
      ctx.fillStyle = '#E0DDD5';
      ctx.fill();
      ctx.strokeStyle = 'rgba(30,30,30,0.16)';
      ctx.lineWidth = 4;
      ctx.stroke();

      for (let idx = 0; idx < 10; idx++) {
        const deg = 225 - (idx / 9) * 270;
        const rad = (-deg * Math.PI) / 180;
        const num = idx + 1;
        const isCurrent = num === clamped;
        const isTarget = num === 7;
        const rx = cx + Math.cos(rad) * 194;
        const ry = cy + Math.sin(rad) * 194;

        ctx.fillStyle = blindMode
          ? '#A8A399'
          : isCurrent
            ? '#C36E3F'
            : isTarget
              ? '#3E7B4F'
              : '#1E1E1E';
        ctx.font =
          isCurrent || isTarget
            ? '800 34px "Pretendard", sans-serif'
            : '700 28px "Pretendard", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(blindMode ? '•' : String(num), rx, ry);
      }

      ctx.fillStyle = '#4A453E';
      ctx.font = '800 22px "Pretendard", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(blindMode ? 'BLIND MODE' : 'VOLUME · DRAG', cx, sh - 38);
    },
    [clamped, blindMode]
  );

  // Speaker perforated Braun grille texture (2× 512×1024)
  const speakerTex = useCanvasTexture(
    512,
    1024,
    (ctx, w, h) => {
      ctx.fillStyle = '#E5E0D5';
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = '#2A2926';
      const cols = 10;
      const rows = 20;
      const padX = 56;
      const padY = 88;
      const stepX = (w - padX * 2) / (cols - 1);
      const stepY = (h - padY * 2) / (rows - 1);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          ctx.beginPath();
          ctx.arc(padX + c * stepX, padY + r * stepY, 12, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    },
    []
  );

  return (
    <group rotation={[0.14, 0, 0]}>
      {/* LEFT UNIT: 10-Detent Rotary Knob + 10-Segment 3D LED Ring */}
      <group position={[-0.78, 0, 0]}>
        <RoundedBox args={[2.68, 2.68, 0.56]} radius={0.18} smoothness={8} castShadow receiveShadow>
          <meshStandardMaterial {...BRAUN_MATERIALS.bodyOffWhite} />
        </RoundedBox>
        <mesh position={[0, 0, 0.286]}>
          <planeGeometry args={[2.46, 2.46]} />
          <meshBasicMaterial map={plateTex} toneMapped={false} />
        </mesh>

        {/* 10-Segment 3D LED Ring around knob */}
        {Array.from({ length: 10 }).map((_, idx) => {
          const deg = 225 - (idx / 9) * 270;
          const rad = (deg * Math.PI) / 180;
          const num = idx + 1;
          const lit = !blindMode && num <= clamped;
          const isSeven = num === 7;
          const col = lit ? (isSeven ? '#3E7B4F' : '#C36E3F') : '#66625B';
          return (
            <mesh
              key={num}
              position={[Math.cos(rad) * 0.84, Math.sin(rad) * 0.84, 0.305]}
            >
              <sphereGeometry args={[0.048, 24, 24]} />
              <meshStandardMaterial
                color={col}
                emissive={lit ? col : '#000000'}
                emissiveIntensity={lit ? 1.45 : 0}
                roughness={0.3}
              />
            </mesh>
          );
        })}

        {/* Invisible circular drag-capture pad across knob & dial */}
        <mesh
          position={[0, 0, 0.62]}
          onPointerDown={(e) => {
            e.stopPropagation();
            draggingRef.current = true;
            (e.target as HTMLElement | null)?.setPointerCapture?.(e.pointerId);
            const local = e.object.worldToLocal(e.point.clone());
            const step = mapPointToStep(local.x, local.y);
            if (step !== clamped) onChangeValue?.(step);
          }}
          onPointerMove={(e) => {
            if (!draggingRef.current) return;
            e.stopPropagation();
            const local = e.object.worldToLocal(e.point.clone());
            const step = mapPointToStep(local.x, local.y);
            if (step !== clamped) onChangeValue?.(step);
          }}
          onPointerUp={(e) => {
            draggingRef.current = false;
            try {
              (e.target as HTMLElement | null)?.releasePointerCapture?.(e.pointerId);
            } catch {
              // ignore
            }
          }}
          onPointerLeave={() => {
            draggingRef.current = false;
          }}
        >
          <circleGeometry args={[1.18, 64]} />
          <meshBasicMaterial transparent opacity={0} />
        </mesh>

        {/* Tactile Rotating Knob (64 segments) */}
        <group ref={knobRef} position={[0, 0, 0.3]} rotation={[0, 0, targetRotZ]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.24]} castShadow>
            <cylinderGeometry args={[0.68, 0.74, 0.48, 64]} />
            <meshStandardMaterial {...BRAUN_MATERIALS.charcoal} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.49]} castShadow>
            <cylinderGeometry args={[0.6, 0.62, 0.06, 64]} />
            <meshStandardMaterial {...BRAUN_MATERIALS.brushedAluminum} />
          </mesh>
          <RoundedBox args={[0.1, 0.36, 0.08]} radius={0.03} smoothness={8} position={[0, 0.32, 0.54]}>
            <meshStandardMaterial {...BRAUN_MATERIALS.accentOrange} />
          </RoundedBox>
        </group>

        {/* Frosted Cover Over Dial Numbers when Blind Mode is active */}
        {blindMode && (
          <mesh position={[0, 0, 0.34]}>
            <ringGeometry args={[0.78, 1.2, 64]} />
            <meshPhysicalMaterial
              color="#F5F3EE"
              transparent
              opacity={0.86}
              roughness={0.82}
              metalness={0.0}
            />
          </mesh>
        )}
      </group>

      {/* RIGHT UNIT: Pulsing Braun 3D Speaker beside the knob */}
      <group position={[1.48, 0, 0]}>
        <RoundedBox args={[1.38, 2.68, 0.56]} radius={0.16} smoothness={8} castShadow receiveShadow>
          <meshStandardMaterial {...BRAUN_MATERIALS.bodyOffWhite} />
        </RoundedBox>
        <mesh position={[0, 0, 0.285]}>
          <planeGeometry args={[1.18, 2.42]} />
          <meshBasicMaterial map={speakerTex} toneMapped={false} />
        </mesh>
        {/* Pulsing 3D Speaker Woofer Cone & Orange Acoustic Ring */}
        <mesh ref={wooferRef} position={[0, 0, 0.29]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.42, 0.48, 0.08, 64]} />
          <meshStandardMaterial
            color="#2B2A28"
            emissive="#C36E3F"
            emissiveIntensity={0.08 + (clamped / 10) * 0.45}
            roughness={0.45}
            metalness={0.15}
          />
        </mesh>
        <mesh position={[0, 0, 0.34]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.44, 0.025, 24, 64]} />
          <meshStandardMaterial {...BRAUN_MATERIALS.accentOrange} />
        </mesh>
      </group>
    </group>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
 * 4. InstantCamera3D (Track 2-2 Hero) — High-Res 3D Polaroid Camera & Print
 * ────────────────────────────────────────────────────────────────────────── */
export function InstantCamera3D({
  photoSrc,
  shotCount = 0,
  ejectProgress = 0,
  floatProgress = 0,
  developingPct = 0,
  shakeImpulse = 0,
  onShoot,
  onShake,
}: {
  photoSrc: string;
  shotCount?: number;
  ejectProgress?: number;
  floatProgress?: number;
  developingPct?: number;
  shakeImpulse?: number;
  onShoot?: () => void;
  onShake?: () => void;
}) {
  const cameraGroupRef = useRef<THREE.Group>(null);
  const flashMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const polaroidRef = useRef<THREE.Group>(null);
  const recoilRef = useRef<number>(0);
  const flashRef = useRef<number>(0);
  const prevShotRef = useRef<number>(shotCount);
  const dragXRef = useRef<number | null>(null);

  const [loadedImg, setLoadedImg] = useState<HTMLImageElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (!cancelled) setLoadedImg(img);
    };
    img.src = photoSrc;
    return () => {
      cancelled = true;
    };
  }, [photoSrc]);

  useEffect(() => {
    if (shotCount > prevShotRef.current) {
      recoilRef.current = 1;
      flashRef.current = 1;
      prevShotRef.current = shotCount;
    }
  }, [shotCount]);

  // 2× crisp Polaroid texture (1024×1240)
  const polaroidTex = useCanvasTexture(
    1024,
    1240,
    (ctx, w, h) => {
      ctx.scale(2, 2);
      const sw = w / 2;
      const sh = h / 2;

      ctx.fillStyle = '#FAF8F3';
      ctx.fillRect(0, 0, sw, sh);
      ctx.strokeStyle = 'rgba(30,30,30,0.16)';
      ctx.lineWidth = 4;
      ctx.strokeRect(2, 2, sw - 4, sh - 4);

      const pad = 34;
      const box = sw - pad * 2;
      const t = Math.max(0, Math.min(1, developingPct / 100));

      ctx.fillStyle = '#2B332C';
      ctx.fillRect(pad, pad, box, box);

      if (loadedImg && t > 0.02) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(pad, pad, box, box);
        ctx.clip();

        const iw = loadedImg.naturalWidth || loadedImg.width || 400;
        const ih = loadedImg.naturalHeight || loadedImg.height || 400;
        const scale = Math.max(box / iw, box / ih);
        const dw = iw * scale;
        const dh = ih * scale;
        const dx = pad + (box - dw) / 2;
        const dy = pad + (box - dh) / 2;

        ctx.globalAlpha = Math.min(1, 0.1 + t * 0.9);
        ctx.filter = `brightness(${(0.25 + t * 0.75).toFixed(2)}) sepia(${(0.16 * t).toFixed(2)}) contrast(1.04)`;
        ctx.drawImage(loadedImg, dx, dy, dw, dh);
        ctx.filter = 'none';

        const leak = ctx.createRadialGradient(pad + 40, pad + 50, 10, pad + 40, pad + 50, 260);
        leak.addColorStop(0, `rgba(255, 166, 92, ${(0.22 * t).toFixed(2)})`);
        leak.addColorStop(1, 'rgba(255, 166, 92, 0)');
        ctx.globalAlpha = 1;
        ctx.fillStyle = leak;
        ctx.fillRect(pad, pad, box, box);

        if (developingPct > 50) {
          ctx.fillStyle = '#FF9248';
          ctx.font = 'bold 24px "Galmuri11", monospace';
          ctx.textAlign = 'right';
          ctx.fillText("'26 11 25", pad + box - 14, pad + box - 16);
          ctx.textAlign = 'left';
        }
        ctx.restore();
      }

      if (developingPct >= 100) {
        ctx.fillStyle = '#2B2620';
        ctx.font = 'italic 600 28px "Pretendard", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText("'26.11.25 오늘의 한 장", sw / 2, pad + box + (sh - (pad + box)) / 2 + 4);
      } else if (shotCount > 0) {
        ctx.fillStyle = '#5A554E';
        ctx.font = '600 21px "Pretendard", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(
          `현상 중… ${Math.round(developingPct)}% (좌우로 흔들어 보세요)`,
          sw / 2,
          pad + box + (sh - (pad + box)) / 2 + 4
        );
      }
    },
    [loadedImg, Math.round(developingPct / 2), shotCount]
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    let dirty = false;

    if (recoilRef.current > 0.005) {
      recoilRef.current = THREE.MathUtils.damp(recoilRef.current, 0, 10, dt);
      if (cameraGroupRef.current) {
        cameraGroupRef.current.position.z = -recoilRef.current * 0.22;
        cameraGroupRef.current.rotation.x = 0.1 + recoilRef.current * 0.08;
      }
      dirty = true;
    }
    if (flashRef.current > 0.005) {
      flashRef.current = THREE.MathUtils.damp(flashRef.current, 0, 8, dt);
      if (flashMatRef.current) {
        flashMatRef.current.emissiveIntensity = flashRef.current * 4.5;
      }
      dirty = true;
    }

    if (polaroidRef.current && shotCount > 0) {
      const tEject = Math.max(0, Math.min(1, ejectProgress));
      const tFloat = Math.max(0, Math.min(1, floatProgress));
      const wobble =
        tEject > 0 && tEject < 1
          ? Math.sin(state.clock.elapsedTime * 32) * 0.028
          : shakeImpulse > 0
            ? Math.sin(state.clock.elapsedTime * 42) * 0.14
            : 0;

      const slotX = -0.95;
      const slotY = -0.76;
      const slotZ = 0.35 + tEject * 1.15;

      const landX = 1.38;
      const landY = 0.06;
      const landZ = 0.78;

      const px = THREE.MathUtils.lerp(slotX, landX, tFloat);
      const py = THREE.MathUtils.lerp(slotY, landY, tFloat) + Math.sin(tFloat * Math.PI) * 0.28;
      const pz = THREE.MathUtils.lerp(slotZ, landZ, tFloat);

      const rx = THREE.MathUtils.lerp(-Math.PI / 2, 0.04, tFloat);
      const ry = THREE.MathUtils.lerp(0, -0.18, tFloat);
      const rz = wobble + THREE.MathUtils.lerp(0, -0.04, tFloat);
      const sc = THREE.MathUtils.lerp(0.86, 1.34, tFloat);

      polaroidRef.current.position.set(px, py, pz);
      polaroidRef.current.rotation.set(rx, ry, rz);
      polaroidRef.current.scale.setScalar(sc);
      dirty = true;
    }

    if (dirty) state.invalidate();
  });

  return (
    <group>
      <group
        ref={cameraGroupRef}
        position={[-0.95, 0, 0]}
        rotation={[0.1, 0.14, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onShoot?.();
        }}
      >
        <RoundedBox args={[2.46, 2.15, 1.44]} radius={0.14} smoothness={8} castShadow receiveShadow>
          <meshStandardMaterial {...BRAUN_MATERIALS.bodyOffWhite} />
        </RoundedBox>
        <RoundedBox
          args={[2.48, 0.58, 1.66]}
          radius={0.1}
          smoothness={8}
          position={[0, -0.82, 0.12]}
          castShadow
        >
          <meshStandardMaterial {...BRAUN_MATERIALS.bodyWarmGray} />
        </RoundedBox>
        <mesh position={[0, -0.02, 0.735]}>
          <boxGeometry args={[0.14, 1.4, 0.02]} />
          <meshStandardMaterial {...BRAUN_MATERIALS.accentOrange} />
        </mesh>

        <group position={[0, 0.16, 0.75]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.54, 0.6, 0.32, 64]} />
            <meshStandardMaterial {...BRAUN_MATERIALS.charcoal} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.15]}>
            <cylinderGeometry args={[0.4, 0.4, 0.1, 64]} />
            <meshStandardMaterial {...BRAUN_MATERIALS.brushedAluminum} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.19]}>
            <cylinderGeometry args={[0.32, 0.32, 0.06, 64]} />
            <meshPhysicalMaterial {...BRAUN_MATERIALS.darkGlass} />
          </mesh>
        </group>

        <RoundedBox args={[0.42, 0.3, 0.12]} radius={0.04} smoothness={8} position={[-0.76, 0.66, 0.72]}>
          <meshStandardMaterial {...BRAUN_MATERIALS.charcoal} />
        </RoundedBox>

        <RoundedBox args={[0.56, 0.28, 0.12]} radius={0.04} smoothness={8} position={[0.72, 0.66, 0.72]}>
          <meshStandardMaterial
            ref={flashMatRef}
            color="#FAF8F3"
            emissive="#FFFDF5"
            emissiveIntensity={0}
            roughness={0.2}
            metalness={0.15}
          />
        </RoundedBox>

        <mesh position={[-0.84, 0.02, 0.82]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.23, 0.25, 0.2, 64]} />
          <meshStandardMaterial {...BRAUN_MATERIALS.accentOrange} />
        </mesh>

        <mesh position={[0, -0.78, 0.96]}>
          <boxGeometry args={[1.66, 0.09, 0.08]} />
          <meshStandardMaterial {...BRAUN_MATERIALS.charcoal} />
        </mesh>
      </group>

      <group
        ref={polaroidRef}
        visible={shotCount > 0}
        position={[1.38, 0.06, 0.78]}
        onPointerDown={(e) => {
          e.stopPropagation();
          dragXRef.current = e.clientX;
        }}
        onPointerMove={(e) => {
          if (dragXRef.current === null || developingPct >= 100) return;
          if (Math.abs(e.clientX - dragXRef.current) > 14) {
            dragXRef.current = e.clientX;
            onShake?.();
          }
        }}
        onPointerUp={() => {
          dragXRef.current = null;
        }}
      >
        <RoundedBox args={[1.62, 1.96, 0.045]} radius={0.015} smoothness={8} castShadow receiveShadow>
          <meshStandardMaterial color="#FAF8F3" roughness={0.42} />
        </RoundedBox>
        <mesh position={[0, 0, 0.026]}>
          <planeGeometry args={[1.58, 1.92]} />
          <meshBasicMaterial map={polaroidTex} toneMapped={false} />
        </mesh>
      </group>

      {shotCount === 0 && (
        <mesh position={[1.4, 0, 0]} visible={false}>
          <boxGeometry args={[1.6, 2.0, 0.2]} />
          <meshBasicMaterial />
        </mesh>
      )}
    </group>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
 * 5. PaletteFanDeck3D (Track 2-3 Hero — Revision 25)
 *    - Straight-on front view (no tilt/skew), single shared pivot at bottom-center
 *    - Brass rivet (#B08D57, metalness 0.9, roughness 0.3) attached to same pivot group
 *    - 5 identical 1:2.6 portrait cards (#FBF8F1 paper, roughness 0.85), rounded corners,
 *      horizontal palette name printed at top + 5 crisp color chips + bottom eyelet hole
 *    - Starts CLOSED (0° stack); opens symmetrically (-36°, -18°, 0°, +18°, +36°)
 *      with 60ms stagger; selected card glides to 0° & slides UP +18% with lift shadow;
 *      hover lifts +4%; smooth useFrame THREE.MathUtils.damp (never React prop jumps)
 * ────────────────────────────────────────────────────────────────────────── */
const FAN_CARD_W = 1.0;
const FAN_CARD_H = 2.6; // exact 1:2.6 portrait ratio
const FAN_CARD_T = 0.008; // thin cardstock edge
const FAN_CARD_RADIUS = 0.075;
const FAN_HOLE_OFFSET_Y = 0.16; // bottom-center rivet hole sits at local (0, 0)
const FAN_Z_STEP = 0.012; // > FAN_CARD_T so adjacent cards never z-fight
const FAN_OPEN_ANGLES_RAD = [
  (36 * Math.PI) / 180,
  (18 * Math.PI) / 180,
  0,
  (-18 * Math.PI) / 180,
  (-36 * Math.PI) / 180,
] as const;
const FAN_SIDE_ANGLES_RAD = [
  (36 * Math.PI) / 180,
  (18 * Math.PI) / 180,
  (-18 * Math.PI) / 180,
  (-36 * Math.PI) / 180,
] as const;

function createRoundedCardShape(): THREE.Shape {
  const s = new THREE.Shape();
  const halfW = FAN_CARD_W / 2;
  const bottomY = -FAN_HOLE_OFFSET_Y;
  const topY = FAN_CARD_H - FAN_HOLE_OFFSET_Y;
  const r = FAN_CARD_RADIUS;

  s.moveTo(-halfW + r, bottomY);
  s.lineTo(halfW - r, bottomY);
  s.quadraticCurveTo(halfW, bottomY, halfW, bottomY + r);
  s.lineTo(halfW, topY - r);
  s.quadraticCurveTo(halfW, topY, halfW - r, topY);
  s.lineTo(-halfW + r, topY);
  s.quadraticCurveTo(-halfW, topY, -halfW, topY - r);
  s.lineTo(-halfW, bottomY + r);
  s.quadraticCurveTo(-halfW, bottomY, -halfW + r, bottomY);
  return s;
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function PaletteBlade({
  palette,
  idx,
  isOpen,
  selectedIndex,
  openTimestamp,
  cardGeometry,
  shadowTexture,
  onActivate,
}: {
  palette: ResearchPalette;
  idx: number;
  isOpen: boolean;
  selectedIndex: number | null;
  openTimestamp: number;
  cardGeometry: THREE.ExtrudeGeometry;
  shadowTexture: THREE.CanvasTexture;
  onActivate: () => void;
}) {
  const rotGroupRef = useRef<THREE.Group>(null);
  const slideGroupRef = useRef<THREE.Group>(null);
  const shadowMatRef = useRef<THREE.MeshBasicMaterial>(null);

  const [hovered, setHovered] = useState(false);

  const isOpenRef = useRef(isOpen);
  isOpenRef.current = isOpen;
  const selectedIndexRef = useRef(selectedIndex);
  selectedIndexRef.current = selectedIndex;
  const openTimestampRef = useRef(openTimestamp);
  openTimestampRef.current = openTimestamp;
  const hoveredRef = useRef(hovered);
  hoveredRef.current = hovered;

  const currentRotRef = useRef(0);
  const currentLiftRef = useRef(0);
  const currentZRef = useRef(idx * FAN_Z_STEP);
  const currentShadowOpRef = useRef(0);

  // Initialize exact closed starting transform once on mount (never via reactive JSX props)
  useEffect(() => {
    if (rotGroupRef.current) {
      rotGroupRef.current.rotation.set(0, 0, 0);
      rotGroupRef.current.position.set(0, 0, idx * FAN_Z_STEP);
    }
    if (slideGroupRef.current) {
      slideGroupRef.current.position.set(0, 0, 0);
    }
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [idx]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const rotG = rotGroupRef.current;
    const slideG = slideGroupRef.current;
    if (!rotG || !slideG) return;

    const openNow = isOpenRef.current;
    const selIdx = selectedIndexRef.current;
    const isHov = hoveredRef.current;
    const isSel = openNow && selIdx === idx;

    // 60ms staggered opening from card 0 -> card 4
    const elapsedOpenMs = performance.now() - openTimestampRef.current;
    const spreadReady = openNow && elapsedOpenMs >= idx * 60;

    let targetRot = 0;
    if (spreadReady) {
      if (selIdx === null) {
        targetRot = FAN_OPEN_ANGLES_RAD[idx] ?? 0;
      } else if (idx === selIdx) {
        targetRot = 0;
      } else {
        // Remaining 4 cards spread symmetrically on both sides of the centered card
        const slot = idx < selIdx ? idx : idx - 1;
        targetRot = FAN_SIDE_ANGLES_RAD[slot] ?? 0;
      }
    }

    // Selected card slides UP out of the fan by ~18% of its height; hovered card lifts ~4%
    const targetLift = isSel
      ? FAN_CARD_H * 0.18 + (isHov ? FAN_CARD_H * 0.018 : 0)
      : isHov
        ? FAN_CARD_H * 0.04
        : 0;

    // Small z-step between stacked cards; selected card steps cleanly in front of other cards (still behind brass rivet)
    const targetZ = isSel ? 0.064 : idx * FAN_Z_STEP;
    const targetShadowOp = isSel ? 0.28 : isHov ? 0.1 : 0;

    currentRotRef.current = THREE.MathUtils.damp(currentRotRef.current, targetRot, 11, dt);
    currentLiftRef.current = THREE.MathUtils.damp(currentLiftRef.current, targetLift, 11, dt);
    currentZRef.current = THREE.MathUtils.damp(currentZRef.current, targetZ, 12, dt);
    currentShadowOpRef.current = THREE.MathUtils.damp(
      currentShadowOpRef.current,
      targetShadowOp,
      10,
      dt
    );

    rotG.rotation.z = currentRotRef.current;
    rotG.position.z = currentZRef.current;
    slideG.position.y = currentLiftRef.current;

    if (shadowMatRef.current) {
      shadowMatRef.current.opacity = currentShadowOpRef.current;
    }
  });

  // 2× crisp front print (520 × 1352) matching exact 1:2.6 portrait aspect ratio
  const cardTex = useCanvasTexture(
    520,
    1352,
    (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      ctx.save();
      ctx.scale(2, 2);
      const sw = w / 2; // 260
      const sh = h / 2; // 676
      const rad = (FAN_CARD_RADIUS / FAN_CARD_W) * sw; // ~19.5

      drawRoundedRectPath(ctx, 1, 1, sw - 2, sh - 2, rad);
      ctx.clip();

      // Off-white paper stock (#FBF8F1)
      ctx.fillStyle = '#FBF8F1';
      ctx.fillRect(0, 0, sw, sh);

      // Subtle paper border
      drawRoundedRectPath(ctx, 1.5, 1.5, sw - 3, sh - 3, rad);
      ctx.strokeStyle = 'rgba(38, 32, 26, 0.16)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Palette NAME printed horizontally at the top — always clear & readable
      ctx.fillStyle = '#1E1E1E';
      ctx.font = '800 24px "Pretendard", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(palette.name, sw / 2, 38);

      // Crisp hairline divider beneath title
      ctx.fillStyle = 'rgba(30, 30, 30, 0.14)';
      ctx.fillRect(18, 62, sw - 36, 1.5);

      // 5 color chips stacked neatly down the card
      const chipX = 18;
      const chipW = sw - 36;
      const chipH = 92;
      const chipGap = 10;
      const startY = 76;

      palette.colors.slice(0, 5).forEach((hex, cIdx) => {
        const y = startY + cIdx * (chipH + chipGap);
        ctx.fillStyle = hex;
        ctx.fillRect(chipX, y, chipW, chipH);

        ctx.strokeStyle = 'rgba(0, 0, 0, 0.14)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(chipX + 0.5, y + 0.5, chipW - 1, chipH - 1);
      });

      // Bottom-center punched rivet eyelet (aligned with local y = 0 at FAN_HOLE_OFFSET_Y above bottom)
      const holeCy = sh - (FAN_HOLE_OFFSET_Y / FAN_CARD_H) * sh;
      ctx.beginPath();
      ctx.arc(sw / 2, holeCy, 11.5, 0, Math.PI * 2);
      ctx.fillStyle = '#D9D2C4';
      ctx.fill();
      ctx.strokeStyle = 'rgba(52, 42, 30, 0.32)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(sw / 2, holeCy, 7.5, 0, Math.PI * 2);
      ctx.fillStyle = '#8F877B';
      ctx.fill();

      ctx.restore();
    },
    [palette.id]
  );

  const faceCenterY = FAN_CARD_H / 2 - FAN_HOLE_OFFSET_Y;

  return (
    <group ref={rotGroupRef}>
      <group
        ref={slideGroupRef}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setHovered(false);
          document.body.style.cursor = 'auto';
        }}
        onClick={(e) => {
          e.stopPropagation();
          onActivate();
        }}
      >
        {/* Subtle lift shadow behind the card when pulled out / hovered */}
        <mesh position={[0, faceCenterY - 0.04, -0.002]}>
          <planeGeometry args={[FAN_CARD_W * 1.18, FAN_CARD_H * 1.07]} />
          <meshBasicMaterial
            ref={shadowMatRef}
            map={shadowTexture}
            transparent
            opacity={0}
            depthWrite={false}
          />
        </mesh>

        {/* Rounded-corner off-white cardstock body (#FBF8F1, roughness 0.85) with origin at rivet hole */}
        <mesh geometry={cardGeometry}>
          <meshStandardMaterial color="#FBF8F1" roughness={0.85} metalness={0} />
        </mesh>

        {/* Crisp 2× front graphic face (horizontal title + 5 chips + bottom eyelet) */}
        <mesh position={[0, faceCenterY, FAN_CARD_T + 0.0007]}>
          <planeGeometry args={[FAN_CARD_W, FAN_CARD_H]} />
          <meshStandardMaterial
            map={cardTex}
            roughness={0.85}
            metalness={0}
            transparent
            alphaTest={0.05}
            polygonOffset
            polygonOffsetFactor={-1}
          />
        </mesh>
      </group>
    </group>
  );
}

export function PaletteFanDeck3D({
  isOpen = false,
  selectedIndex = null,
  dialDragAngleRad = 0,
  isDraggingDial = false,
  openTimestamp = 0,
  onOpenFan,
  onSelectIndex,
}: {
  isOpen?: boolean;
  selectedIndex?: number | null;
  dialDragAngleRad?: number;
  isDraggingDial?: boolean;
  openTimestamp?: number;
  onOpenFan?: () => void;
  onSelectIndex?: (index: number) => void;
}) {
  const pivotGroupRef = useRef<THREE.Group>(null);
  const dialAngleRef = useRef(dialDragAngleRad);
  dialAngleRef.current = dialDragAngleRad;
  const isDraggingRef = useRef(isDraggingDial);
  isDraggingRef.current = isDraggingDial;
  const currentDialRotRef = useRef(0);

  // Shared rounded cardstock geometry (disposed on unmount)
  const cardGeometry = useMemo(() => {
    const shape = createRoundedCardShape();
    return new THREE.ExtrudeGeometry(shape, {
      depth: FAN_CARD_T,
      bevelEnabled: false,
      curveSegments: 16,
    });
  }, []);

  // Soft rectangular drop-shadow texture for lifted/pulled-out cards
  const shadowTexture = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 256;
    const ctx = c.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, 128, 256);
      ctx.save();
      ctx.filter = 'blur(12px)';
      ctx.fillStyle = 'rgba(20, 16, 12, 0.72)';
      drawRoundedRectPath(ctx, 18, 16, 92, 224, 14);
      ctx.fill();
      ctx.restore();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  useEffect(() => {
    return () => {
      cardGeometry.dispose();
      shadowTexture.dispose();
    };
  }, [cardGeometry, shadowTexture]);

  // Smooth continuous 1:1 dial rotation of the entire pivot group
  useFrame((_, delta) => {
    const g = pivotGroupRef.current;
    if (!g) return;
    const dt = Math.min(delta, 0.05);
    const lambda = isDraggingRef.current ? 24 : 11;
    currentDialRotRef.current = THREE.MathUtils.damp(
      currentDialRotRef.current,
      dialAngleRef.current,
      lambda,
      dt
    );
    g.rotation.z = currentDialRotRef.current;
  });

  return (
    /* ONE SHARED PIVOT GROUP at bottom-center of fan — every card AND the brass rivet share origin (0, 0) */
    <group ref={pivotGroupRef} position={[0, -1.35, 0]}>
      {RESEARCH_PALETTES.map((palette, idx) => (
        <PaletteBlade
          key={palette.id}
          palette={palette}
          idx={idx}
          isOpen={isOpen}
          selectedIndex={selectedIndex}
          openTimestamp={openTimestamp}
          cardGeometry={cardGeometry}
          shadowTexture={shadowTexture}
          onActivate={() => {
            if (!isOpen) {
              onOpenFan?.();
            } else {
              onSelectIndex?.(idx);
            }
          }}
        />
      ))}

      {/* Brass Rivet (short cylinder + domed cap, #B08D57, metalness 0.9, roughness 0.3) pinned at exact pivot (0, 0) in front of all cards */}
      <group
        position={[0, 0, 0.082]}
        onClick={(e) => {
          e.stopPropagation();
          if (!isOpen) onOpenFan?.();
        }}
      >
        {/* Brass collar / short cylinder shank */}
        <mesh position={[0, 0, -0.012]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.078, 0.084, 0.024, 48]} />
          <meshStandardMaterial color="#B08D57" metalness={0.9} roughness={0.3} />
        </mesh>
        {/* Domed brass cap */}
        <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.42, 1]}>
          <sphereGeometry args={[0.078, 36, 20, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
          <meshStandardMaterial color="#B08D57" metalness={0.9} roughness={0.3} />
        </mesh>
      </group>
    </group>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
 * 6. RetroSlideSwitch3D (Track 3-1 Standalone 3D Switch — Revision 23 PBR)
 *    - Outer frame: matte cream plastic (#E9E4DA, roughness 0.65, metalness 0)
 *    - Inner plate: brushed steel (#B9BCC0, metalness 0.85, roughness 0.35) + brushed normalMap
 *    - Engraved "RETRO MODE", "OFF", "ON" sharp 2× transparent overlay
 *    - Darker steel slotted corner screws
 *    - Black rubber track (roughness 0.8) + slightly emissive orange fill line when ON
 *    - Glossy orange clearcoat knob (#C8642E, roughness 0.3, clearcoat 0.6) with 3 recessed grip ridges
 *    - Glass dome amber LED with subtle warm bloom when ON, dark amber when OFF
 * ────────────────────────────────────────────────────────────────────────── */
export function RetroSlideSwitch3D({
  retroOn,
  reducedMotion = false,
  onToggleRetro,
}: {
  retroOn: boolean;
  reducedMotion?: boolean;
  onToggleRetro: () => void;
}) {
  const knobGroupRef = useRef<THREE.Group>(null);
  const knobXRef = useRef<number>(retroOn ? 0.24 : -0.24);
  const knobVelRef = useRef<number>(0);
  const knobZRef = useRef<number>(0.18);
  const [switchHovered, setSwitchHovered] = useState<boolean>(false);
  const draggingSwitchRef = useRef<boolean>(false);
  const dragStartXRef = useRef<number>(0);
  const dragMovedRef = useRef<boolean>(false);
  const retroOnRef = useRef<boolean>(retroOn);
  const onToggleRef = useRef(onToggleRetro);
  retroOnRef.current = retroOn;
  onToggleRef.current = onToggleRetro;

  useEffect(() => {
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, []);

  // Drag left/right on the 3D switch knob to toggle
  useEffect(() => {
    const onMove = (ev: PointerEvent) => {
      if (!draggingSwitchRef.current) return;
      const dx = ev.clientX - dragStartXRef.current;
      if (Math.abs(dx) > 6) dragMovedRef.current = true;
      const base = retroOnRef.current ? 0.24 : -0.24;
      knobXRef.current = Math.max(-0.26, Math.min(0.26, base + dx * 0.0055));
    };
    const onUp = (ev: PointerEvent) => {
      if (!draggingSwitchRef.current) return;
      draggingSwitchRef.current = false;
      const dx = ev.clientX - dragStartXRef.current;
      if (!dragMovedRef.current) {
        onToggleRef.current();
      } else {
        const shouldBeOn = retroOnRef.current ? dx > -16 : dx > 16;
        if (shouldBeOn !== retroOnRef.current) {
          onToggleRef.current();
        }
      }
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, []);

  // Procedural brushed-line normal map for brushed steel inner plate
  const brushedNormalMap = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = 'rgb(128,128,255)';
      ctx.fillRect(0, 0, 256, 256);
      for (let y = 0; y < 256; y += 2) {
        const wave = Math.sin(y * 1.7) * 14 + Math.cos(y * 3.1) * 8;
        const g = Math.max(96, Math.min(160, Math.round(128 + wave)));
        ctx.fillStyle = `rgb(128,${g},255)`;
        ctx.fillRect(0, y, 256, 1);
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 3);
    return tex;
  }, []);

  useEffect(() => {
    return () => {
      brushedNormalMap.dispose();
    };
  }, [brushedNormalMap]);

  // Sharp 2× transparent engraved text texture ("RETRO MODE", "OFF", "ON") overlaid on brushed steel
  const engravedTextTex = useCanvasTexture(
    1024,
    880,
    (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);

      // Subtle engraved border groove
      ctx.strokeStyle = 'rgba(30,32,36,0.22)';
      ctx.lineWidth = 4;
      ctx.strokeRect(14, 14, w - 28, h - 28);

      // Crisp engraved "RETRO MODE"
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '800 54px "Pretendard", sans-serif';
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.fillText('RETRO MODE', w / 2, 118);
      ctx.fillStyle = '#25272B';
      ctx.fillText('RETRO MODE', w / 2, 115);

      // Crisp engraved "OFF" & "ON"
      ctx.font = '900 72px "Pretendard", sans-serif';
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.fillText('OFF', 162, 731);
      ctx.fillStyle = retroOn ? '#5A5D63' : '#18191C';
      ctx.fillText('OFF', 162, 728);

      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.fillText('ON', w - 162, 731);
      ctx.fillStyle = retroOn ? '#C8521A' : '#8A4826';
      ctx.fillText('ON', w - 162, 728);
    },
    [retroOn]
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    let dirty = false;
    const targetX = retroOn ? 0.24 : -0.24;
    const targetZ = switchHovered || draggingSwitchRef.current ? 0.225 : 0.18;

    if (!draggingSwitchRef.current) {
      if (reducedMotion) {
        if (Math.abs(knobXRef.current - targetX) > 0.0005) {
          knobXRef.current = targetX;
          knobVelRef.current = 0;
          dirty = true;
        }
      } else {
        const stiffness = 240;
        const damping = 18;
        const force = (targetX - knobXRef.current) * stiffness;
        knobVelRef.current = (knobVelRef.current + force * dt) * Math.exp(-damping * dt);
        knobXRef.current += knobVelRef.current * dt;
        if (Math.abs(targetX - knobXRef.current) > 0.0008 || Math.abs(knobVelRef.current) > 0.002) {
          dirty = true;
        } else {
          knobXRef.current = targetX;
          knobVelRef.current = 0;
        }
      }
    } else {
      dirty = true;
    }

    const nextZ = THREE.MathUtils.damp(knobZRef.current, targetZ, 18, dt);
    if (Math.abs(nextZ - knobZRef.current) > 0.0006) {
      knobZRef.current = nextZ;
      dirty = true;
    }

    if (knobGroupRef.current) {
      knobGroupRef.current.position.x = knobXRef.current;
      knobGroupRef.current.position.z = knobZRef.current;
    }
    if (dirty) state.invalidate();
  });

  const cornerScrews: Array<[number, number]> = [
    [-0.56, 0.46],
    [0.56, 0.46],
    [-0.56, -0.46],
    [0.56, -0.46],
  ];

  return (
    <group
      position={[0, 0.06, 0]}
      rotation={[0.04, -0.09, 0]}
      onPointerOver={(e) => {
        e.stopPropagation();
        setSwitchHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        setSwitchHovered(false);
        if (!draggingSwitchRef.current) document.body.style.cursor = 'auto';
      }}
      onPointerDown={(e) => {
        e.stopPropagation();
        draggingSwitchRef.current = true;
        dragMovedRef.current = false;
        dragStartXRef.current = e.clientX;
      }}
    >
      {/* Outer Frame: Matte Cream Plastic (#E9E4DA, roughness 0.65, metalness 0) */}
      <RoundedBox args={[1.68, 1.48, 0.17]} radius={0.14} smoothness={8} castShadow receiveShadow>
        <meshStandardMaterial color="#E9E4DA" roughness={0.65} metalness={0} />
      </RoundedBox>

      {/* Inner Plate: Brushed Steel (#B9BCC0, metalness 0.85, roughness 0.35) + brushed normalMap */}
      <RoundedBox
        args={[1.44, 1.24, 0.08]}
        radius={0.1}
        smoothness={8}
        position={[0, 0, 0.08]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          color="#B9BCC0"
          metalness={0.85}
          roughness={0.35}
          normalMap={brushedNormalMap}
          normalScale={new THREE.Vector2(0.28, 0.28)}
        />
      </RoundedBox>

      {/* Sharp 2× Engraved Text Overlay ("RETRO MODE", "OFF", "ON") */}
      <mesh position={[0, 0, 0.123]}>
        <planeGeometry args={[1.32, 1.12]} />
        <meshBasicMaterial map={engravedTextTex} transparent depthWrite={false} toneMapped={false} />
      </mesh>

      {/* 4 Darker Steel Corner Screws with Recessed Slot */}
      {cornerScrews.map(([sx, sy], idx) => (
        <group key={idx} position={[sx, sy, 0.126]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.044, 0.044, 0.02, 24]} />
            <meshStandardMaterial color="#5E6168" roughness={0.32} metalness={0.88} />
          </mesh>
          <mesh position={[0, 0, 0.011]} rotation={[0, 0, 0.52]}>
            <boxGeometry args={[0.062, 0.012, 0.006]} />
            <meshStandardMaterial color="#1B1D21" roughness={0.8} metalness={0.2} />
          </mesh>
        </group>
      ))}

      {/* Round Metallic LED Bezel Ring */}
      <mesh position={[0, 0.23, 0.125]}>
        <torusGeometry args={[0.082, 0.018, 16, 32]} />
        <meshStandardMaterial color="#6C7077" roughness={0.28} metalness={0.86} />
      </mesh>

      {/* Inner LED Core + Outer Glass Dome (Emissive Amber + Subtle Bloom when ON; Dark Amber when OFF) */}
      <group position={[0, 0.23, 0.125]}>
        <mesh>
          <sphereGeometry args={[0.056, 28, 28]} />
          <meshStandardMaterial
            color={retroOn ? '#FFA83B' : '#4A2B12'}
            emissive={retroOn ? '#FF8A1E' : '#1A0B03'}
            emissiveIntensity={retroOn ? 2.4 : 0.08}
            roughness={0.22}
          />
        </mesh>
        {/* Clear Glass Dome */}
        <mesh>
          <sphereGeometry args={[0.068, 32, 32]} />
          <meshPhysicalMaterial
            color={retroOn ? '#FFD8A3' : '#6A4728'}
            roughness={0.08}
            metalness={0}
            clearcoat={1}
            clearcoatRoughness={0.06}
            transparent
            opacity={0.42}
          />
        </mesh>
        {/* Subtle Warm Amber Bloom Halo when ON */}
        {retroOn && (
          <mesh position={[0, 0, 0.02]}>
            <circleGeometry args={[0.15, 28]} />
            <meshBasicMaterial
              color="#FF9C38"
              transparent
              opacity={0.28}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        )}
      </group>

      {/* Track: Black Rubber (roughness 0.8) */}
      <RoundedBox
        args={[0.96, 0.36, 0.07]}
        radius={0.065}
        smoothness={8}
        position={[0, -0.1, 0.105]}
        receiveShadow
      >
        <meshStandardMaterial color="#18191C" roughness={0.8} metalness={0.04} />
      </RoundedBox>

      {/* Orange Fill Line Inside Track (slightly emissive when ON) */}
      <mesh position={[0, -0.1, 0.142]}>
        <planeGeometry args={[0.84, 0.064]} />
        <meshStandardMaterial
          color={retroOn ? '#E87338' : '#9E4B22'}
          emissive={retroOn ? '#FF6A22' : '#000000'}
          emissiveIntensity={retroOn ? 0.6 : 0}
          roughness={0.42}
        />
      </mesh>

      {/* Glossy Orange Plastic Knob (#C8642E, roughness 0.3, clearcoat 0.6) with 3 Recessed Grip Ridges */}
      <group ref={knobGroupRef} position={[retroOn ? 0.24 : -0.24, -0.1, 0.18]}>
        <RoundedBox args={[0.42, 0.44, 0.22]} radius={0.075} smoothness={8} castShadow receiveShadow>
          <meshPhysicalMaterial
            color={switchHovered ? '#D8723B' : '#C8642E'}
            roughness={0.3}
            metalness={0.02}
            clearcoat={0.6}
            clearcoatRoughness={0.18}
          />
        </RoundedBox>
        {/* 3 Recessed Grip Channels on Knob Front Face */}
        {[-0.088, 0, 0.088].map((rx) => (
          <group key={rx} position={[rx, 0, 0.106]}>
            {/* Dark recessed groove */}
            <mesh position={[0, 0, 0.002]}>
              <boxGeometry args={[0.028, 0.25, 0.012]} />
              <meshStandardMaterial color="#7C3412" roughness={0.65} metalness={0.05} />
            </mesh>
            {/* Subtle highlight lip on groove right edge */}
            <mesh position={[0.016, 0, 0.005]}>
              <boxGeometry args={[0.006, 0.25, 0.004]} />
              <meshStandardMaterial color="#E68B56" roughness={0.35} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
 * 7. ThrottleLever3D (Track 3-2 UX 안전장치 Hero — Revision 14)
 *    Big 3D Industrial Throttle Lever "RETRO LEVEL" (0 -> 100)
 *    Painted red "안전선" at 60. Drag handle vertically to push retro intensity!
 * ────────────────────────────────────────────────────────────────────────── */
export function ThrottleLever3D({
  level = 20,
  safetyOn = false,
  onChangeLevel,
}: {
  level?: number;
  safetyOn?: boolean;
  onChangeLevel?: (next: number) => void;
}) {
  const { gl } = useThree();
  const handleGroupRef = useRef<THREE.Group>(null);
  const draggingRef = useRef<boolean>(false);
  const dragStartYRef = useRef<number>(0);
  const dragStartLevelRef = useRef<number>(level);
  const onChangeRef = useRef(onChangeLevel);
  onChangeRef.current = onChangeLevel;

  const clamped = Math.max(0, Math.min(100, level));
  // Track runs from y = -1.15 (0) to y = +1.15 (100)
  const targetY = -1.15 + (clamped / 100) * 2.3;
  const overLimit = clamped > 60 && !safetyOn;

  useEffect(() => {
    const handleWindowMove = (ev: PointerEvent) => {
      if (!draggingRef.current) return;
      const dy = dragStartYRef.current - ev.clientY; // drag up = positive
      const trackPx = Math.max(150, gl.domElement.clientHeight * 0.56);
      const next = Math.max(
        0,
        Math.min(100, Math.round(dragStartLevelRef.current + (dy / trackPx) * 100))
      );
      onChangeRef.current?.(next);
    };
    const handleWindowUp = () => {
      draggingRef.current = false;
    };
    window.addEventListener('pointermove', handleWindowMove);
    window.addEventListener('pointerup', handleWindowUp);
    window.addEventListener('pointercancel', handleWindowUp);
    return () => {
      window.removeEventListener('pointermove', handleWindowMove);
      window.removeEventListener('pointerup', handleWindowUp);
      window.removeEventListener('pointercancel', handleWindowUp);
    };
  }, [gl.domElement]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (handleGroupRef.current) {
      const nextY = THREE.MathUtils.damp(handleGroupRef.current.position.y, targetY - 0.1, 18, dt);
      if (Math.abs(nextY - handleGroupRef.current.position.y) > 0.001) {
        handleGroupRef.current.position.y = nextY;
        state.invalidate();
      }
    }
  });

  const mapLocalYToLevel = (localY: number) => {
    const t = (localY + 1.15) / 2.3;
    return Math.max(0, Math.min(100, Math.round(t * 100)));
  };

  // 2× crisp industrial console faceplate (1280×1536)
  const consoleTex = useCanvasTexture(
    1280,
    1536,
    (ctx, w, h) => {
      ctx.scale(2, 2);
      const sw = w / 2;
      const sh = h / 2;

      ctx.fillStyle = '#DCD7CC';
      ctx.fillRect(0, 0, sw, sh);

      ctx.fillStyle = '#1F2A6B';
      ctx.fillRect(28, 26, sw - 56, 72);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 32px "Pretendard", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('RETRO LEVEL', sw / 2, 62);

      const trackTop = 148;
      const trackBottom = 648;
      const trackH = trackBottom - trackTop;

      const safeY = trackBottom - 0.6 * trackH;
      ctx.fillStyle = safetyOn ? 'rgba(62, 123, 79, 0.14)' : 'rgba(184, 74, 57, 0.18)';
      ctx.fillRect(42, trackTop, sw - 84, safeY - trackTop);

      ctx.strokeStyle = safetyOn ? '#3E7B4F' : '#C73427';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(40, safeY);
      ctx.lineTo(sw - 40, safeY);
      ctx.stroke();

      ctx.fillStyle = safetyOn ? '#2B623B' : '#C73427';
      ctx.font = '800 28px "Pretendard", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(safetyOn ? '🛡 안전장치 ON' : '▲ 안전선 (60)', 48, safeY - 22);

      for (let v = 0; v <= 100; v += 10) {
        const y = trackBottom - (v / 100) * trackH;
        const major = v % 20 === 0;
        ctx.strokeStyle = v > 60 && !safetyOn ? '#B84A39' : '#2B2620';
        ctx.lineWidth = major ? 5 : 2.5;
        ctx.beginPath();
        ctx.moveTo(150, y);
        ctx.lineTo(major ? 215 : 192, y);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(sw - 150, y);
        ctx.lineTo(sw - (major ? 215 : 192), y);
        ctx.stroke();

        if (major) {
          ctx.fillStyle = v > 60 && !safetyOn ? '#B84A39' : '#1E1E1E';
          ctx.font = '800 28px "Galmuri11", monospace';
          ctx.textAlign = 'right';
          ctx.fillText(String(v), 132, y + 2);
          ctx.textAlign = 'left';
          ctx.fillText(String(v), sw - 132, y + 2);
        }
      }

      ctx.fillStyle = '#1E1E1E';
      ctx.fillRect(140, 678, sw - 280, 64);
      ctx.fillStyle = safetyOn ? '#5CE085' : overLimit ? '#FF6B5B' : '#F4A94B';
      ctx.font = '800 34px "Galmuri11", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`${clamped}%`, sw / 2, 712);
    },
    [clamped, safetyOn, overLimit]
  );

  const beginDrag = (clientY: number, initialLevel: number, pointerId?: number) => {
    draggingRef.current = true;
    dragStartYRef.current = clientY;
    dragStartLevelRef.current = initialLevel;
    if (pointerId !== undefined) {
      try {
        gl.domElement.setPointerCapture(pointerId);
      } catch {
        // ignore
      }
    }
  };

  return (
    <group rotation={[0.08, -0.06, 0]}>
      <RoundedBox args={[3.1, 3.65, 0.78]} radius={0.14} smoothness={8} castShadow receiveShadow>
        <meshStandardMaterial color="#8F918C" roughness={0.42} metalness={0.35} />
      </RoundedBox>
      <RoundedBox args={[2.86, 3.4, 0.08]} radius={0.08} smoothness={8} position={[0, 0, 0.37]}>
        <meshStandardMaterial color="#DCD7CC" roughness={0.5} />
      </RoundedBox>
      <mesh position={[0, 0, 0.415]}>
        <planeGeometry args={[2.78, 3.32]} />
        <meshBasicMaterial map={consoleTex} toneMapped={false} />
      </mesh>

      <RoundedBox args={[0.36, 2.48, 0.14]} radius={0.06} smoothness={8} position={[0, -0.1, 0.41]}>
        <meshStandardMaterial {...BRAUN_MATERIALS.charcoal} />
      </RoundedBox>

      <mesh position={[1.12, 1.38, 0.46]}>
        <sphereGeometry args={[0.11, 32, 32]} />
        <meshStandardMaterial
          color={safetyOn ? '#3E7B4F' : overLimit ? '#D63B2F' : '#E09F3E'}
          emissive={safetyOn ? '#3E7B4F' : overLimit ? '#D63B2F' : '#E09F3E'}
          emissiveIntensity={1.6}
        />
      </mesh>

      {/* Full-track click + drag plane */}
      <mesh
        position={[0, -0.1, 0.72]}
        onPointerDown={(e) => {
          e.stopPropagation();
          const local = e.object.worldToLocal(e.point.clone());
          const clickedLevel = mapLocalYToLevel(local.y);
          onChangeLevel?.(clickedLevel);
          beginDrag(e.clientY, clickedLevel, e.pointerId);
        }}
      >
        <planeGeometry args={[2.2, 2.8]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>

      {/* Chunky Physical 3D Throttle T-Bar Handle (also directly draggable!) */}
      <group
        ref={handleGroupRef}
        position={[0, targetY - 0.1, 0.45]}
        onPointerDown={(e) => {
          e.stopPropagation();
          beginDrag(e.clientY, clamped, e.pointerId);
        }}
      >
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.2]} castShadow>
          <cylinderGeometry args={[0.095, 0.11, 0.46, 64]} />
          <meshStandardMaterial {...BRAUN_MATERIALS.brushedAluminum} />
        </mesh>
        <RoundedBox
          args={[1.44, 0.38, 0.36]}
          radius={0.12}
          smoothness={8}
          position={[0, 0, 0.46]}
          castShadow
        >
          <meshStandardMaterial
            color={safetyOn ? '#2F6F44' : overLimit ? '#C73427' : '#C36E3F'}
            roughness={0.32}
            metalness={0.1}
          />
        </RoundedBox>
        <mesh position={[0, 0, 0.65]}>
          <boxGeometry args={[0.88, 0.045, 0.02]} />
          <meshStandardMaterial color="#FAF8F3" roughness={0.3} />
        </mesh>
      </group>
    </group>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
 * 8. ReceiptPrinter3D (Track 4 Pure-White Smooth ASMR Ending — Revision 15)
 *    - Camera STAYS STILL (no panning up); whole printer sits cleanly in lower ~35%
 *    - Full receipt drawn ONCE into 2× CanvasTexture (1024×2048, anisotropy 8)
 *    - Smooth delta-time feed inside useFrame (~13.5s) with subtle 80ms section pauses,
 *      tiny ±0.5px printer body motor vibration, and continuous soft thermal sound
 *    - Paper rises straight up ~55% of screen height; older top lines gently curl
 *      backward and roll away behind the printer so newest lines stay flat & crisp!
 *    - Dragging end down tears paper off -> floats flat & large toward stationary camera!
 * ────────────────────────────────────────────────────────────────────────── */
export interface ReceiptLineItem {
  left: string;
  right: string;
  tag: string;
}

const RIBBON_ROWS = 48;
const PAPER_WIDTH = 2.68;
const TOTAL_PAPER_LEN = 5.1;
const CURL_RADIUS = 0.44;
// Section break progress points where subtle 80ms eased pause occurs
const SECTION_PAUSES = [0.16, 0.3, 0.44, 0.58, 0.72, 0.86];

export function ReceiptPrinter3D({
  lines,
  skipSignal = 0,
  torn = false,
  stamped = false,
  soundEnabled = false,
  reducedMotion = false,
  onPrintComplete,
  onTear,
}: {
  lines: ReceiptLineItem[];
  skipSignal?: number;
  torn?: boolean;
  stamped?: boolean;
  soundEnabled?: boolean;
  reducedMotion?: boolean;
  onPrintComplete?: () => void;
  onTear?: () => void;
}) {
  const { gl, size, viewport } = useThree();
  const rootGroupRef = useRef<THREE.Group>(null);
  const printerBodyRef = useRef<THREE.Group>(null);
  const paperMeshRef = useRef<THREE.Mesh>(null);
  const ledMatRef = useRef<THREE.MeshStandardMaterial>(null);

  const feedRef = useRef<number>(reducedMotion ? 1 : 0.01);
  const completedRef = useRef<boolean>(reducedMotion);
  const pauseTimerRef = useRef<number>(0);
  const nextPauseIdxRef = useRef<number>(0);
  const dragStartYRef = useRef<number | null>(null);
  const pullOffsetRef = useRef<number>(0);

  const onCompleteRef = useRef(onPrintComplete);
  onCompleteRef.current = onPrintComplete;
  const onTearRef = useRef(onTear);
  onTearRef.current = onTear;
  const soundEnabledRef = useRef(soundEnabled);
  soundEnabledRef.current = soundEnabled;

  // Responsive scale so printer is ~30vw wide (max 460px) and paper is always <= 50vh!
  const pxPerUnit = Math.max(1, size.width / Math.max(0.1, viewport.width));
  const targetPrinterPx = Math.min(460, Math.max(260, size.width * 0.3));
  const targetPrinterWorldW = targetPrinterPx / pxPerUnit;
  const printerScale = Math.min(1.0, Math.max(0.62, targetPrinterWorldW / 3.55));
  // Ensure paper apex (flatH + CURL_RADIUS) * printerScale <= 0.47 * viewport.height (< 50vh)
  const maxLocalPaperH = (viewport.height * 0.47) / printerScale;
  const flatVisibleH = Math.max(1.45, Math.min(2.6, maxLocalPaperH - CURL_RADIUS));
  // Anchor printer base cleanly in lower part of screen so body + shadow are fully visible
  const baseAnchorY = -1.32 + 0.62 * printerScale;

  // Dynamic subdivided ribbon geometry updated smoothly in useFrame (no GC, zero NaN)
  const ribbonGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(PAPER_WIDTH, 1, 1, RIBBON_ROWS);
    return geo;
  }, []);

  useEffect(() => {
    return () => {
      ribbonGeo.dispose();
    };
  }, [ribbonGeo]);

  // Skip trigger jumps feed directly to 1.0
  useEffect(() => {
    if (skipSignal > 0) {
      feedRef.current = 1;
      if (!completedRef.current) {
        completedRef.current = true;
        onCompleteRef.current?.();
      }
    }
  }, [skipSignal]);

  // Soft continuous thermal motor audio while actively feeding
  const motorRef = useRef<{ setPaused: (p: boolean) => void; stop: () => void } | null>(null);
  useEffect(() => {
    if (reducedMotion || completedRef.current || torn) return;
    const motor = startThermalMotor(soundEnabled);
    motorRef.current = motor;
    return () => {
      motor.stop();
      motorRef.current = null;
    };
  }, [soundEnabled, reducedMotion, torn]);

  // Global pointer listeners so dragging the receipt downward to tear never drops out
  useEffect(() => {
    const onMove = (ev: PointerEvent) => {
      if (dragStartYRef.current === null || !completedRef.current || torn) return;
      const dy = ev.clientY - dragStartYRef.current; // dragging down > 0
      pullOffsetRef.current = Math.max(-0.26, Math.min(0.08, -dy * 0.004));
      if (dy > 36) {
        dragStartYRef.current = null;
        pullOffsetRef.current = 0;
        onTearRef.current?.();
      }
    };
    const onUp = () => {
      dragStartYRef.current = null;
      pullOffsetRef.current = 0;
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [torn]);

  // Draw the FULL receipt ONCE into one tall 2× CanvasTexture (1024×2048, anisotropy 8)
  const receiptTex = useCanvasTexture(
    1024,
    2048,
    (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(14, 14);
      ctx.lineTo(w - 14, 14);
      ctx.lineTo(w - 14, h - 14);
      ctx.lineTo(14, h - 14);
      ctx.closePath();
      ctx.fillStyle = '#FBF9F4';
      ctx.fill();
      ctx.strokeStyle = 'rgba(20,20,20,0.16)';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.clip();

      // Subtle thermal paper grain lines
      ctx.fillStyle = 'rgba(0,0,0,0.014)';
      for (let sy = 18; sy < h - 36; sy += 12) {
        ctx.fillRect(14, sy, w - 28, 2);
      }

      // Header
      ctx.fillStyle = '#111111';
      ctx.font = '800 62px "Galmuri11", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('★ YOUR RETRO RECEIPT ★', w / 2, 114);

      ctx.fillStyle = '#4A4640';
      ctx.font = '700 34px "Pretendard", sans-serif';
      ctx.fillText('RETRO TREND 2026 · 유혜진 · 유슈 · 왕유셩', w / 2, 178);

      ctx.setLineDash([14, 10]);
      ctx.strokeStyle = '#222222';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(52, 224);
      ctx.lineTo(w - 52, 224);
      ctx.stroke();
      ctx.setLineDash([]);

      // Session rows
      let y = 312;
      lines.forEach((row) => {
        ctx.textAlign = 'left';
        ctx.fillStyle = '#111111';
        ctx.font = '700 44px "Pretendard", sans-serif';
        ctx.fillText(row.left, 52, y);

        ctx.textAlign = 'right';
        ctx.fillStyle = row.right === '건너뜀' ? '#6B665E' : '#1F2A6B';
        ctx.font = '800 44px "Galmuri11", "Pretendard", monospace';
        ctx.fillText(row.right, w - 52, y);

        // Dotted leader
        ctx.font = '700 44px "Pretendard", sans-serif';
        const leftW = ctx.measureText(row.left).width;
        ctx.font = '800 44px "Galmuri11", "Pretendard", monospace';
        const rightW = ctx.measureText(row.right).width;
        const dotStart = 52 + leftW + 18;
        const dotEnd = w - 52 - rightW - 18;
        if (dotEnd > dotStart + 24) {
          ctx.setLineDash([6, 12]);
          ctx.strokeStyle = '#888279';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(dotStart, y - 6);
          ctx.lineTo(dotEnd, y - 6);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        if (row.tag) {
          ctx.textAlign = 'left';
          ctx.fillStyle = '#C36E3F';
          ctx.font = '700 32px "Pretendard", sans-serif';
          ctx.fillText(`→ ${row.tag}`, 60, y + 48);
        }
        y += 154;
      });

      // TOTAL summary
      ctx.setLineDash([14, 10]);
      ctx.strokeStyle = '#222222';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(52, y - 16);
      ctx.lineTo(w - 52, y - 16);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.textAlign = 'center';
      ctx.fillStyle = '#111111';
      ctx.font = '800 44px "Pretendard", sans-serif';
      ctx.fillText('TOTAL: 이 웹사이트 자체가', w / 2, y + 54);
      ctx.fillText('레트로 인사이트의 실험이었습니다.', w / 2, y + 116);

      // Stamp area kept empty while printing; HTML receipt card handles post-tear stamp cleanly
      if (stamped && !torn) {
        ctx.save();
        ctx.translate(w / 2, h - 270);
        ctx.rotate(-0.11);
        ctx.beginPath();
        ctx.arc(0, 0, 152, 0, Math.PI * 2);
        ctx.strokeStyle = '#B84A39';
        ctx.lineWidth = 11;
        ctx.stroke();
        ctx.restore();
      }

      ctx.restore();
    },
    [JSON.stringify(lines), torn, stamped]
  );

  // Smooth constant-speed delta-time feed + backward curl (<50vh) + gentle motor vibration
  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const isFeeding = feedRef.current < 1 && !torn;

    // 1. Advance paper feed at steady speed (~13.0s total) with subtle 80ms eased section pauses
    let speedFactor = 0;
    if (isFeeding) {
      if (pauseTimerRef.current > 0) {
        pauseTimerRef.current = Math.max(0, pauseTimerRef.current - dt);
        const pauseNorm = pauseTimerRef.current / 0.08;
        speedFactor = Math.sin((1 - pauseNorm) * Math.PI) * 0.12;
        motorRef.current?.setPaused(true);
      } else {
        speedFactor = 1;
        motorRef.current?.setPaused(false);
        const baseRate = 1 / 13.0;
        const nextFeed = Math.min(1, feedRef.current + dt * baseRate);

        const nextPauseThreshold = SECTION_PAUSES[nextPauseIdxRef.current];
        if (nextPauseThreshold !== undefined && nextFeed >= nextPauseThreshold) {
          feedRef.current = nextPauseThreshold;
          nextPauseIdxRef.current += 1;
          pauseTimerRef.current = 0.08;
        } else {
          feedRef.current = nextFeed;
        }

        if (feedRef.current >= 1 && !completedRef.current) {
          completedRef.current = true;
          motorRef.current?.stop();
          motorRef.current = null;
          playThermalTick(soundEnabledRef.current);
          onCompleteRef.current?.();
        }
      }
    }

    // 2. Subtle printer body motor micro-vibration (±0.004 ≈ ±0.5px on screen) while feeding
    if (printerBodyRef.current) {
      if (isFeeding && speedFactor > 0.3) {
        const vib = Math.sin(state.clock.elapsedTime * 78) * 0.004;
        printerBodyRef.current.position.x = vib;
        printerBodyRef.current.position.y = Math.cos(state.clock.elapsedTime * 92) * 0.0025;
      } else {
        printerBodyRef.current.position.x = 0;
        printerBodyRef.current.position.y = 0;
      }
    }

    // 3. Blink status LED while printing
    if (ledMatRef.current) {
      if (isFeeding) {
        const blink = 0.5 + 0.5 * Math.sin(state.clock.elapsedTime * 10);
        ledMatRef.current.emissiveIntensity = 0.35 + blink * 1.85;
      } else {
        ledMatRef.current.emissiveIntensity = 1.4;
      }
    }

    // 4. Skip updating 3D paper vertices once torn (replaced by crisp flat HTML receipt card!)
    if (torn) return;

    const pos = ribbonGeo.attributes.position;
    const uv = ribbonGeo.attributes.uv;
    const feed = Math.max(0.015, Math.min(1, feedRef.current));
    const emergedLen = feed * TOTAL_PAPER_LEN;

    // Slot local origin (just above printer top slot)
    const slotY = 0.64 + pullOffsetRef.current;
    const slotZ = 0.14;

    for (let r = 0; r <= RIBBON_ROWS; r++) {
      const u = 1 - r / RIBBON_ROWS;
      const s = u * emergedLen;

      let fy: number;
      let fz: number;
      if (s <= flatVisibleH) {
        fy = slotY + s;
        fz = slotZ + Math.sin((s / flatVisibleH) * Math.PI) * 0.035;
      } else {
        const over = s - flatVisibleH;
        const theta = over / CURL_RADIUS;
        if (theta <= Math.PI) {
          fy = slotY + flatVisibleH + Math.sin(theta) * CURL_RADIUS;
          fz = slotZ - (1 - Math.cos(theta)) * CURL_RADIUS;
        } else {
          const extraDown = (theta - Math.PI) * CURL_RADIUS;
          fy = slotY + flatVisibleH - extraDown;
          fz = slotZ - 2 * CURL_RADIUS;
        }
      }

      const vCoord = Math.max(0, Math.min(1, 1 - feed + u * feed));
      const halfW = PAPER_WIDTH / 2;
      const idxLeft = r * 2;
      const idxRight = r * 2 + 1;

      pos.setXYZ(idxLeft, -halfW, fy, fz);
      pos.setXYZ(idxRight, halfW, fy, fz);
      uv.setXY(idxLeft, 0, vCoord);
      uv.setXY(idxRight, 1, vCoord);
    }

    pos.needsUpdate = true;
    uv.needsUpdate = true;
    ribbonGeo.computeVertexNormals();
    ribbonGeo.computeBoundingSphere();
  });

  return (
    <group ref={rootGroupRef} position={[0, baseAnchorY, 0]} scale={[printerScale, printerScale, printerScale]}>
      {/* STATIONARY High-Res Braun Thermal Printer Body (~30vw wide, max 460px, centered lower viewport) */}
      <group ref={printerBodyRef} position={[0, 0, 0]} rotation={[0.08, 0, 0]}>
        <RoundedBox args={[3.55, 1.24, 2.0]} radius={0.16} smoothness={8} castShadow receiveShadow>
          <meshStandardMaterial {...BRAUN_MATERIALS.bodyOffWhite} />
        </RoundedBox>
        <RoundedBox args={[3.28, 0.42, 0.14]} radius={0.05} smoothness={8} position={[0, 0.06, 0.98]}>
          <meshStandardMaterial {...BRAUN_MATERIALS.charcoal} />
        </RoundedBox>
        {/* Blinking Thermal Feed Status LED */}
        <mesh position={[-1.22, 0.06, 1.06]}>
          <sphereGeometry args={[0.085, 32, 32]} />
          <meshStandardMaterial
            ref={ledMatRef}
            color={torn || completedRef.current ? '#3E7B4F' : '#F4A94B'}
            emissive={torn || completedRef.current ? '#3E7B4F' : '#F4A94B'}
            emissiveIntensity={1.4}
          />
        </mesh>
        {/* Orange Feed Button */}
        <RoundedBox args={[0.48, 0.22, 0.12]} radius={0.04} smoothness={8} position={[1.15, 0.06, 1.05]}>
          <meshStandardMaterial {...BRAUN_MATERIALS.accentOrange} />
        </RoundedBox>
        {/* Top Paper Feed Slot + Serrated Metal Cutter Lip */}
        <mesh position={[0, 0.63, 0.14]}>
          <boxGeometry args={[2.86, 0.07, 0.16]} />
          <meshStandardMaterial {...BRAUN_MATERIALS.charcoal} />
        </mesh>
        <mesh position={[0, 0.67, 0.21]}>
          <boxGeometry args={[2.82, 0.03, 0.025]} />
          <meshStandardMaterial {...BRAUN_MATERIALS.brushedAluminum} />
        </mesh>
      </group>

      {/* Smoothly Feeding + Backward-Curling 3D Thermal Receipt Paper (Hidden once torn -> replaced by crisp HTML receipt card) */}
      <mesh
        ref={paperMeshRef}
        visible={!torn}
        geometry={ribbonGeo}
        castShadow
        onPointerDown={(e) => {
          if (!completedRef.current || torn) return;
          e.stopPropagation();
          dragStartYRef.current = e.clientY;
          try {
            gl.domElement.setPointerCapture(e.pointerId);
          } catch {
            // ignore
          }
        }}
      >
        <meshBasicMaterial
          map={receiptTex}
          transparent
          toneMapped={false}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}
