import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Bounds, ContactShadows } from '@react-three/drei';
import { useRetro } from '../../context/RetroContext';
import { isSoftwareWebGLContext } from '../../utils/webgl';
import { SvgObjectFallback } from './SvgObjectFallbacks';

/**
 * Shared Braun / Teenage Engineering PBR material props
 */
export const BRAUN_MATERIALS = {
  bodyOffWhite: { color: '#F2F0EB', roughness: 0.42, metalness: 0.04 },
  bodyWarmGray: { color: '#D9D6CF', roughness: 0.48, metalness: 0.06 },
  brushedAluminum: { color: '#D2D4D6', roughness: 0.24, metalness: 0.86 },
  charcoal: { color: '#1A1A1A', roughness: 0.36, metalness: 0.14 },
  accentOrange: { color: '#C36E3F', roughness: 0.32, metalness: 0.08 },
  darkGlass: {
    color: '#0E1012',
    roughness: 0.1,
    metalness: 0.12,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
  },
  brass: { color: '#C36E3F', roughness: 0.26, metalness: 0.72 },
  woodWarm: { color: '#E5DFD3', roughness: 0.62, metalness: 0.02 },
} as const;

const MATERIAL_TEX_KEYS = [
  'map',
  'normalMap',
  'roughnessMap',
  'metalnessMap',
  'emissiveMap',
  'aoMap',
  'bumpMap',
  'alphaMap',
] as const;

function disposeObjectSubtree(root: THREE.Object3D | null) {
  if (!root) return;
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    if (mesh.material) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      mats.forEach((mat) => {
        const record = mat as unknown as Record<string, unknown>;
        MATERIAL_TEX_KEYS.forEach((k) => {
          const maybeTex = record[k];
          if (maybeTex && typeof (maybeTex as THREE.Texture).dispose === 'function') {
            (maybeTex as THREE.Texture).dispose();
          }
        });
        mat.dispose();
      });
    }
  });
}

/**
 * Lightweight Studio PBR Environment using Three.js RoomEnvironment + PMREMGenerator,
 * created ONCE on the persistent WebGLRenderer and kept alive across all SIDE B routes.
 */
function ProceduralRoomEnvironment() {
  const { gl, scene } = useThree();

  useEffect(() => {
    let envRT: THREE.WebGLRenderTarget | null = null;
    try {
      const pmrem = new THREE.PMREMGenerator(gl);
      const room = new RoomEnvironment();
      envRT = pmrem.fromScene(room, 0.04);
      scene.environment = envRT.texture;
      room.dispose();
      pmrem.dispose();
    } catch (err) {
      console.warn('[StudioCanvas] RoomEnvironment fallback to direct lights:', err);
    }
    return () => {
      if (envRT) {
        if (scene.environment === envRT.texture) {
          scene.environment = null;
        }
        envRT.dispose();
      }
    };
  }, [gl, scene]);

  return null;
}

/**
 * Zero-FBO soft radial contact shadow plane directly beneath the hero object.
 */
function RadialContactShadow({
  y,
  scale = 5.2,
  opacity = 0.28,
}: {
  y: number;
  scale?: number;
  opacity?: number;
}) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
      grad.addColorStop(0, 'rgba(32, 26, 20, 0.85)');
      grad.addColorStop(0.45, 'rgba(32, 26, 20, 0.36)');
      grad.addColorStop(0.8, 'rgba(32, 26, 20, 0.08)');
      grad.addColorStop(1, 'rgba(32, 26, 20, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 128, 128);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  return (
    <mesh position={[0, y, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={-1}>
      <planeGeometry args={[scale, scale]} />
      <meshBasicMaterial map={texture} transparent opacity={opacity} depthWrite={false} />
    </mesh>
  );
}

/**
 * Keeps the single persistent camera synchronized with whichever SIDE B 3D scene is active.
 */
function CameraAndDemandSync({
  slug,
  cameraPosition,
  fov,
  invalidateKey,
}: {
  slug: string;
  cameraPosition: [number, number, number];
  fov: number;
  invalidateKey: string | number;
}) {
  const { camera, invalidate, gl } = useThree();
  const [cx, cy, cz] = cameraPosition;

  useLayoutEffect(() => {
    camera.position.set(cx, cy, cz);
    camera.rotation.set(0, 0, 0);
    camera.lookAt(0, 0, 0);
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = fov;
      camera.near = 0.1;
      camera.far = 100;
      camera.updateProjectionMatrix();
    }
    invalidate();
  }, [slug, cx, cy, cz, fov, camera, invalidate]);

  useEffect(() => {
    invalidate();
  }, [invalidateKey, invalidate]);

  // Clear render lists cleanly when switching between scenes without destroying the WebGL context
  useEffect(() => {
    return () => {
      try {
        gl.renderLists.dispose();
      } catch {
        // ignore
      }
    };
  }, [slug, gl]);

  return null;
}

