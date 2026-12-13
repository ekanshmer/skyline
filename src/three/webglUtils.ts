import * as THREE from 'three';

let cachedSoftwareGl: boolean | null = null;

/**
 * Probes WebGL2 renderer string once to detect CPU/software rasterizers
 * (SwiftShader, llvmpipe, WARP) and releases the probe context immediately.
 */
export function detectSoftwareGl(): boolean {
  if (cachedSoftwareGl !== null) return cachedSoftwareGl;
  if (typeof document === 'undefined') return false;

  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) {
      cachedSoftwareGl = true;
      return true;
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    cachedSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return cachedSoftwareGl;
  } catch {
    cachedSoftwareGl = true;
    return true;
  }
}

/**
 * Waits for WebGL2 CPU rasterizer commands to finish before scheduling the next callback,
 * preventing main-thread starvation in software-WebGL environments.
 */
export function afterSoftwareDraw(
  renderer: THREE.WebGLRenderer,
  cb: () => void,
  registerTimer: (id: number) => void,
): void {
  const gl = renderer.getContext() as WebGL2RenderingContext | null;
  if (!gl || typeof gl.fenceSync !== 'function') {
    registerTimer(window.setTimeout(cb, 80));
    return;
  }

  const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  gl.flush();
  if (!sync) {
    registerTimer(window.setTimeout(cb, 80));
    return;
  }

  const poll = () => {
    const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
    if (state === gl.UNSIGNALED) {
      registerTimer(window.setTimeout(poll, 5));
    } else {
      gl.deleteSync(sync);
      registerTimer(window.setTimeout(cb, 80));
    }
  };

  registerTimer(window.setTimeout(poll, 5));
}

/**
 * Generates a subtle radial contact shadow CanvasTexture for grounding 3D architecture.
 */
export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.08,
      size / 2,
      size / 2,
      size * 0.48,
    );
    grad.addColorStop(0, 'rgba(28, 27, 25, 0.52)');
    grad.addColorStop(0.55, 'rgba(28, 27, 25, 0.22)');
    grad.addColorStop(1, 'rgba(28, 27, 25, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Generates a procedural honed travertine limestone texture (albedo + bump).
 */
export function createTravertineTextures(maxAnisotropy: number): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 256;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  if (cCtx && bCtx) {
    cCtx.fillStyle = '#EAE4D7';
    cCtx.fillRect(0, 0, size, size);

    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);

    // Deterministic horizontal limestone veining
    for (let i = 0; i < 42; i++) {
      const y = (i * 6.2 + ((i * 19) % 7)) % size;
      const h = 1.5 + (i % 4);
      const shade = i % 2 === 0 ? 'rgba(182, 168, 145, 0.22)' : 'rgba(255, 252, 245, 0.28)';
      cCtx.fillStyle = shade;
      cCtx.fillRect(0, y, size, h);

      bCtx.fillStyle = i % 2 === 0 ? 'rgba(95, 95, 95, 0.35)' : 'rgba(165, 165, 165, 0.28)';
      bCtx.fillRect(0, y, size, h);
    }

    // Subtle ashlar stone block joints
    cCtx.strokeStyle = 'rgba(140, 128, 110, 0.18)';
    cCtx.lineWidth = 1;
    bCtx.strokeStyle = 'rgba(60, 60, 60, 0.4)';
    bCtx.lineWidth = 1.5;

    for (let row = 0; row < 4; row++) {
      const y = row * 64;
      cCtx.beginPath();
      cCtx.moveTo(0, y);
      cCtx.lineTo(size, y);
      cCtx.stroke();
      bCtx.beginPath();
      bCtx.moveTo(0, y);
      bCtx.lineTo(size, y);
      bCtx.stroke();

      const offset = (row % 2) * 64;
      for (let col = 0; col < 2; col++) {
        const x = (col * 128 + offset) % size;
        cCtx.beginPath();
        cCtx.moveTo(x, y);
        cCtx.lineTo(x, y + 64);
        cCtx.stroke();
      }
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.anisotropy = maxAnisotropy;

  return { map, bumpMap };
}

/**
 * Generates a procedural light European oak herringbone-inspired floor texture.
 */
export function createOakFloorTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#CDB28C';
    ctx.fillRect(0, 0, size, size);

    const plankH = 16;
    const plankW = 64;
    for (let row = 0; row < size / plankH; row++) {
      const offset = (row % 2) * 32;
      for (let col = -1; col <= size / plankW; col++) {
        const x = col * plankW + offset;
        const y = row * plankH;
        const tone = ((row * 7 + col * 13) % 5) - 2;
        ctx.fillStyle = `rgb(${205 + tone * 5}, ${176 + tone * 4}, ${138 + tone * 4})`;
        ctx.fillRect(x, y, plankW - 1, plankH - 1);
      }
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 3);
  texture.anisotropy = maxAnisotropy;
  return texture;
}
