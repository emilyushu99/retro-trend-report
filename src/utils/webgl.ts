// Zero-context-loss WebGL capability check.
// Never allocates a throwaway WebGL context or calls WEBGL_lose_context.loseContext(),
// preventing Chromium from incrementing its per-origin context-loss blocklist.

export interface WebGLInfo {
  supported: boolean;
  isSoftwareGl: boolean;
}

let cachedInfo: WebGLInfo | null = null;

export function detectWebGL(): WebGLInfo {
  if (cachedInfo) return cachedInfo;
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return { supported: false, isSoftwareGl: true };
  }

  const hasWebGLApi =
    typeof window.WebGL2RenderingContext !== 'undefined' ||
    typeof window.WebGLRenderingContext !== 'undefined';

  cachedInfo = { supported: hasWebGLApi, isSoftwareGl: false };
  return cachedInfo;
}

/**
 * Inspects an already-created WebGLRenderingContext to detect software renderers
 * (SwiftShader, llvmpipe, etc.) without allocating any extra context.
 */
export function isSoftwareWebGLContext(gl: WebGLRenderingContext | WebGL2RenderingContext): boolean {
  try {
    const debugExt = gl.getExtension('WEBGL_debug_renderer_info');
    const param = debugExt ? debugExt.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}