/**
 * Disposes only this scene's Three.js meshes (geometries/materials/textures) on unmount,
 * keeping the shared WebGLRenderer and WebGL context alive forever.
 */
function SceneGroupDisposer({ children }: { children: React.ReactNode }) {
  const groupRef = useRef<THREE.Group>(null);
  useEffect(() => {
    const group = groupRef.current;
    return () => {
      disposeObjectSubtree(group);
    };
  }, []);
  return <group ref={groupRef}>{children}</group>;
}

/**
 * Procedural Studio 3-Point Lighting + Lightweight RoomEnvironment
 */
export function StudioEnvironmentRig({ isSoftwareGl }: { isSoftwareGl: boolean }) {
  return (
    <>
      <ProceduralRoomEnvironment />
      <ambientLight intensity={0.42} color="#FAF6EF" />
      <hemisphereLight args={['#FFFDF9', '#DDD5C7', 0.56]} />
      <directionalLight
        position={[4.2, 5.8, 5.2]}
        intensity={1.18}
        color="#FFF7EC"
        castShadow={!isSoftwareGl}
        shadow-mapSize={[512, 512]}
        shadow-bias={-0.0005}
        shadow-normalBias={0.02}
      />
      <directionalLight position={[-4.8, 3.2, 3.0]} intensity={0.55} color="#EEF4FF" />
      <directionalLight position={[0.4, 4.2, -4.6]} intensity={0.62} color="#FFFFFF" />
    </>
  );
}

/**
 * Gentle ±20° drag-to-rotate rig with spring-back to neutral view on release
 */
function SpringTiltRig({
  dragRotRef,
  baseRotY = -0.14,
  baseRotX = 0.06,
  children,
}: {
  dragRotRef: React.MutableRefObject<{ rx: number; ry: number }>;
  baseRotY?: number;
  baseRotX?: number;
  children: React.ReactNode;
}) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const g = groupRef.current;
    if (!g) return;
    const dt = Math.min(delta, 0.05);
    const nextY = THREE.MathUtils.damp(g.rotation.y, baseRotY + dragRotRef.current.ry, 7, dt);
    const nextX = THREE.MathUtils.damp(g.rotation.x, baseRotX + dragRotRef.current.rx, 7, dt);
    if (Math.abs(nextY - g.rotation.y) > 0.0005 || Math.abs(nextX - g.rotation.x) > 0.0005) {
      g.rotation.y = nextY;
      g.rotation.x = nextX;
      state.invalidate();
    }
  });

  return <group ref={groupRef}>{children}</group>;
}

interface CanvasErrorBoundaryProps {
  resetKey: string;
  onError?: (error: Error, info: React.ErrorInfo) => void;
  children: React.ReactNode;
}

class CanvasErrorBoundary extends React.Component<
  CanvasErrorBoundaryProps,
  { hasError: boolean }
> {
  constructor(props: CanvasErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidUpdate(prevProps: CanvasErrorBoundaryProps) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false });
    }
  }
  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('[StudioCanvas Error]', this.props.resetKey, error, info);
    this.props.onError?.(error, info);
  }
  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

/* ──────────────────────────────────────────────────────────────────────────
 * SINGLE PERSISTENT APP-WIDE WEBGL STAGE ARCHITECTURE
 *   - Creates AT MOST ONE WebGL context for the entire lifetime of the app
 *   - Never calls loseContext() / forceContextLoss() on route transitions
 *   - Synchronizes overlay position, size, scroll-clipping, opacity & pointer-events
 *     to whichever <StudioObjectStage> is currently mounted on screen
 *   - Falls back to drawn 2D SVG ONLY if WebGL genuinely fails even after 1 retry
 * ────────────────────────────────────────────────────────────────────────── */

interface ActiveStageConfig {
  id: number;
  slug: string;
  slotEl: HTMLDivElement | null;
  cameraPosition: [number, number, number];
  fov: number;
  baseRotY: number;
  baseRotX: number;
  shadowY: number;
  margin: number;
  maxDpr: number;
  invalidateKey: string | number;
  frameloop: 'always' | 'demand';
  disableTiltDrag: boolean;
  disableBounds: boolean;
  disablePointerEvents?: boolean;
  overlayZIndex?: number;
  shadowMode?: 'radial' | 'contact' | 'none';
  onCanvasDragRatio?: (ratio: number, isRelease: boolean) => void;
  onCanvasDragDelta?: (dxPx: number, widthPx: number, isRelease: boolean) => void;
  onCanvasWheelStep?: (delta: number) => void;
  onReady?: () => void;
  onFallback?: () => void;
  children: React.ReactNode;
}

interface SharedWebGLContextValue {
  registerStage: (cfg: ActiveStageConfig) => void;
  unregisterStage: (id: number) => void;
  webglUnavailable: boolean;
}

const SharedWebGLContext = createContext<SharedWebGLContextValue | null>(null);

function computeEffectiveSlotVisuals(slotEl: HTMLElement): {
  rect: DOMRect;
  opacity: number;
  pointerEventsNone: boolean;
  clipPath: string;
} {
  const rect = slotEl.getBoundingClientRect();
  const slotCs = window.getComputedStyle(slotEl);
  let opacity = 1;
  const pointerEventsNone = slotCs.pointerEvents === 'none';

  let clipTop = 0;
  let clipRight = 0;
  let clipBottom = 0;
  let clipLeft = 0;

  let node: HTMLElement | null = slotEl;
  while (node && node !== document.body && node !== document.documentElement) {
    const cs = node === slotEl ? slotCs : window.getComputedStyle(node);
    const op = parseFloat(cs.opacity);
    if (!Number.isNaN(op)) {
      opacity *= op;
    }
    if (node !== slotEl) {
      const ovY = cs.overflowY;
      const ovX = cs.overflowX;
      if (
        ovY === 'hidden' ||
        ovY === 'auto' ||
        ovY === 'scroll' ||
        ovX === 'hidden' ||
        ovX === 'auto' ||
        ovX === 'scroll'
      ) {
        const pr = node.getBoundingClientRect();
        if (ovY === 'hidden' || ovY === 'auto' || ovY === 'scroll') {
          clipTop = Math.max(clipTop, pr.top - rect.top);
          clipBottom = Math.max(clipBottom, rect.bottom - pr.bottom);
        }
        if (ovX === 'hidden' || ovX === 'auto' || ovX === 'scroll') {
          clipLeft = Math.max(clipLeft, pr.left - rect.left);
          clipRight = Math.max(clipRight, rect.right - pr.right);
        }
      }
    }
    node = node.parentElement;
  }

  const hasClip = clipTop > 0.5 || clipRight > 0.5 || clipBottom > 0.5 || clipLeft > 0.5;
  const clipPath = hasClip
    ? `inset(${Math.max(0, clipTop).toFixed(1)}px ${Math.max(0, clipRight).toFixed(1)}px ${Math.max(0, clipBottom).toFixed(1)}px ${Math.max(0, clipLeft).toFixed(1)}px)`
    : 'none';

  return { rect, opacity, pointerEventsNone, clipPath };
}

export function SharedWebGLProvider({ children }: { children: React.ReactNode }) {
  const { webglSupported } = useRetro();
  const [activeStage, setActiveStage] = useState<ActiveStageConfig | null>(null);
  const [hasEverMounted3D, setHasEverMounted3D] = useState(false);
  const [canvasReady, setCanvasReady] = useState(false);
  const [detectedSoftwareGl, setDetectedSoftwareGl] = useState(false);
  const [permanentlyFailed, setPermanentlyFailed] = useState(false);
  const [mountKey, setMountKey] = useState(0);
  const [dragTick, setDragTick] = useState(0);

  const stagesRef = useRef<Map<number, ActiveStageConfig>>(new Map());
  const overlayRef = useRef<HTMLDivElement>(null);
  const retryCountRef = useRef(0);
  const retryTimerRef = useRef<number | null>(null);
  const dragRotRef = useRef({ rx: 0, ry: 0 });
  const draggingRef = useRef(false);
  const startRef = useRef({ x: 0, y: 0 });
  const mountedRef = useRef(true);
  const lastSizeRef = useRef<{ w: number; h: number }>({ w: 0, h: 0 });
  const activeSlugRef = useRef<string | null>(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (retryTimerRef.current !== null) {
        window.clearTimeout(retryTimerRef.current);
      }
    };
  }, []);

  const syncLatestStage = useCallback(() => {
    let latest: ActiveStageConfig | null = null;
    stagesRef.current.forEach((cfg) => {
      if (!latest || cfg.id > latest.id) {
        latest = cfg;
      }
    });
    setActiveStage(latest);
    if (latest) {
      setHasEverMounted3D(true);
    }
  }, []);

  const registerStage = useCallback(
    (cfg: ActiveStageConfig) => {
      stagesRef.current.set(cfg.id, cfg);
      syncLatestStage();
    },
    [syncLatestStage]
  );

  const unregisterStage = useCallback(
    (id: number) => {
      if (stagesRef.current.delete(id)) {
        syncLatestStage();
      }
    },
    [syncLatestStage]
  );

  // Reset drag tilt whenever the active 3D route changes
  useEffect(() => {
    const nextSlug = activeStage?.slug ?? null;
    if (activeSlugRef.current !== nextSlug) {
      activeSlugRef.current = nextSlug;
      draggingRef.current = false;
      dragRotRef.current.rx = 0;
      dragRotRef.current.ry = 0;
    }
  }, [activeStage?.slug]);

  // Notify active stage immediately if the shared persistent Canvas is already ready
  useEffect(() => {
    if (canvasReady && activeStage && !permanentlyFailed) {
      activeStage.onReady?.();
    }
  }, [canvasReady, activeStage?.id, activeStage?.slug, permanentlyFailed]);

  const webglUnavailable = !webglSupported || permanentlyFailed;

  // Notify fallback callback when WebGL is unavailable
  useEffect(() => {
    if (webglUnavailable && activeStage) {
      activeStage.onFallback?.();
    }
  }, [webglUnavailable, activeStage?.id, activeStage?.slug]);

  // Continuous zero-re-render DOM rect / clip / opacity sync to the active slot element
  useEffect(() => {
    const overlay = overlayRef.current;
    if (!overlay) return;

    if (!activeStage || !activeStage.slotEl || webglUnavailable) {
      overlay.style.visibility = 'hidden';
      overlay.style.pointerEvents = 'none';
      overlay.style.opacity = '0';
      overlay.style.zIndex = '5';
      return;
    }

    let rafId = 0;
    const syncRect = () => {
      const slotEl = activeStage.slotEl;
      if (!slotEl || !overlay) return;

      const { rect, opacity, pointerEventsNone, clipPath } = computeEffectiveSlotVisuals(slotEl);
      const w = Math.max(1, Math.round(rect.width));
      const h = Math.max(1, Math.round(rect.height));
      const effectiveNoPointer = pointerEventsNone || Boolean(activeStage.disablePointerEvents);

      overlay.style.zIndex = String(activeStage.overlayZIndex ?? 25);

      if (w < 2 || h < 2 || opacity <= 0.01) {
        overlay.style.visibility = 'hidden';
        overlay.style.pointerEvents = 'none';
      } else {
        overlay.style.visibility = 'visible';
        overlay.style.transform = `translate3d(${rect.left.toFixed(1)}px, ${rect.top.toFixed(1)}px, 0)`;
        overlay.style.width = `${w}px`;
        overlay.style.height = `${h}px`;
        overlay.style.opacity = String(opacity);
        overlay.style.clipPath = clipPath;
        overlay.style.pointerEvents = effectiveNoPointer ? 'none' : 'auto';

        if (lastSizeRef.current.w !== w || lastSizeRef.current.h !== h) {
          lastSizeRef.current = { w, h };
          setDragTick((t) => t + 1);
        }
      }

      rafId = window.requestAnimationFrame(syncRect);
    };

    syncRect();
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [activeStage, webglUnavailable]);

  const handleFailureWithSingleRetry = useCallback((reason: string) => {
    if (!mountedRef.current) return;
    if (retryCountRef.current < 1) {
      retryCountRef.current += 1;
      console.warn(
        `[StudioCanvas] ${reason} on "${activeSlugRef.current ?? 'shared'}" — remounting Canvas once (retry 1/1).`
      );
      if (retryTimerRef.current !== null) {
        window.clearTimeout(retryTimerRef.current);
      }
      retryTimerRef.current = window.setTimeout(() => {
        retryTimerRef.current = null;
        if (mountedRef.current) {
          setMountKey((k) => k + 1);
        }
      }, 150);
    } else {
      console.error(
        `[StudioCanvas] ${reason} on "${activeSlugRef.current ?? 'shared'}" after retry — falling back to 2D SVG.`
      );
      setPermanentlyFailed(true);
    }
  }, []);

  const MAX_RAD = (20 * Math.PI) / 180;
  const maxDpr = activeStage?.maxDpr ?? 2;
  const targetMaxDpr = detectedSoftwareGl ? 1 : maxDpr;
  const retinaDpr =
    typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, targetMaxDpr) : 1;

  const shouldMountCanvas = hasEverMounted3D && !webglUnavailable;
  const disableTiltDrag = activeStage?.disableTiltDrag ?? true;
  const effectiveFrameloop: 'always' | 'demand' = activeStage ? activeStage.frameloop : 'demand';

  const contextValue = useMemo<SharedWebGLContextValue>(
    () => ({ registerStage, unregisterStage, webglUnavailable }),
    [registerStage, unregisterStage, webglUnavailable]
  );

  return (
    <SharedWebGLContext.Provider value={contextValue}>
      {children}

      {/* SINGLE PERSISTENT WEBGL CANVAS OVERLAY (z-25: above z-20 OS windows, below z-30 Track 4 receipt & z-500+ HUD/drawers) */}
      {shouldMountCanvas && (
        <div
          ref={overlayRef}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '300px',
            height: '300px',
            zIndex: activeStage?.overlayZIndex ?? 25,
            visibility: 'hidden',
            pointerEvents: 'none',
            willChange: 'transform',
          }}
          className={`select-none overflow-visible ${
            !activeStage || activeStage.disablePointerEvents
              ? 'pointer-events-none [&_*]:!pointer-events-none'
              : ''
          }`}
          onPointerDown={(e) => {
            const target = e.target as HTMLElement | null;
            if (target?.closest('[data-no-tilt="true"], button, input, textarea, label')) return;
            if (activeStage?.onCanvasDragDelta || activeStage?.onCanvasDragRatio) {
              draggingRef.current = true;
              startRef.current = { x: e.clientX, y: e.clientY };
              return;
            }
            if (disableTiltDrag) return;
            draggingRef.current = true;
            startRef.current = { x: e.clientX, y: e.clientY };
            setDragTick((t) => t + 1);
          }}
          onPointerMove={(e) => {
            if (!draggingRef.current) return;
            if (activeStage?.onCanvasDragDelta && overlayRef.current) {
              const dx = e.clientX - startRef.current.x;
              if (Math.abs(dx) > 5) {
                const rect = overlayRef.current.getBoundingClientRect();
                if (rect.width > 0) {
                  activeStage.onCanvasDragDelta(dx, rect.width, false);
                }
              }
              return;
            }
            if (activeStage?.onCanvasDragRatio && overlayRef.current) {
              const dist = Math.abs(e.clientX - startRef.current.x);
              if (dist > 6) {
                const rect = overlayRef.current.getBoundingClientRect();
                if (rect.width > 0) {
                  const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                  activeStage.onCanvasDragRatio(ratio, false);
                }
              }
              return;
            }
            if (disableTiltDrag) return;
            const dx = (e.clientX - startRef.current.x) / 180;
            const dy = (e.clientY - startRef.current.y) / 180;
            dragRotRef.current.ry = Math.max(-MAX_RAD, Math.min(MAX_RAD, dx * 0.65));
            dragRotRef.current.rx = Math.max(-MAX_RAD * 0.7, Math.min(MAX_RAD * 0.7, dy * 0.5));
            setDragTick((t) => t + 1);
          }}
          onPointerUp={(e) => {
            if (activeStage?.onCanvasDragDelta && draggingRef.current && overlayRef.current) {
              const dx = e.clientX - startRef.current.x;
              draggingRef.current = false;
              if (Math.abs(dx) > 5) {
                const rect = overlayRef.current.getBoundingClientRect();
                if (rect.width > 0) {
                  activeStage.onCanvasDragDelta(dx, rect.width, true);
                }
              }
              return;
            }
            if (activeStage?.onCanvasDragRatio && draggingRef.current && overlayRef.current) {
              const dist = Math.abs(e.clientX - startRef.current.x);
              draggingRef.current = false;
              if (dist > 6) {
                const rect = overlayRef.current.getBoundingClientRect();
                if (rect.width > 0) {
                  const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                  activeStage.onCanvasDragRatio(ratio, true);
                }
              }
              return;
            }
            if (disableTiltDrag) return;
            draggingRef.current = false;
            dragRotRef.current.rx = 0;
            dragRotRef.current.ry = 0;
            setDragTick((t) => t + 1);
          }}
          onPointerLeave={(e) => {
            if (!draggingRef.current) return;
            draggingRef.current = false;
            if (activeStage?.onCanvasDragDelta && overlayRef.current) {
              const dx = e.clientX - startRef.current.x;
              if (Math.abs(dx) > 5) {
                const rect = overlayRef.current.getBoundingClientRect();
                if (rect.width > 0) {
                  activeStage.onCanvasDragDelta(dx, rect.width, true);
                }
              }
              return;
            }
            if (activeStage?.onCanvasDragRatio && overlayRef.current) {
              const rect = overlayRef.current.getBoundingClientRect();
              if (rect.width > 0) {
                const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                activeStage.onCanvasDragRatio(ratio, true);
              }
              return;
            }
            dragRotRef.current.rx = 0;
            dragRotRef.current.ry = 0;
            setDragTick((t) => t + 1);
          }}
          onWheel={(e) => {
            if (!activeStage?.onCanvasWheelStep) return;
            const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
            if (Math.abs(d) > 8) {
              activeStage.onCanvasWheelStep(d > 0 ? 1 : -1);
            }
          }}
        >
          <CanvasErrorBoundary
            resetKey={`shared-canvas-${mountKey}`}
            onError={(err) => {
              handleFailureWithSingleRetry(`Render error (${err.message})`);
            }}
          >
            <Canvas
              key={`shared-canvas-${mountKey}`}
              dpr={retinaDpr}
              frameloop={effectiveFrameloop}
              shadows={!detectedSoftwareGl}
              camera={{ position: [0, 0.35, 5.6], fov: 34, near: 0.1, far: 100 }}
              style={{
                pointerEvents: !activeStage || activeStage.disablePointerEvents ? 'none' : 'auto',
              }}
              className="!h-full !w-full"
              gl={{
                antialias: true,
                alpha: true,
                stencil: false,
                powerPreference: 'default',
                failIfMajorPerformanceCaveat: false,
                toneMapping: THREE.ACESFilmicToneMapping,
                toneMappingExposure: 1.0,
              }}
              onCreated={({ gl }) => {
                gl.outputColorSpace = THREE.SRGBColorSpace;
                const isSw = isSoftwareWebGLContext(gl.getContext());
                setDetectedSoftwareGl(isSw);
                setCanvasReady(true);

                const domEl = gl.domElement;
                domEl.addEventListener(
                  'webglcontextlost',
                  (ev) => {
                    ev.preventDefault();
                    handleFailureWithSingleRetry('webglcontextlost');
                  },
                  false
                );
                domEl.addEventListener(
                  'webglcontextrestored',
                  () => {
                    if (!mountedRef.current) return;
                    if (retryTimerRef.current !== null) {
                      window.clearTimeout(retryTimerRef.current);
                      retryTimerRef.current = null;
                    }
                    setPermanentlyFailed(false);
                  },
                  false
                );
              }}
            >
              <StudioEnvironmentRig isSoftwareGl={detectedSoftwareGl} />

              {activeStage && (
                <>
                  <CameraAndDemandSync
                    slug={activeStage.slug}
                    cameraPosition={activeStage.cameraPosition}
                    fov={activeStage.fov}
                    invalidateKey={`${activeStage.slug}-${activeStage.invalidateKey}-${dragTick}`}
                  />
                  <SceneGroupDisposer key={activeStage.slug}>
                    {activeStage.disableBounds ? (
                      <SpringTiltRig
                        dragRotRef={dragRotRef}
                        baseRotY={activeStage.baseRotY}
                        baseRotX={activeStage.baseRotX}
                      >
                        {activeStage.children}
                      </SpringTiltRig>
                    ) : (
                      <Bounds fit clip observe margin={activeStage.margin}>
                        <SpringTiltRig
                          dragRotRef={dragRotRef}
                          baseRotY={activeStage.baseRotY}
                          baseRotX={activeStage.baseRotX}
                        >
                          {activeStage.children}
                        </SpringTiltRig>
                      </Bounds>
                    )}
                    {activeStage.shadowMode === 'contact' ? (
                      <ContactShadows
                        position={[0, activeStage.shadowY, 0]}
                        opacity={0.35}
                        scale={3.6}
                        blur={2.5}
                        far={1}
                        frames={1}
                        resolution={256}
                      />
                    ) : activeStage.shadowMode === 'none' ? null : (
                      <RadialContactShadow y={activeStage.shadowY} />
                    )}
                  </SceneGroupDisposer>
                </>
              )}
            </Canvas>
          </CanvasErrorBoundary>
        </div>
      )}
    </SharedWebGLContext.Provider>
  );
}

interface StudioObjectStageProps {
  slug: string;
  cameraPosition?: [number, number, number];
  fov?: number;
  baseRotY?: number;
  baseRotX?: number;
  shadowY?: number;
  margin?: number;
  maxDpr?: number;
  invalidateKey?: string | number;
  frameloop?: 'always' | 'demand';
  disableTiltDrag?: boolean;
  disableBounds?: boolean;
  disablePointerEvents?: boolean;
  overlayZIndex?: number;
  shadowMode?: 'radial' | 'contact' | 'none';
  onCanvasDragRatio?: (ratio: number, isRelease: boolean) => void;
  onCanvasDragDelta?: (dxPx: number, widthPx: number, isRelease: boolean) => void;
  onCanvasWheelStep?: (delta: number) => void;
  fallback?: React.ReactNode;
  onReady?: () => void;
  onFallback?: () => void;
  className?: string;
  children: React.ReactNode;
}

let nextStageId = 1;

/**
 * High-resolution uncropped 3D Product Slot for SIDE B hero objects.
 * Projects into the single persistent app-wide WebGL <Canvas> so switching pages
 * NEVER destroys or recreates a WebGL context and NEVER trips Chromium's blocklist.
 */
export function StudioObjectStage({
  slug,
  cameraPosition = [0, 0.35, 5.6],
  fov = 34,
  baseRotY = -0.14,
  baseRotX = 0.06,
  shadowY = -1.65,
  margin = 1.15,
  maxDpr = 2,
  invalidateKey = 0,
  frameloop = 'demand',
  disableTiltDrag = false,
  disableBounds = false,
  disablePointerEvents = false,
  overlayZIndex = 25,
  shadowMode = 'radial',
  onCanvasDragRatio,
  onCanvasDragDelta,
  onCanvasWheelStep,
  fallback,
  onReady,
  onFallback,
  className = 'h-[56vh] w-full',
  children,
}: StudioObjectStageProps) {
  const ctx = useContext(SharedWebGLContext);
  const slotRef = useRef<HTMLDivElement>(null);
  const stageIdRef = useRef<number>(0);
  if (stageIdRef.current === 0) {
    stageIdRef.current = nextStageId++;
  }

  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;
  const onFallbackRef = useRef(onFallback);
  onFallbackRef.current = onFallback;
  const onDragRatioRef = useRef(onCanvasDragRatio);
  onDragRatioRef.current = onCanvasDragRatio;
  const onDragDeltaRef = useRef(onCanvasDragDelta);
  onDragDeltaRef.current = onCanvasDragDelta;
  const onWheelStepRef = useRef(onCanvasWheelStep);
  onWheelStepRef.current = onCanvasWheelStep;

  const stableOnReady = useCallback(() => {
    onReadyRef.current?.();
  }, []);
  const stableOnFallback = useCallback(() => {
    onFallbackRef.current?.();
  }, []);
  const stableOnDragRatio = useMemo(
    () =>
      onCanvasDragRatio
        ? (ratio: number, isRelease: boolean) => onDragRatioRef.current?.(ratio, isRelease)
        : undefined,
    [Boolean(onCanvasDragRatio)]
  );
  const stableOnDragDelta = useMemo(
    () =>
      onCanvasDragDelta
        ? (dxPx: number, widthPx: number, isRelease: boolean) =>
            onDragDeltaRef.current?.(dxPx, widthPx, isRelease)
        : undefined,
    [Boolean(onCanvasDragDelta)]
  );
  const stableOnWheelStep = useMemo(
    () =>
      onCanvasWheelStep
        ? (delta: number) => onWheelStepRef.current?.(delta)
        : undefined,
    [Boolean(onCanvasWheelStep)]
  );

  const cx = cameraPosition[0];
  const cy = cameraPosition[1];
  const cz = cameraPosition[2];
  const camPos = useMemo<[number, number, number]>(() => [cx, cy, cz], [cx, cy, cz]);

  useLayoutEffect(() => {
    if (!ctx) return;
    const id = stageIdRef.current;
    ctx.registerStage({
      id,
      slug,
      slotEl: slotRef.current,
      cameraPosition: camPos,
      fov,
      baseRotY,
      baseRotX,
      shadowY,
      margin,
      maxDpr,
      invalidateKey,
      frameloop,
      disableTiltDrag,
      disableBounds,
      disablePointerEvents,
      overlayZIndex,
      shadowMode,
      onCanvasDragRatio: stableOnDragRatio,
      onCanvasDragDelta: stableOnDragDelta,
      onCanvasWheelStep: stableOnWheelStep,
      onReady: stableOnReady,
      onFallback: stableOnFallback,
      children,
    });
  }, [
    ctx,
    slug,
    camPos,
    fov,
    baseRotY,
    baseRotX,
    shadowY,
    margin,
    maxDpr,
    invalidateKey,
    frameloop,
    disableTiltDrag,
    disableBounds,
    disablePointerEvents,
    overlayZIndex,
    shadowMode,
    stableOnDragRatio,
    stableOnDragDelta,
    stableOnWheelStep,
    stableOnReady,
    stableOnFallback,
    children,
  ]);

  useLayoutEffect(() => {
    if (!ctx) return;
    const id = stageIdRef.current;
    return () => {
      ctx.unregisterStage(id);
    };
  }, [ctx]);

  if (!ctx || ctx.webglUnavailable) {
    return (
      fallback ?? (
        <div className={`relative flex items-center justify-center overflow-visible ${className}`}>
          <SvgObjectFallback slug={slug} />
        </div>
      )
    );
  }

  return <div ref={slotRef} className={`relative select-none overflow-visible ${className}`} />;
}
